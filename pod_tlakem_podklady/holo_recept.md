# Holo karty – rekapitulace a recept

Mluvit česky. Dělám vlastní TCG karetní hru, důraz na art a sběratelství. Chci co nejlepší výsledek.

## Pojmy
- Foil (Cosmos, Reverse holo, Tinsel): efekt na povrchu, už hotové.
- Holo: lentikulární 3D karta, při naklonění skutečná hloubka. Bez animací (ty případně jako zvláštní, ještě vzácnější „živá karta“).

## Schválený vzor
„Pilot – holo vyladěné“: video s obletem kamery, snímky zvětšené a s mezisnímky, listuje se myší nebo prstem, karta 5:7 se naklání.
Hotové karty: tlustý pilot (vzor) a vyzáblý pilot (správná postava, hloubka slabší, protože měl malý oblet).

## Co dělám já (CapCut)
1. capcut.com, světlé Video Studio (ne tmavý editor s časovou osou).
2. Přes + přiložit obrázek přímo do pole, režim Video, model Seedance 1.5 Pro, 3:4, 5 s.
3. Vložit prompt (upravit popis postavy podle karty):

```
Full body shot in every frame: the whole man from the top of his head to the soles of his boots, and the whole mech, always fully visible, with the same framing as the source image. Locked distance, no zoom, no push in, no crop. The man is a painted statue: he does not talk or move his lips, his mouth keeps the same frozen smile. The cat, coat, chains, fur, steam, smoke and clouds are completely rigid, frozen in time. No wind, no blinking, no speech, no audio. Only the camera moves: a slow, smooth sideways arc, about 25 degrees to each side. Keep the face, details and oil painting style exactly the same. 3:4 aspect ratio, 5 seconds. Tell me the model, resolution and credit cost and wait for my confirmation before generating.
```

## Co dělá Claude
Uložit skript níže jako holo.py a spouštět, dokud nevypíše HOTOVO (celkem asi 10 minut):
`python3 holo.py video.mp4 "Název karty"`
Když je oblet moc široký, přidat rozsah snímků (první a poslední). Pak HTML publikovat jako artifact. Bez experimentů a porovnávacích stránek, pokud o ně nepožádám. Zkontrolovat jen jeden náhled obličeje.
Potřeba: python s cv2, numpy, onnxruntime, onnx a ffmpeg.

