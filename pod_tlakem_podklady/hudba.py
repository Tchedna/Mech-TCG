# Hudební podkres, složený a vypočítaný (žádná cizí nahrávka). Spusť: python hudba.py -> assets/hudba.mp3
# 24 taktů v d moll, 64 úderů za minutu: stroj se rozjíždí / violoncello / plný chod. Všechno se skládá do kruhu, takže smyčka navazuje.
import numpy as np,subprocess
SR=44100;DOBA=60/64;TAKT=4*DOBA;TAKTU=24;N=int(TAKTU*TAKT*SR);rng=np.random.default_rng(11)
suche=np.zeros((2,N));mokre=np.zeros((2,N))
def ton(j):                                                                    # 'D3' -> Hz
    return 440*2**((dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)[j[0]]+(j[1]=='b')*-1+(j[1]=='#')+12*int(j[-1])-57)/12)
def vloz(x,takt,pan=0.,hlas=1.,dozvuk=.4):
    a=int(takt*TAKT*SR);i=np.arange(a,a+len(x))%N;L,P=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
    for k,g in((0,L),(1,P)):np.add.at(suche[k],i,x*hlas*g*(1-dozvuk));np.add.at(mokre[k],i,x*hlas*g*dozvuk)
def stul(sila,n=24):p=np.linspace(0,2*np.pi,4097)[:-1];t=sum(np.sin(k*p+k*k*.4)*k**-sila for k in range(1,n+1));return t/np.abs(t).max()
SMYCEC,CELO=stul(1.3),stul(1.05,20)
def tabulka(T,f):return T[(np.cumsum(f)/SR*4096).astype(np.int64)%4096]
def cas(d):return np.arange(int(d*SR))/SR
def obal(d,a,r):t=cas(d);return np.sin(np.clip(t/a,0,1)*np.pi/2)**2*np.sin(np.clip((d-t)/r,0,1)*np.pi/2)**2
def pasmo(x,lo,hi):F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4),len(x))

AK=dict(Dm=['D2','A2','D3','F3','A3'],Bb=['Bb1','F2','Bb2','D3','F3'],Gm=['G1','D2','Bb2','D3','G3'],A=['A1','E2','A2','C#3','E3'],As=['A1','E2','A2','D3','E3'],F=['F1','C3','F2','A2','C3'],C=['C2','G2','C3','E3','G3'])
postup='Dm Dm Bb Bb Gm Gm As A  Dm F Bb Gm Dm Bb Gm A  Dm C Bb A Dm C Bb A'.split()
# smyčce: každý tón pět mírně rozladěných hlasů, náběh přes dobu
for b,a in enumerate(postup):
    d=TAKT+1.7;e=obal(d,1.3,1.7);cast=b//8
    for i,n in enumerate(AK[a]):
        for v in range(5):
            f=ton(n)*(1+(v-2)*.0021)*(1+.0011*np.sin(2*np.pi*(.17+.07*v)*cas(d)+v));vloz(tabulka(SMYCEC,f)*e,b-.12,(v-2)*.38,(.032,.026,.05,.056,.052)[i]*(.8,1,1.12)[cast],.55)
    if cast==2:                                                                # ve třetím dílu vysoké chvění
        for i,n in enumerate(AK[a][2:]):
            f=np.full(len(e),2*ton(n));vloz(tabulka(SMYCEC,f*(1+.003*np.sin(2*np.pi*5*cas(d))))*e*(.6+.4*np.sin(2*np.pi*2/DOBA*cas(d))),b-.12,(-.6,.6,0)[i],.021,.7)
