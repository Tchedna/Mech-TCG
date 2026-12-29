// Otevírání boosteru. Balicek.otevri(karty, 'Hráč 1: ', poZavreni); karty losuje zdroj.html podle data/booster.js.
const Balicek=(()=>{
let KARTY=[],kdo='',zavreno;
const jm=k=>(M[k]||E[k]||[''])[0];
const st=document.createElement('style');st.textContent=`
#bal{position:fixed;inset:0;z-index:500;background:radial-gradient(#2b2621,#0a0908 70%);display:none;flex-direction:column;align-items:center;justify-content:center;gap:2vh;color:#f4ecd8;font-family:Georgia,serif;user-select:none;-webkit-user-select:none;overflow:hidden}
#bs{position:relative;height:min(78vh,130vw);aspect-ratio:5/7;touch-action:none;cursor:pointer}
#bal .k{position:absolute;inset:0;border-radius:2vh;background:center/cover;box-shadow:0 2vh 5vh #000;overflow:hidden;touch-action:none}
#bal .zada{border:1.2vh solid #8a6a3a;box-sizing:border-box}
#bal .zare{overflow:visible;animation:bz .55s infinite alternate}@keyframes bz{to{box-shadow:0 0 11vh 3vh #ffd66b}}
#bp{position:absolute;left:-40%;top:-12%;width:180%;height:124%;cursor:grab;touch-action:none}
#bi{font-size:2.6vh;min-height:1.4em;text-align:center}
#bfl{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:2}
#bsum{display:none;gap:1.2vw;justify-content:center;width:98vw}#bsum .slot{position:relative;width:min(15vw,44vh);aspect-ratio:5/7}
#bal button{display:none;width:auto;padding:10px 24px}`;document.head.append(st);
const R=document.createElement('div');R.id='bal';R.innerHTML='<div id="bs"></div><div id="bsum"></div><div id="bi"></div><button>Pokračovat</button><div id="bfl"></div>';document.body.append(R);
R.oncontextmenu=e=>{e.preventDefault();e.stopPropagation()};
const [S,SUM,I,AG,FL]=R.children;
const snd={potlesk:new Audio(ZVUKY.potlesk),jasot:new Audio(ZVUKY.jasot)};
const ticho=()=>Object.values(snd).forEach(a=>{a.pause();a.currentTime=0});
const hraj=n=>{ticho();snd[n].play().catch(()=>{})};
let ac;const audio=()=>{ac=ac||new AudioContext();ac.resume();return ac};
function tone(f,d,type='triangle',v=.08,at=0){const c=audio(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)}
function sum_(d,v,f){const c=audio(),b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(Math.random()<.12?1:.25)*(1-i/x.length);
const s=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain();s.buffer=b;h.type='highpass';h.frequency.value=f;g.gain.value=v;s.connect(h).connect(g).connect(c.destination);s.start()}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// ---- balíček: trhání vršku ----
const img=new Image();img.src=OBAL;
let n=0,stav='',cv,g,cil=0,p=0,drzi=false,zvuk=0,odlet=0,jiskry=[],beh=0;
const PW=1152,PH=2014,LINE=104,CW=PW*1.8,CH=PH*1.24,OX=PW*.4,OY=PH*.12;
const hrana=Array.from({length:97},(_,i)=>LINE+(Math.sin(i*2.7)*7+(Math.random()-.5)*16));
const yy=x=>{const q=Math.max(0,Math.min(95.999,x/PW*96)),i=q|0;return hrana[i]+(hrana[i+1]-hrana[i])*(q-i)};
function tvar(x0,x1,nahore){g.beginPath();const pts=[];for(let x=x0;x<x1;x+=12)pts.push(x);pts.push(x1);
if(nahore){g.moveTo(x0,0);g.lineTo(x1,0);pts.reverse().forEach(x=>g.lineTo(x,yy(x)))}else{pts.forEach((x,i)=>i?g.lineTo(x,yy(x)):g.moveTo(x,yy(x)));g.lineTo(x1,PH);g.lineTo(x0,PH)}g.closePath()}
function zuby(){g.beginPath();g.moveTo(0,24);for(let x=0;x<PW;x+=48){g.lineTo(x+24,0);g.lineTo(x+48,24)}g.lineTo(PW,PH-24);for(let x=PW;x>0;x-=48){g.lineTo(x-24,PH);g.lineTo(x-48,PH-24)}g.closePath()}
function obal(){g.save();zuby();g.clip();g.drawImage(img,144,143,PW,PH,0,0,PW,PH);g.restore()}
function kresli(t){if(stav!='obal'&&stav!='odlet')return;const dt=Math.min(.05,(t-beh)/1000||0);beh=t;
// trhá se pomalu: nejvýš celá šířka za 1,8 s
const pred=p;p=Math.min(cil,p+PW*dt/1.8);if(p>pred+1&&t-zvuk>70){zvuk=t;sum_(.11,.35,1800);jiskry.push({x:p,y:yy(p),vx:(Math.random()-.3)*260,vy:-150-Math.random()*300,z:1})}
if(stav=='odlet')odlet+=dt;
g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(1,0,0,1,OX,OY);
g.save();g.translate(0,odlet*odlet*3200);
// světlo z otvoru: měkká záře a paprsky
if(p>0){g.save();g.globalCompositeOperation='lighter';g.beginPath();g.rect(-OX,-OY,CW,OY+LINE+8);g.clip();
g.save();g.translate(p/2,LINE);g.scale(p/2+90,330);const s=g.createRadialGradient(0,0,0,0,0,1);s.addColorStop(0,'rgba(255,222,140,.95)');s.addColorStop(.45,'rgba(255,190,80,.4)');s.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=s;g.fillRect(-1,-1,2,2);g.restore();
g.filter='blur(6px)';for(let i=0;i<9;i++){const x=p*(i+.5)/9,a=(i-4)*.13+Math.sin(t/400+i*2)*.05;g.fillStyle=`rgba(255,220,140,${.1+.08*Math.sin(t/230+i*3)})`;g.beginPath();g.moveTo(x-9,LINE);g.lineTo(x+a*380-34,LINE-360);g.lineTo(x+a*380+34,LINE-360);g.lineTo(x+9,LINE);g.fill()}g.restore()}
g.save();tvar(0,PW,false);g.clip();obal();g.restore();
if(p>0){g.strokeStyle='#e9e4da';g.lineWidth=7;g.beginPath();for(let x=0;x<=p;x+=12)x?g.lineTo(x,yy(x)):g.moveTo(x,yy(x));g.stroke()}
g.restore();
// vršek: neodtržená část
if(p<PW){g.save();tvar(p,PW,true);g.clip();obal();g.restore()}
// odtržená část se zvedá a kroutí
if(p>0){g.save();const W=24;let x=p,y=yy(p);if(stav=='odlet'){g.translate(-odlet*900,-odlet*1100);g.rotate(-odlet*.5)}
for(let d=0;d<p;d+=W){const w=Math.min(W,p-d),sx=p-d-w,a=Math.min(3.1416,(d+w)/88),h=yy(sx+w);
g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.rect(-w-1.5,-h-4,w+3,h+4);g.clip();g.translate(-sx-w,-h);tvar(sx-2,sx+w+2,true);g.clip();obal();
if(a>1.55){g.fillStyle=`rgba(150,150,158,.8)`;g.fillRect(sx-2,0,w+4,LINE+40)}
g.fillStyle=a>1.55?`rgba(255,255,255,${.5*Math.abs(Math.sin(a*3))})`:`rgba(0,0,0,${a*.14})`;g.fillRect(sx-2,0,w+4,LINE+40);g.restore();
x-=w*Math.cos(a);y-=w*Math.sin(a)}g.restore()}
jiskry=jiskry.filter(j=>(j.z-=dt*1.4)>0);for(const j of jiskry){j.x+=j.vx*dt;j.y+=j.vy*dt;j.vy+=900*dt;g.fillStyle=`rgba(255,226,150,${j.z})`;g.fillRect(j.x,j.y,9,9)}
if(stav=='obal'&&p>=PW){stav='odlet';drzi=false;sum_(.4,.5,900);I.textContent='';setTimeout(zada,900)}
requestAnimationFrame(kresli)}
function novy(){ticho();holoUvolni();n=0;cil=p=odlet=0;jiskry=[];stav='obal';SUM.style.display='none';SUM.replaceChildren();AG.style.display='none';S.style.display='';
S.innerHTML='<canvas id="bp"></canvas>';cv=S.firstChild;cv.width=CW;cv.height=CH;g=cv.getContext('2d');const h=KARTY.find(c=>c.f=='hol');if(h)holoNacti(h.k);I.textContent=kdo+'Chyť vršek vlevo, drž levé tlačítko a táhni doprava.';requestAnimationFrame(kresli)}
const kdeX=e=>{const r=S.getBoundingClientRect();return (e.clientX-r.left)/r.width*PW};
const kdeY=e=>{const r=S.getBoundingClientRect();return (e.clientY-r.top)/r.height*PH};
S.addEventListener('pointerdown',e=>{if(e.button||stav!='obal')return;audio();if(kdeY(e)<PH*.22&&kdeX(e)<p+PW*.3){drzi=true;S.setPointerCapture(e.pointerId)}});
S.addEventListener('pointermove',e=>{if(drzi&&stav=='obal'){const x=kdeX(e);cil=Math.max(cil,x>PW*.92?PW:x)}});
const pust=()=>{if(drzi){drzi=false;cil=p}};S.addEventListener('pointerup',pust);S.addEventListener('pointercancel',pust);
// ---- karty ----
function zada(){stav='zada';S.innerHTML=`<div class="k zada" style="background-image:url(${A.R1})"></div>`;S.firstChild.animate([{transform:'translateY(6%) scale(.94)'},{transform:'none'}],220);
I.textContent=`Karta ${n+1} z ${KARTY.length} · klepni a otoč`}
function karta(c){const d=document.createElement('div');d.className='k face';d.dataset.k=c.k;d.dataset.f=c.f;d.style.backgroundImage=`url(${c.f=='hol'?HOLONAHLED[c.k]:A[c.k]})`;if(c.f&&c.f!='hol')foilAdd(d,c.f);return d}
async function otoc(){stav='cekej';const c=KARTY[n],b=S.firstChild;
if(c.t){b.classList.add('zare');I.textContent='…';[0,.3,.56,.79,.98,1.13,1.26,1.37].forEach((t,i)=>tone(220+i*65,.16,'sine',.12,t));await wait(1500)}
b.classList.remove('zare');b.animate([{},{transform:'scaleX(0)'}],{duration:140,fill:'forwards'});await wait(140);
const d=karta(c);S.replaceChildren(d);d.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],180);
if(c.t==2){FL.animate([{opacity:.9},{opacity:0}],800);[523,659,784,1047,1319].forEach((f,i)=>tone(f,1.2,'triangle',.09,i*.08));hraj('jasot')}
else if(c.t==1){[659,880].forEach((f,i)=>tone(f,.5,'sine',.08,i*.08));hraj('potlesk')}else tone(330,.12);
I.innerHTML=`${c.n} · ${jm(c.k)} · drž a táhni pro naklonění, klepni dál`;await wait(c.t?900:200);stav='lic'}
function dalsi(){stav='cekej';snd.potlesk.pause();S.firstChild.animate([{},{transform:'translateX(130%) rotate(14deg)',opacity:0}],{duration:260,fill:'forwards'}).finished.then(()=>{if(++n<KARTY.length)zada();else souhrn()})}
function souhrn(){stav='souhrn';holoUvolni();S.style.display='none';S.replaceChildren();SUM.style.display='flex';SUM.replaceChildren(...KARTY.map(c=>{const w=document.createElement('div');w.className='slot';w.append(karta(c));return w}));I.textContent='Karty máš ve sbírce, fólie nahradí stejné základní karty v balíčku. Každou můžeš naklonit.';AG.style.display='block'}
S.addEventListener('click',()=>{if(stav=='zada')otoc();else if(stav=='lic')dalsi()});
AG.onclick=()=>{ticho();holoUvolni();stav='';R.style.display='none';SUM.replaceChildren();zavreno()};
tah(e=>e.target.closest?.('#bal .face'),(c,x)=>c.dataset.f=='hol'&&holoKresli(c,x));
return{otevri(karty,jmeno,hotovo){KARTY=karty;kdo=jmeno;zavreno=hotovo;R.style.display='flex';img.decode().then(novy)}};
})();