## Skript holo.py
```python
# Použití: python3 holo.py video.mp4 "Název karty" [první_snímek poslední_snímek]
# Zvětšování trvá přes limit jednoho volání: spouštět opakovaně, dokud nevypíše HOTOVO.
CONV="import zipfile,pickle,numpy as np,onnx\nfrom onnx import helper as h,numpy_helper as nh\nz=zipfile.ZipFile('sr.pth');root=z.namelist()[0].split('/')[0]\ndef rebuild(st,off,size,stride,*a):\n    n=int(np.prod(size));return st[off:off+n].reshape(size).copy()\nclass U(pickle.Unpickler):\n    def find_class(s,m,n):\n        if n=='_rebuild_tensor_v2': return rebuild\n        if n=='FloatStorage': return 'f'\n        return super().find_class(m,n)\n    def persistent_load(s,p): return np.frombuffer(z.read(f'{root}/data/{p[2]}'),np.float32)\nsd=U(z.open(root+'/data.pkl')).load();sd=sd.get('params_ema',sd.get('params',sd))\nids=sorted({int(k.split('.')[1]) for k in sd});nodes=[];init=[];x='in'\nfor i in ids:\n    w=sd[f'body.{i}.weight'];o=f'o{i}'\n    if w.ndim==4:\n        init+=[nh.from_array(w,f'w{i}'),nh.from_array(sd[f'body.{i}.bias'],f'b{i}')]\n        nodes.append(h.make_node('Conv',[x,f'w{i}',f'b{i}'],[o],pads=[1,1,1,1]))\n    else:\n        init.append(nh.from_array(w.reshape(-1,1,1),f'a{i}'));nodes.append(h.make_node('PRelu',[x,f'a{i}'],[o]))\n    x=o\ninit.append(nh.from_array(np.array([1,1,4,4],np.float32),'s'))\nnodes+=[h.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD'),\n h.make_node('Resize',['in','','s'],['up'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'),\n h.make_node('Add',['ps','up'],['out'])]\nv=lambda n:h.make_tensor_value_info(n,1,[1,3,None,None])\nm=h.make_model(h.make_graph(nodes,'g',[v('in')],[v('out')],init),opset_imports=[h.make_opsetid('',17)]);m.ir_version=9\nonnx.save(m,'sr.onnx')\n"
PAGE='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>__TITLE__</title>\n<meta name="claude:search" content="Holo karta. Pohybem myši nebo prstu do stran se mění úhel pohledu na scénu.">\n<style>html,body{margin:0;height:100%;background:#0e0d0c}body{display:grid;place-items:center;overflow:hidden;perspective:1300px;touch-action:none}\n#c{width:min(86vw,62vh);aspect-ratio:5/7;padding:1.8%;box-sizing:border-box;border-radius:4.5% / 3.2%;background:linear-gradient(135deg,#6e5a38,#2a2318 40%,#8a744a 60%,#2a2318);box-shadow:0 30px 60px #000a}\ncanvas{display:block;width:100%;height:100%;border-radius:2.5% / 1.8%}</style>\n<div id="c"><canvas id="v" width="1000" height="1400"></canvas></div>\n<script>const F=__FRAMES__,g=v.getContext(\'2d\'),I=[];let n=0,tx=0,ty=0,x=0,y=0;\nF.forEach((s,i)=>{const m=new Image();m.onload=()=>{if(++n==F.length)loop()};m.src=\'data:image/webp;base64,\'+s;I[i]=m});\nfunction set(e){tx=Math.max(-1,Math.min(1,(e.clientX/innerWidth*2-1)*1.3));ty=Math.max(-1,Math.min(1,e.clientY/innerHeight*2-1))}\naddEventListener(\'pointermove\',set);addEventListener(\'pointerdown\',set);\nfor(const k of [\'pointerup\',\'pointercancel\'])addEventListener(k,e=>{if(e.pointerType!=\'mouse\')tx=ty=0});\ndocument.documentElement.addEventListener(\'mouseleave\',()=>tx=ty=0);\nfunction loop(){x+=(tx-x)*.1;y+=(ty-y)*.1;const p=(x+1)/2*(I.length-1),a=Math.floor(p),f=p-a;\ng.globalAlpha=1;g.drawImage(I[a],0,0);if(f>0){g.globalAlpha=f;g.drawImage(I[a+1],0,0)}\nc.style.transform=`rotateY(${x*11}deg) rotateX(${-y*7}deg)`;requestAnimationFrame(loop)}</script>'
import sys,os,glob,time,json,base64,subprocess,cv2,numpy as np,onnxruntime as ort
video,title=sys.argv[1],sys.argv[2];t0=time.time()
W=os.path.splitext(os.path.basename(video))[0]+'_holo';os.makedirs(W+'/fr',exist_ok=True);os.makedirs(W+'/up',exist_ok=True)
if not os.path.exists('sr.onnx'):
    if not os.path.exists('sr.pth'): subprocess.run('curl -sSL -o sr.pth https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth',shell=True,check=True)
    exec(CONV,{})
if not glob.glob(W+'/fr/*.png'): subprocess.run(['ffmpeg','-loglevel','error','-y','-i',video,W+'/fr/%03d.png'],check=True)
fs=sorted(glob.glob(W+'/fr/*.png'));a,b=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (0,len(fs)-1)
idx=[round(a+k*(b-a)/40) for k in range(41)];s=ort.InferenceSession('sr.onnx')
for i in idx:
    out=f'{W}/up/{i}.png'
    if os.path.exists(out): continue
    if time.time()-t0>230: sys.exit('POKRAČOVAT: spusť znovu')
    im=cv2.resize(cv2.imread(fs[i]),(768,1024),interpolation=cv2.INTER_AREA)
    m=np.zeros(im.shape[:2],np.uint8);r=im[8:58,12:150];g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY).astype(int)
    m[8:58,12:150]=((g-cv2.cvtColor(cv2.medianBlur(r,31),cv2.COLOR_BGR2GRAY).astype(int))>14)*255
    im=cv2.inpaint(im,cv2.dilate(m,np.ones((5,5),np.uint8)),6,cv2.INPAINT_TELEA)[:,18:749]
    y=s.run(None,{'in':im[:,:,::-1].transpose(2,0,1)[None].astype(np.float32)/255})[0][0].transpose(1,2,0)[:,:,::-1]
    y=cv2.resize(np.clip(y*255,0,255).astype(np.uint8),(1000,1400),interpolation=cv2.INTER_AREA)
    cv2.imwrite(out,cv2.addWeighted(y,.7,cv2.resize(im,(1000,1400),interpolation=cv2.INTER_LANCZOS4),.3,0))
F=[cv2.imread(f'{W}/up/{i}.png') for i in idx]
d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);d.setFinestScale(1)
yy,xx=np.mgrid[0:1400,0:1000].astype(np.float32)
warp=lambda im,f:cv2.remap(im,xx-.5*f[...,0],yy-.5*f[...,1],cv2.INTER_CUBIC,borderMode=1)
out=[F[0]]
for p,q in zip(F,F[1:]):
    gp,gq=[cv2.cvtColor(i,cv2.COLOR_BGR2GRAY) for i in (p,q)]
    out+=[cv2.addWeighted(warp(p,d.calc(gp,gq,None)),.5,warp(q,d.calc(gq,gp,None)),.5,0),q]
S=[base64.b64encode(cv2.imencode('.webp',i,[cv2.IMWRITE_WEBP_QUALITY,80])[1]).decode() for i in out]
open(W+'.html','w').write(PAGE.replace('__TITLE__',title).replace('__FRAMES__',json.dumps(S)))
print('HOTOVO',W+'.html')
```
