# body uvnitř postavy mecha a dílů, kam smí díry, šrámy a oheň
from playwright.sync_api import sync_playwright
import base64,json,cv2,numpy as np
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto('file:///home/claude/fin/pod_tlakem_prototyp.html'); g.wait_for_timeout(1500)
    A=g.evaluate("Object.fromEntries(Object.keys(A).filter(k=>/^[MZ]/.test(k)).map(k=>[k,A[k]]))")
P={};tiles=[]
for k in sorted(A):
    im=cv2.imdecode(np.frombuffer(base64.b64decode(A[k].split(',')[1]),np.uint8),1); im=cv2.resize(im,(300,420))
    m=np.zeros(im.shape[:2],np.uint8); cv2.setRNGSeed(1)
    cv2.grabCut(im,m,(24,30,252,375),np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_RECT)
    a=np.isin(m,(1,3)).astype(np.uint8)
    # u mechů jen horní část (dole bývá zem a lidé)
    a[int(420*(.72 if k[0]=='M' else .8)):]=0; a[:int(420*.16)]=0
    a=cv2.erode(a,np.ones((15,15),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(a)
    if n>1: a=(lab==1+st[1:,4].argmax()).astype(np.uint8)
    RUCNE={'M1':[(45,70),(185,70),(190,195),(45,195)],'M3':[(65,85),(160,85),(160,210),(70,210)],'Z1':[(100,60),(145,60),(150,220),(105,220)],
    'Z2':[(120,75),(165,75),(158,248),(112,248)],'Z9':[(70,70),(105,65),(215,165),(212,240),(175,190)]}
    if k in RUCNE: a=np.zeros_like(a); cv2.fillPoly(a,[np.array(RUCNE[k])],1)
    elif a.sum()<2500:  # výřez se nepovedl: střed karty
        a=np.zeros_like(a); cv2.ellipse(a,(150,195),(70,95),0,0,360,1,-1)
    ys,xs=np.nonzero(a); Q=np.c_[xs,ys].astype(float); sel=[Q[np.linalg.norm(Q-Q.mean(0),axis=1).argmin()]]
    for i in range(9):
        d=np.min([np.linalg.norm(Q-s,axis=1) for s in sel],axis=0); sel.append(Q[d.argmax()])
    P[k]=[[int(x/3),int(y/4.2)] for x,y in sel]
    t=im.copy(); t[a==0]//=3
    for x,y in sel: cv2.circle(t,(int(x),int(y)),6,(0,255,255),-1)
    cv2.putText(t,k,(5,25),0,.9,(0,255,0),2); tiles.append(cv2.resize(t,(200,280)))
while len(tiles)%10: tiles.append(np.zeros((280,200,3),np.uint8))
cv2.imwrite('m.png',np.vstack([np.hstack(tiles[i:i+10]) for i in range(0,len(tiles),10)]))
json.dump(P,open('body.json','w'),separators=(',',':'))