# stroj: píst, pára, kovadlina
def pist(h):t=cas(.55);p=2*np.pi*np.cumsum(46+70*np.exp(-t/.028))/SR;return h*np.sin(p)*np.exp(-t/.13)*np.clip(t/.003,0,1)
def para(d,h):t=cas(d);return h*pasmo(rng.standard_normal(len(t)),2300,7000)*np.clip(t/.03,0,1)*np.exp(-t/(d/4))
def kov(f,h,d=1.6):t=cas(d);return h*sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*q) for r,a,q in((1,1,3.2),(2.76,.7,5),(5.4,.45,9),(8.93,.25,15)))*np.clip(t/.001,0,1)
for b in range(TAKTU):
    cast=b//8;s=(.55 if b<4 else .8,.72,1)[cast]
    for d in range(4):
        if d%2==0:vloz(pist(.27*s),b+d/4,0,1,.12)
        elif b>=2:vloz(para(.62,.085*s),b+d/4,(-.45,.45)[d//2],1,.35)
        if cast==2:vloz(pist(.15),b+d/4+.125,.15,1,.15);vloz(para(.16,.05),b+d/4+.125,-.2,1,.3)
        elif cast==0 and b>=4:vloz(para(.13,.032),b+d/4+.125,.3,1,.3)
    if b%2 and b>2:vloz(kov(311,.055*s),b+.5,.55,1,.75)
    if cast==2:vloz(kov(415,.045),b+.875,-.6,1,.75)
# zvon v dálce na začátku dílů
for b in(0,8,16,20):
    t=cas(6);vloz(sum(a*np.sin(2*np.pi*ton('D3')*r*t)*np.exp(-t*q) for r,a,q in((.5,.6,.5),(1,1,.7),(1.19,.55,.9),(1.5,.35,1.1),(2,.5,1.3),(2.74,.25,2),(4.07,.12,3)))*np.clip(t/.004,0,1),b,-.25,.05,.85)
# víření tympánu před dalším dílem
for b in(7,15,23):
    for k in range(16):
        t=cas(.7);vloz(np.sin(2*np.pi*np.cumsum(73.4*(1+.12*np.exp(-t/.03)))/SR)*np.exp(-t/.16)*np.clip(t/.004,0,1),b+.5+k/32,.2,.03+.012*k**.9,.45)
# violoncello: (takt, délka v dobách, tón)
MEL=[(8,3,'A3'),(8.75,1,'G3'),(9,3,'F3'),(9.75,1,'G3'),(10,2.5,'F3'),(10.625,1.5,'D3'),(11,4,'Bb2'),(12,2,'D3'),(12.5,2,'F3'),(13,3,'D4'),(13.75,1,'C4'),(14,2,'Bb3'),(14.5,2,'G3'),(15,2,'A3'),(15.5,2,'C#3'),
 (16,4,'D3'),(17,2,'E3'),(17.5,2,'G3'),(18,3,'F3'),(18.75,1,'D3'),(19,4,'C#3'),(20,2,'D4'),(20.5,2,'A3'),(21,2,'G3'),(21.5,2,'E3'),(22,3,'F3'),(22.75,1,'G3'),(23,2,'E3'),(23.5,2,'A2')]
pred=ton('F3')
for b,dob,n in MEL:
    d=dob*DOBA+.45;t=cas(d);f0=ton(n);f=f0*(1+(pred/f0-1)*np.exp(-t/.035)*.6)*(1+.0055*np.sin(2*np.pi*5.4*t)*np.clip(t-.25,0,1)/1);pred=f0
    x=tabulka(CELO,f)*obal(d,.16,.42)*(.85+.15*np.sin(np.pi*t/d));x=pasmo(x,110,3600)+.012*pasmo(rng.standard_normal(len(t)),700,3000)*obal(d,.1,.4);vloz(x,b,.18,.2 if b<16 else .18,.45);vloz(x*0+tabulka(CELO,f*.5)*obal(d,.2,.42),b,-.1,.035,.5)
# hala: kruhový dozvuk, konec přeteče na začátek
for k in(0,1):
    n=int(3.4*SR);h=np.zeros(N);h[:n]=rng.standard_normal(n)*np.exp(-6.2*np.arange(n)/n)*np.clip(np.arange(n)/(.012*SR),0,1);h=pasmo(h,230,5000);h/=np.sqrt((h**2).sum());suche[k]+=np.fft.irfft(np.fft.rfft(mokre[k])*np.fft.rfft(h),N)*1.1
x=suche/np.abs(suche).max();x=np.tanh(1.2*x);x=x/np.abs(x).max()*.5
k=int(.12*SR);r=np.sin(np.linspace(0,np.pi/2,k))**2;x[:,:k]*=r;x[:,-k:]*=r[::-1]              # mp3 dělá ve smyčce drobnou mezeru, krátké nadechnutí ji schová
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','assets/hudba.mp3'],input=x.T.astype('<f4').tobytes(),check=True)
print('hudba',round(N/SR,1),'s')
