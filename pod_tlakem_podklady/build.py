# python build.py  -> hra.html (dva hráči u jednoho PC) a web/ (hra přes internet, nahrává se na mucker.cz)
import glob,base64,json,os
A={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob('art/*.webp')}
s=open('sablona.html',encoding='utf-8').read().replace('__ART__',json.dumps(A))
import re
p=open('prototyp_mechy_balicek.html',encoding='utf-8').read()
p,n=re.subn(r'<template class="t">.*?</template>','',p,flags=re.S); assert n==2
def rp(a,b):
    global p
    assert a in p,a; p=p.replace(a,b,1)
i=p.index('<script>'); p=p[:i]+'__CARDS__'+p[i:]
a=p.index('const last=!packs'); z=p.index("n=0;state='pack'")
p=p[:a]+"const f=F;packs++;\ndeck=f.map((f,i)=>({f,art:i}));"+p[z:]
rp("T[0].content.querySelector('img').src","BACK")
rp('</style>','#again{display:none!important}</style>')
s=s.replace('__PACK__',json.dumps(p).replace('</','<\\/'))

s=s.replace('</script></html>','</script>'+'''<div id="cv" style="position:fixed;inset:0;z-index:20;background:#0e0c0a;display:none;place-content:center;text-align:center;font-size:4vh;cursor:pointer"></div>
<script>const cv=document.getElementById('cv'),base=render;let seen=-1;
render=()=>{base();if(phase!='play'&&phase!='deploy'){seen=-1;cv.style.display='none';return}
if(t!==seen){seen=t;$('#z').style.display='none';cv.innerHTML=`<div><p>${log[0]||''}</p><h1>Předej myš hráči ${t+1}</h1><p>Klikni, až se soupeř nebude dívat.</p></div>`;cv.style.display='grid'}};
cv.onclick=()=>{cv.style.display='none'};render();
</script></html>''')
open('hra.html','w',encoding='utf-8').write(s)

# web/: obrázky a balíček jsou samostatné soubory (drží je cache), místo zakrývací vrstvy je online/
import shutil,hashlib
def cti(f): return open(f,encoding='utf-8').read()
v=lambda b:hashlib.md5(b).hexdigest()[:8]
os.makedirs('web/art',exist_ok=True)
U={}
for f in sorted(glob.glob('art/*.webp')):
    n=os.path.basename(f);shutil.copyfile(f,'web/art/'+n);U[n[:-5]]=f'art/{n}?v='+v(open(f,'rb').read())
for f in ('api.php','.htaccess','og.jpg'): shutil.copyfile('online/'+f,'web/'+f)
open('web/balicek.txt','w',encoding='utf-8').write(p)
w=cti('sablona.html')
def rw(a,b):
    global w
    assert w.count(a)==1,a; w=w.replace(a,b)
# Balíček běží v iframe a masky fólií potřebují úplné adresy.
rw('const A=__ART__;','const A='+json.dumps(U)+';for(const k in A)A[k]=new URL(A[k],location.href).href;')
rw('const PACK=__PACK__;',"let PACK='';fetch('balicek.txt?v="+v(p.encode())+"').then(r=>r.text()).then(x=>PACK=x);")
i=w.index('<title>');j=w.index('<link href="https://fonts')
w=w[:i]+'''<title>Pod tlakem</title>
<meta name="description" content="Karetní souboj parních mechů pro dva hráče přes internet. Stačí poslat odkaz.">
<meta name="robots" content="noindex">
<meta property="og:title" content="Pod tlakem: souboj parních mechů"><meta property="og:description" content="Přijmi výzvu. Hraje se v prohlížeči na počítači.">
<meta property="og:image" content="https://mucker.cz/games/pod-tlakem/og.jpg"><meta property="og:type" content="website">
<script src="/consent.js?v=20261211"></script>
'''+w[j:]
rw('</script></html>','</script>'+cti('online/lobby.html').replace('__M1__',U['M1'])+'<script>\n'+cti('online/online.js')+'</script></html>')
open('web/index.html','w',encoding='utf-8').write(w)
