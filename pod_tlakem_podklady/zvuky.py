# Zvuky hrdinů při nasazení. Spusť: python zvuky.py havran medved -> assets/z-havran.mp3, assets/z-medved.mp3 (bez jmen udělá všechny)
# Havran, medvěd, kanec, bič a srdce jsou sestříhané nahrávky z nahravky/ (autoři a licence v nahravky/zdroje.json, uvádí je online/karty.html).
# Sova, vlk, kočka a daman jsou vypočítané. Sova a vlk se autorům líbí, nepřepisovat je.
import numpy as np,subprocess,sys
SR=44100;rng=np.random.default_rng(7)
def cas(d):return np.arange(int(d*SR))/SR
def krivka(d,*body):t=cas(d);x,y=zip(*body);return np.interp(t/d,x,y)          # body: (0..1, hodnota)
def obal(d,nabeh=.03,dobeh=.08):t=cas(d);return np.clip(t/nabeh,0,1)*np.clip((d-t)/dobeh,0,1)
def hladky(n,hz):                                                              # pomalý náhodný průběh -1..1
    k=max(2,int(n/SR*hz)+2);return np.interp(np.linspace(0,k-1,n),np.arange(k),rng.uniform(-1,1,k))
def pasmo(x,lo,hi):F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);return np.fft.irfft(F,len(x))
def sum_(d,lo,hi):return pasmo(rng.standard_normal(int(d*SR)),lo,hi)
def hlas(f0,formanty,sikmost=1.,nej=9000):
    """Harmonické tóny výšky f0(t), hlasitost každého určují formanty [(kmitočet(t), šířka, síla)]."""
    faze=2*np.pi*np.cumsum(f0)/SR;v=np.zeros(len(f0))
    for n in range(1,int(nej/f0.min())+1):
        f=n*f0;a=sum(s/(1+((f-F)/B)**2) for F,B,s in formanty);v+=np.where(f<nej,a,0)*n**-sikmost*np.sin(n*faze+n*n*.7)
    return v
def prostor(x,delka,podil):
    n=int(delka*SR);h=rng.standard_normal(n)*np.exp(-6*np.arange(n)/n);N=len(x)+n;m=np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(pasmo(h,200,5000),N),N);y=np.zeros(N);y[:len(x)]=x
    return y+m/np.abs(m).max()*np.abs(x).max()*podil
def rada(*casti):                                                              # (začátek v s, zvuk)
    N=max(int(z*SR)+len(x) for z,x in casti);y=np.zeros(N)
    for z,x in casti:a=int(z*SR);y[a:a+len(x)]+=x
    return y
