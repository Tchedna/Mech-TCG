import cv2,numpy as np,subprocess,glob
E='/home/claude/e/'
def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
vp=['-an','-c:v','libvpx-vp9','-b:v','0','-crf','38']
# výřez shora odstraní vodoznak CapCut
ff('-ss','0.2','-t','1.1','-i',E+'Steel claw slashes.mp4','-vf','crop=768:1075:0:150,scale=384:-2',*vp,'assets/v-drap.webm')
ff('-ss','2.6','-t','1.6','-i',E+'Grinding sparks.mp4','-vf','crop=768:1100:0:150,scale=384:550',*vp,'assets/v-jiskry.webm')
# kotouč: pravá (celá) polovina zrcadlená na celý, vyříznutý do kruhu
ff('-ss','1','-i',E+'Spinning circular saw.mp4','-frames:v','1','/tmp/k.png')
k=cv2.imread('/tmp/k.png'); g=cv2.cvtColor(k,cv2.COLOR_BGR2GRAY)
c=cv2.HoughCircles(cv2.medianBlur(g,5),cv2.HOUGH_GRADIENT,1,500,param1=40,param2=15,minRadius=40,maxRadius=110)
cx,cy=(int(c[0,0,0]),int(c[0,0,1])) if c is not None else (128,605)
row=np.where(g[cy,cx:]>30)[0]; R=int(row.max())
h=k[cy-R:cy+R,cx:cx+R]; d=np.hstack([h[:,::-1],h]); d=cv2.resize(d,(360,360))
yy,xx=np.mgrid[:360,:360]; a=np.clip((178-np.hypot(xx-179.5,yy-179.5))*60,0,255).astype(np.uint8)
cv2.imwrite('assets/kotouc.webp',np.dstack([d,a]),[cv2.IMWRITE_WEBP_QUALITY,85]); print('stred',cx,cy,'R',R)
# šrámy: z plechu jen okolí díry
for n,f in (('drap','Roztr*'),('rez','Sp*'),('sek','Zrez*')):
    im=cv2.imread(glob.glob(E+f+'.png')[0]); gr=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    m=((gr<24)&(im[...,1]<60)).astype(np.uint8)
    m[:170]=0; m[-170:]=0; m[:,:100]=0; m[:,-100:]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    num,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((9,9),np.uint8)))
    big=st[1:,4].max(); keep=np.isin(lab,[i for i in range(1,num) if st[i,4]>big*(.6 if n=='sek' else .2)]).astype(np.uint8)*255
    a=cv2.GaussianBlur(cv2.dilate(keep,cv2.getStructuringElement(2,(33,33))),(0,0),8)
    x,y,w,hh=cv2.boundingRect((a>8).astype(np.uint8))
    o=np.dstack([im,a])[y:y+hh,x:x+w]; o=cv2.resize(o,(500,int(500*hh/w)))
    cv2.imwrite(f'assets/s-{n}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(f'/tmp/s-{n}.png',o); print(n,o.shape)
# zvuky, srovnané na stejnou špičku
for n,f,ss,t in (('drap','Steel claw slashes',0.2,1.5),('pila','Spinning circular saw',0.2,1.5),('jiskry','Grinding sparks',2.4,1.5)):
    src=E+f+'.mp4'
    r=subprocess.run(['ffmpeg','-ss',str(ss),'-t',str(t),'-i',src,'-af','volumedetect','-vn','-f','null','-'],capture_output=True,text=True).stderr
    peak=float(r.split('max_volume:')[1].split('dB')[0]); print(n,'peak',peak)
    ff('-ss',str(ss),'-t',str(t),'-i',src,'-vn','-ac','1','-af',f'volume={-1-peak}dB,afade=t=out:st={t-.25}:d=0.25','-b:a','96k',f'assets/z-{n}.mp3')
def tile(p):
    a=cv2.imread(p,cv2.IMREAD_UNCHANGED); al=a[...,3:]/255; t=(a[...,:3]*al+np.array([90,150,190])*(1-al)).astype(np.uint8); return cv2.resize(t,(400,240))
cv2.imwrite('/tmp/m.png',np.hstack([tile('/tmp/s-drap.png'),tile('/tmp/s-rez.png'),tile('/tmp/s-sek.png'),tile('assets/kotouc.webp')]))
