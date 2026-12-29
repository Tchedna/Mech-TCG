import subprocess
E='/home/claude/e/'
# čistě černé pozadí (jinak je vidět obdélník videa); u jisker pryč obrobek a bruska
C='colorlevels=rimin=0.13:gimin=0.11:bimin=0.11'
def v(src,ss,t,vf,out):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',ss,'-t',t,'-i',E+src+'.mp4','-vf',vf,'-an','-c:v','libvpx-vp9','-b:v','0','-crf','38',f'assets/{out}.webm'],check=True)
v('Grinding sparks','2.6','1.6',"crop=568:1100:0:150,scale=284:550,format=gbrp,geq=r='r(X,Y)*clip((W-X)/26,0,1)':g='g(X,Y)*clip((W-X)/26,0,1)':b='b(X,Y)*clip((W-X)/26,0,1)',"+C+",format=yuv420p",'v-jiskry')
v('Boiler explosion — 4 seconds','0','3.2','crop=768:860:0:80,scale=480:-2,'+C,'v-vybuch')
v('Pressurized steam jet','1.6','2.6','crop=280:1100:10:0,scale=160:-2,'+C,'v-para')
v('Electric arcs','0.8','2.5','crop=768:900:0:220,scale=260:-2,'+C,'v-zkrat')
v('Oil fire','0','2.5','crop=768:1000:0:0,scale=220:-2,'+C,'v-ohen')
v('Cannon muzzle flash','0.55','0.9','crop=400:600:368:360,scale=260:-2,'+C,'v-plamen')