def n1(x):return x/np.abs(x).max()
def nahravka(f,od,do,vyska=1.,filtr='anull'):                                  # výřez od..do v sekundách, vyska < 1 = hlubší a pomalejší
    p=subprocess.run(['ffmpeg','-v','error','-i','nahravky/'+f,'-af',f'aresample={SR},{filtr},atrim={od}:{do},asetpts=N/SR/TB,asetrate={int(SR*vyska)},aresample={SR}','-f','f32le','-ac','1','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(p,'<f4').astype(float);k=int(.012*SR);x[:k]*=np.linspace(0,1,k);x[-3*k:]*=np.linspace(1,0,3*k);return x

def sova():
    def hu(d,chveni=0,h=1):
        f=krivka(d,(0,355),(.18,392),(.7,385),(1,348));t=cas(d);tr=1-chveni*.5*(1+np.sin(2*np.pi*11*t))*np.clip(t/d*1.5-.3,0,1)
        p=2*np.pi*np.cumsum(f)/SR;return h*obal(d,.07,.16)*tr*(np.sin(p)+.16*np.sin(2*p)+.07*np.sin(3*p)+.05*n1(sum_(d,300,900)))
    return prostor(rada((0,hu(.62)),(.95,hu(.16,0,.55)),(1.17,hu(.95,.75))),.9,.35)
def kocka():
    d=.82;f=krivka(d,(0,470),(.25,690),(.55,650),(1,430))*(1+.012*hladky(int(d*SR),18))
    x=hlas(f,[(krivka(d,(0,320),(.22,420),(.45,980),(.75,800),(1,380)),130,1),(krivka(d,(0,2100),(.25,2000),(.5,1650),(1,900)),240,.75),(np.full(len(f),3300.),420,.35)],.55)
    return prostor(n1(x)*obal(d,.09,.22)+.02*sum_(d,2000,7000)*obal(d,.1,.3),.35,.15)
def bic():
    return nahravka('bic.ogg',.1,.8,filtr='highpass=f=60')
def kanec():                                                                   # skutečné prase o kus níž, dvě krátká chrochtnutí a dlouhé
    ch=lambda od,do,v,h:h*n1(nahravka('kanec.ogg',od,do,v,'highpass=f=70,lowpass=f=5200'))
    return prostor(rada((0,ch(0,.2,.72,.7)),(.36,ch(.02,.2,.78,.65)),(.72,ch(0,.65,.66,1))),.3,.1)
def medved():                                                                  # zavrčení a delší zařvání, pod ním totéž o oktávu níž
    f='highpass=f=120,afftdn=nr=20:nf=-38'
    r=lambda od,do,v:n1(nahravka('medved.ogg',od,do,v,f));v=lambda od,do:(lambda a,b:(a+.55*b[:len(a)])*obal(len(a)/SR+1e-6,.04,.18)[:len(a)])(r(od,do,.74),r(od,do,.42))
    return np.tanh(1.5*n1(prostor(rada((0,.7*n1(v(1.6,2.15))),(.8,n1(v(.12,.95)))),.8,.16)))
def daman():
    def aw(d,v,h):
        n=int(d*SR);f=krivka(d,(0,v*.72),(.45,v),(1,v*.66))*(1+.02*hladky(n,60));x=hlas(f,[(krivka(d,(0,600),(.45,1150),(1,600)),220,1),(krivka(d,(0,1500),(.5,2300),(1,1400)),380,.8),(np.full(n,3900.),600,.35)],.3)
        return h*np.tanh(1.5*n1(x))*obal(d,.02,.05)
    z=0;c=[]
    for i,d in enumerate([.2,.18,.17,.16,.15,.15,.3]):c.append((z,aw(d,640+45*i,.65+.05*i)));z+=d*.93
    return prostor(rada(*c),.4,.16)
def havran():
    return prostor(np.tanh(2.6*n1(nahravka('havran.mp3',7.36,8.78,.94,'highpass=f=650:p=2,highpass=f=650:p=2,afftdn=nr=24:nf=-46'))),.6,.12)
def vlk():
    def vyj(d,v,h):
        n=int(d*SR);f=krivka(d,(0,v*.5),(.18,v*.96),(.3,v),(.7,v*.97),(.85,v*.86),(1,v*.6))*(1+.008*np.sin(2*np.pi*5.2*cas(d))*np.clip(cas(d)-.6,0,1)+.004*hladky(n,9))
        p=2*np.pi*np.cumsum(f)/SR;return h*obal(d,.16,.5)*(np.sin(p)+.42*np.sin(2*p)+.17*np.sin(3*p+.5)+.07*np.sin(4*p)+.03*n1(sum_(d,500,2500)))
    return prostor(rada((0,vyj(2.1,560,1)),(.55,vyj(1.95,455,.6))),1.3,.4)
def srdce():                                                                   # nahrávka je pod 70 Hz, proto výš a s přidanými harmonickými, ať je slyšet i z notebooku
    def b(v,h):
        x=nahravka('srdce.ogg',.9,1.4,v,'lowpass=f=400');i=np.abs(x).argmax();t=(np.arange(len(x))-i)/SR;return h*n1(np.tanh(3.2*n1(x))*np.where(t<0,np.exp(-(t/.035)**2),np.exp(-t/.06)))
    return pasmo(rada(*[(z+o,b(v,h)) for z in(0,.82) for o,v,h in((0,1.7,1),(.27,2.1,.65))]),45,1400)

for jm,fce in dict(sova=sova,kocka=kocka,bic=bic,kanec=kanec,medved=medved,daman=daman,havran=havran,vlk=vlk,srdce=srdce).items():
    if sys.argv[1:] and jm not in sys.argv[1:]:continue
    x=n1(fce());x=n1(np.tanh(1.4*x))*.94;k=int(.03*SR);x[-k:]*=np.linspace(1,0,k)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','96k',f'assets/z-{jm}.mp3'],input=x.astype('<f4').tobytes(),check=True)
    print(jm,round(len(x)/SR,2),'s, stredni hlasitost',round(20*np.log10(np.sqrt((x**2).mean())),1),'dB')
