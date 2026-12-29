import subprocess
E='/home/claude/e/'
def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
def v(src,ss,t,vf,out,crf='40'): ff('-ss',ss,'-t',t,'-i',E+src+'.mp4','-vf',vf,'-an','-c:v','libvpx-vp9','-b:v','0','-crf',crf,f'assets/{out}.webm')
v('Boiler explosion — 4 seconds','0','3.2','crop=768:860:0:80,scale=480:-2','v-vybuch','38')
v('Cannon muzzle flash','0.55','0.9','crop=400:600:368:360,scale=260:-2','v-plamen')
v('Pressurized steam jet','1.6','2.6','crop=280:1100:10:0,scale=160:-2','v-para')
v('Electric arcs','0.8','2.5','crop=768:900:0:220,scale=260:-2','v-zkrat')
v('Oil fire','0','2.5','crop=768:1000:0:0,scale=220:-2','v-ohen')
ff('-ss','1.0','-i',E+'Cannon muzzle flash.mp4','-vf','crop=390:200:375:560,scale=240:-2','-frames:v','1','assets/i-strela.webp')
def z(src,ss,t,out,extra=''):
    a=['-ss',ss,'-t',t,'-i',E+src+'.mp4','-vn','-ac','1']
    r=subprocess.run(['ffmpeg',*a,'-af',(extra+',' if extra else '')+'volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    peak=float(r.split('max_volume:')[1].split('dB')[0])
    ff(*a,'-af',(extra+',' if extra else '')+f'volume={-1-peak}dB,afade=t=out:st={float(t)*.75}:d={float(t)*.25}','-b:a','96k',f'assets/z-{out}.mp3')
z('Boiler explosion — 4 seconds','0','3.8','vybuch')
z('Cannon muzzle flash','0.2','1.3','delo')
z('Pressurized steam jet','1.0','1.8','para')
z('Electric arcs','0.5','1.5','zkrat')
# odvozené: pro tyto zásahy zatím nemáme vlastní nahrávku
z('Boiler explosion — 4 seconds','0','0.7','uder','lowpass=f=300,asetrate=33000,aresample=44100')
z('Cannon muzzle flash','0.27','0.12','davka')
z('Steel claw slashes','0.22','0.45','sek','highpass=f=250')
