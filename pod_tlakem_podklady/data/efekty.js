// Efekty navíc: živé bojiště, nástup a rozpad mechů, montáž, spalování, výhra.
// Jen kreslí. Porovnává, co na stole bylo, s tím, co je na něm teď, takže pravidla ani síť nemění a oba hráči vidí totéž.
// Vypnutí: tlačítko Efekty vlevo nahoře nebo ?fx=0 v adrese.

// Všechno, co se ladí, je tady.
const EFEKTY={
 pocasi:['dest','snih','mlha','bourka'],           // k pozadím P0 až P3
 // zbraň -> druh útoku a časy dopadů v ms (stejné jako v efekt() ve zdroj.html)
 utok:{Z5:'delo',Z12:'kulomet',Z13:'kulomet',Z6:'buchar',Z2:'pest',Z4:'pila',Z7:'retez',Z1:'kosa',Z9:'drap',M6:'cepel'},
 dopad:{delo:[190,300,410,520],buchar:[760],pest:[440],pila:[970],retez:[1070],kosa:[950],cepel:[950],drap:[150,620],naraz:[490]},
 davka:{Z12:10,Z13:18},                            // počet ran kulometů, rána po 48 ms
 sila:{delo:.45,kulomet:.16,buchar:1,pest:.7,pila:.5,retez:.6,kosa:.9,cepel:.8,drap:.6,naraz:.8},
 // hrdina -> zvuk při nasazení (assets/z-*.mp3, dělá je zvuky.py): zvíře z obrázku, Komisařka bič, Zdravotnice tlukot srdce
 hlasy:{H1:'kocka',H3:'bic',H4:'kanec',H5:'sova',H6:'medved',H7:'daman',H9:'srdce',H10:'havran',H11:'vlk'},
 strepu:{mech:85,dil:22},
 castic:2200,
 trhani:10,                                        // největší otřes kamery v px
};

(()=>{
const W=1720,H=720,PRESAH=1.08,R=Math.random,mezi=(a,b)=>a+R()*(b-a);
const g0=$('#g'),kam=document.createElement('div');
kam.id='kam';kam.style.height='100vh';g0.before(kam);
const platno_=z=>{const c=document.createElement('canvas');c.style.cssText=`position:absolute;left:${(1-PRESAH)*50}%;top:${(1-PRESAH)*50}%;width:${PRESAH*100}%;height:${PRESAH*100}%;pointer-events:none;z-index:${z}`;return c};
const vrstva=css=>{const d=document.createElement('div');d.style.cssText=`position:absolute;left:50%;top:50%;width:${W}px;height:${H}px;pointer-events:none;${css}`;return d};
const zadni=platno_(0),predni=platno_(7),video=vrstva('z-index:5;mix-blend-mode:screen'),napisy=vrstva('z-index:8');
kam.append(zadni,g0,video,predni,napisy);

// ---------- WebGL ----------
const VS='attribute vec2 a;attribute vec2 b;attribute vec4 c;attribute vec2 e;uniform vec2 S;varying vec2 u;varying vec4 d;varying vec2 k;void main(){u=b;d=c;k=e;gl_Position=vec4((a.x-860.)*S.x,-(a.y-360.)*S.y,0.,1.);}';
const HLUK='float h(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}';
// Bojiště: fotka pozadí, tlakové vlny, které ji opravdu ohýbají, počasí a blesky.
const FZ=`precision highp float;uniform vec2 O,ra,rb,P;uniform float T,X,F,Q,N;uniform sampler2D A,B;uniform vec4 V,L[4];uniform vec2 Z;${HLUK}
float dest(vec2 q,float n,float v,float s){q.x+=q.y*.13;float c=floor(q.x*n),r=h(c*1.7+s),y=fract(q.y*(.75+r*.4)-T*v*(.8+r*.4)+r*17.);return smoothstep(.8,.985,y)*step(y,.99)*pow(1.-2.*abs(fract(q.x*n)-.5),4.)*step(.55,h(c*3.1+s*9.));}
float snih(vec2 q,float n,float v,float s){q.y-=T*v;q.x+=sin(T*.5+s*3.+q.y*2.)*.05+T*v*.35;q*=n;vec2 i=floor(q),f=fract(q)-.5,o=vec2(h2(i+s),h2(i+s+7.))*.7-.35;float r=.05+.09*h2(i+s+3.);return smoothstep(r,r*.25,length(f-o))*step(.35,h2(i+s+11.));}
void main(){vec2 u=gl_FragCoord.xy/O;u.y=1.-u.y;float po=O.x/O.y;vec2 q=vec2((u.x-.5)*po,u.y-.5),o=vec2(0.);float sv=0.;
for(int i=0;i<4;i++){vec2 d=(q-L[i].xy)*vec2(1.,1.7);float r=length(d),a=L[i].z,w=exp(-pow((r-a*1.25)*11.,2.))*L[i].w*exp(-a*2.4);o-=d/(r+.001)*w*.075;sv+=w*.55;}
vec2 p=(u-.5)*.93+P*.011+o;vec3 c=mix(texture2D(A,p*ra+.5).rgb,texture2D(B,p*rb+.5).rgb,X)*mix(.88,.7,u.y);
float zem=smoothstep(-.32,-.05,q.y),ob=1.-zem;
float ml=no(q*vec2(1.5,5.)+vec2(T*.05,T*.01))*.6+no(q*vec2(3.5,9.)-vec2(T*.08,0.))*.4;
c=mix(c,vec3(.62,.6,.56)*(.7+.5*F),smoothstep(.35,.95,ml)*(V.z*.62+V.y*.3+V.x*.2+V.w*.25)*(.45+.55*smoothstep(.5,-.35,q.y)));
float mk=V.x+V.w*1.4;if(mk>.01){float m=dest(q,95.,1.5,1.)*.5+dest(q+.3,60.,2.1,5.)*.55+dest(q*1.3,150.,1.2,9.)*.35;c+=vec3(.62,.7,.78)*m*mk*(.32+F*.8);
 vec2 k=vec2(q.x*46./(1.2+q.y),(q.y+.4)*34.),ki=floor(k);float fz=fract(T*1.9+h2(ki)*9.),kr=length((fract(k)-.5)*vec2(1.,1.6));c+=vec3(.6,.66,.7)*smoothstep(.07,.0,abs(kr-fz*.42))*(1.-fz)*zem*mk*.16*step(.55,h2(ki+floor(T*1.9+h2(ki)*9.)));}
if(V.y>.01){float s=snih(q,7.,.11,1.)*.9+snih(q+.4,12.,.085,4.)*.75+snih(q-.2,20.,.06,8.)*.55+snih(q,33.,.045,13.)*.4;c+=vec3(.95,.97,1.)*s*V.y*.75;}
if(F>.003){float y=u.y,x=(Q-.5)*po+(no(vec2(y*9.,Q*99.))-.5)*.34+(no(vec2(y*34.,Q*55.))-.5)*.07,d=abs(q.x-x),v=(no(vec2(y*13.,Q*31.))-.5)*.5+x+(y-.12)*.5,d2=abs(q.x-v)+step(y,.12);
 c+=vec3(.72,.82,1.)*(F*.34*ob+F*.12)+vec3(.8,.88,1.)*F*(.0032/(d+.0012)+.0011/(d2+.0014))*smoothstep(.42,.3,y);}
c+=vec3(1.,.3,.07)*(Z.x*exp(-dot(q-vec2(-.26*po,.1),q-vec2(-.26*po,.1))*9.)+Z.y*exp(-dot(q-vec2(.26*po,.1),q-vec2(.26*po,.1))*9.))*.55;
c+=c*sv*1.6+vec3(1.,.8,.55)*sv*.12;
float se=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(se)*vec3(.62,.68,.78)*.72,max(0.,-N));c=mix(c,c*vec3(1.35,1.12,.78)+vec3(.09,.05,.0),max(0.,N));
c*=1.-.42*dot(u-.5,u-.5)*2.;gl_FragColor=vec4(c,1.);}`;
// Částice: 0 jiskra, 1 kouř, 2 světlo, 3 úlomek, 4 prstenec, 5 vločka. Alfa 0 = světlo se jen přičte.
const FC=`precision mediump float;varying vec2 u;varying vec4 d;varying vec2 k;uniform sampler2D A;
void main(){float r=length(u);
if(k.x<.5){float x=abs(u.x),g=exp(-u.y*u.y*7.)*smoothstep(1.,.1,x),j=exp(-u.y*u.y*60.)*smoothstep(1.,.3,x);gl_FragColor=vec4((d.rgb*g*.8+j*vec3(1.,.93,.8))*d.a,0.);}
else if(k.x<1.5){float n=texture2D(A,u*.21+k.y).r*.6+texture2D(A,u*.55+k.y*1.7).r*.4,m=smoothstep(1.,.1,r+(n-.5)*1.5)*step(r,1.)*smoothstep(1.,.75,r)*d.a;gl_FragColor=vec4(d.rgb*(.45+n*.95)*m,m);}
else if(k.x<2.5){float g=max(0.,1.-r);gl_FragColor=vec4(d.rgb*d.a*g*g*g,0.);}
else if(k.x<3.5){gl_FragColor=vec4(d.rgb*(.75-.5*u.y)*d.a,d.a);}
else if(k.x<4.5){float g=exp(-pow((r-.84)*17.,2.))+.25*exp(-pow((r-.72)*7.,2.));gl_FragColor=vec4(d.rgb*d.a*g*step(r,1.),0.);}
else{float m=smoothstep(1.,.2,r)*d.a;gl_FragColor=vec4(d.rgb*m,m);}}`;
// Střepy karty (0), hořící karta (1), rozžhavené praskliny (2). d = světlo, okraj, žár, krytí
const FS_=`precision mediump float;varying vec2 u;varying vec4 d;varying vec2 k;uniform sampler2D A,B;uniform float m,p;uniform vec2 t;
void main(){vec3 c=texture2D(A,u).rgb;
if(m<.5){float s=dot(c,vec3(.3,.59,.11));c=mix(vec3(s),c,t.x)*t.y;c=d.x<0.?vec3(.15,.125,.1)*(s-d.x):c*d.x;float e=smoothstep(.8,1.,d.y);c+=(vec3(1.,.36,.06)*e*1.3+vec3(1.,.8,.5)*e*e*e)*d.z;gl_FragColor=vec4(c*d.w,d.w);}
else if(m<1.5){float n=texture2D(B,u*.45).r*.6+texture2D(B,u*1.4+.3).r*.4,q=n*.55+(1.-u.y)*.8-p,z=smoothstep(.09,.0,q);c=mix(c,vec3(.03,.02,.015),smoothstep(.34,.05,q)*.9)+vec3(1.,.38,.05)*z*1.7+vec3(1.,.9,.5)*z*z*z*z;float a=step(0.,q)*d.w;gl_FragColor=vec4(c*a,a);}
else{float e=smoothstep(.8,1.,d.y);gl_FragColor=vec4((vec3(1.,.36,.06)*e+vec3(1.,.85,.6)*e*e*e*1.2)*d.z,0.);}}`;
function program(g,vs,fs){const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}
 ['a','b','c','e'].forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);const u={};return{p,u:n=>n in u?u[n]:u[n]=g.getUniformLocation(p,n)}}
function textura(g,zdroj,opak){const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,zdroj);const w=opak?g.REPEAT:g.CLAMP_TO_EDGE;for(const[a,b]of[[g.TEXTURE_WRAP_S,w],[g.TEXTURE_WRAP_T,w],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);return t}
/** Šum 256×256, který na okrajích navazuje (kouř, hoření). */
function sum_(){return platno(256,256,c=>{const d=c.createImageData(256,256),v=new Float32Array(65536);let vaha=0;
 for(const[n,a]of[[8,1],[16,.55],[32,.3],[64,.16]]){vaha+=a;const m=[...Array(n*n)].map(R),b=256/n;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=x/b|0,j=y/b|0;let f=x/b-i,h=y/b-j;f=f*f*(3-2*f);h=h*h*(3-2*h);const q=(i,j)=>m[j%n*n+i%n];v[y*256+x]+=a*((q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h)}}
 v.forEach((x,i)=>{const w=Math.max(0,Math.min(1,(x/vaha-.5)*1.9+.5))*255;d.data.set([w,w,w,255],i*4)});c.putImageData(d,0,0)})}

let Z_,C_;// zadní a přední kontext s programy
function priprav(){
 const a=zadni.getContext('webgl',{alpha:false,antialias:false}),b=predni.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true});
 if(!a||!b)return false;
 Z_={g:a,p:program(a,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FZ),tex:{}};
 a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer());a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW);a.enableVertexAttribArray(0);a.vertexAttribPointer(0,2,a.FLOAT,false,0,0);
 C_={g:b,c:program(b,VS,FC),s:program(b,VS,FS_),tex:{},sum:textura(b,sum_(),true)};
 b.bindBuffer(b.ARRAY_BUFFER,b.createBuffer());[2,2,4,2].forEach((n,i)=>{b.enableVertexAttribArray(i);b.vertexAttribPointer(i,n,b.FLOAT,false,40,[0,8,16,32][i])});
 b.enable(b.BLEND);b.blendFunc(b.ONE,b.ONE_MINUS_SRC_ALPHA);
 for(const c of[zadni,predni])c.addEventListener('webglcontextlost',()=>prepni(false));
 return true}
/** Obrázek karty jako textura 5:7, stejný ořez jako background-size:cover. */
function kartaTex(k){return C_.tex[k]??=(obrazek(A[k]).then(i=>{C_.tex[k]=textura(C_.g,platno(480,672,g=>{const m=Math.max(480/i.width,672/i.height);g.drawImage(i,240-i.width*m/2,336-i.height*m/2,i.width*m,i.height*m)}))}).catch(()=>{}),null)}

// ---------- kamera ----------
let zap=false,kvalita=1,tempo=1,tempoDo=0,trauma=0,priblizeni=null,s=1,cas=0,minule=0,mys=[0,0],mysTed=[0,0];
const otresKam=v=>trauma=Math.min(1,Math.max(trauma,v));
/** Najede na bod (x, y) a zase se vrátí. */
const najed=(k,x,y,ms)=>priblizeni={k,x,y,ms,t:0};
/** Zpomalí celou scénu včetně videí a CSS animací. */
function zpomal(v,ms){tempo=v;tempoDo=performance.now()+ms;const a=document.getAnimations().filter(a=>kam.contains(a.effect?.target)),b=[...kam.querySelectorAll('#fx video,#fxs video')],r=b.map(x=>x.playbackRate);
 a.forEach(x=>x.updatePlaybackRate(v));b.forEach(x=>x.playbackRate=Math.max(.1,x.playbackRate*v));setTimeout(()=>{a.forEach(x=>x.updatePlaybackRate(1));b.forEach((x,i)=>x.playbackRate=r[i])},ms)}
const zvuk=(n,za=0,rych=1,hl=1)=>setTimeout(()=>{const a=new Audio(FX['z-'+n]);a.preservesPitch=false;a.playbackRate=rych;a.volume=Math.min(1,au.volume*2.2*hl);a.play().catch(()=>{})},za);
const po=(ms,f)=>setTimeout(()=>zap&&zkus(f),ms);
// Ozdoba nesmí nikdy zastavit hru.
const zkus=f=>{try{return f()}catch(e){console.warn('efekty',e)}};

// ---------- částice ----------
let C=[],vlny=[],rozpady=[],hori=[];
const pridej_=p=>{if(C.length<EFEKTY.castic*kvalita)C.push({vx:0,vy:0,g:0,o:0,rr:0,a:1,u:0,vu:0,od:0,s:R(),...p,zi:p.z})};
const kolik=n=>Math.ceil(n*Math.max(.4,kvalita));
/** Jiskry ze středu; smer a rozptyl v radiánech. */
function jiskry(x,y,n,v,smer=0,rozptyl=Math.PI,o={}){for(let i=kolik(n);i--;){const u=smer+(R()-.5)*2*rozptyl,w=v*(.25+R()*R()*1.1);pridej_({typ:0,x,y,vx:Math.cos(u)*w,vy:Math.sin(u)*w,g:1500,o:1.1,z:mezi(.25,.95),r:mezi(1.6,3.6),dno:mezi(640,735),od:0,...o})}}
function kourit(x,y,n,r,v,barva=[.34,.31,.28],o={}){for(let i=kolik(n);i--;){const u=R()*6.28,w=v*R();pridej_({typ:1,x:x+(R()-.5)*r,y:y+(R()-.5)*r*.5,vx:Math.cos(u)*w,vy:Math.sin(u)*w*.45-40,g:-30,o:1.7,z:mezi(.8,2),r:r*mezi(.35,.6),rr:r*mezi(.7,1.5),a:mezi(.3,.62),b:barva,vu:mezi(-.5,.5),...o})}}
function uhliky(x,y,n,sirka,o={}){for(let i=kolik(n);i--;)pridej_({typ:0,x:x+(R()-.5)*sirka,y:y+(R()-.5)*sirka*.6,vx:mezi(-70,70),vy:mezi(-260,-40),g:-60,o:.6,z:mezi(.8,2.6),r:mezi(1.2,2.6),blik:1,...o})}
function ulomky(x,y,n,v,barvy=[[.2,.18,.16],[.34,.3,.25],[.12,.11,.1]],o={}){for(let i=kolik(n);i--;){const u=R()*6.28,w=v*(.3+R());pridej_({typ:3,x,y,vx:Math.cos(u)*w,vy:Math.sin(u)*w-v*.35,g:1900,o:.4,z:mezi(.7,1.6),r:mezi(2,7),b:barvy[R()*barvy.length|0],u:R()*6,vu:mezi(-16,16),dno:mezi(655,725),...o})}}
const svetlo=(x,y,r,z,b=[1,.62,.25],a=1,od=0)=>pridej_({typ:2,x,y,r,z,b,a,od});
const prsten=(x,y,r,z,b=[1,.8,.5],a=.8)=>pridej_({typ:4,x,y,r:20,rr:r,z,b,a,plochy:.55});
/** Tlaková vlna v pozadí. */
const vlna=(x,y,v)=>{vlny.push({x,y,v,t:0});if(vlny.length>4)vlny.shift()};

// ---------- střepy ----------
/** Rozláme obdélník na konvexní kusy, u místa zásahu drobnější. */
function rozlam(q,bx,by,n){let P=[[[q.x,q.y],[q.x+q.w,q.y],[q.x+q.w,q.y+q.h],[q.x,q.y+q.h]]];
 const st=p=>p.reduce((a,v)=>[a[0]+v[0]/p.length,a[1]+v[1]/p.length],[0,0]),pl=p=>Math.abs(p.reduce((a,v,i)=>{const w=p[(i+1)%p.length];return a+v[0]*w[1]-w[0]*v[1]},0))/2;
 for(let po=0;P.length<n&&po<n*4;po++){let j=0,max=0;P.forEach((p,i)=>{const c=st(p),v=pl(p)/(.25+Math.hypot(c[0]-bx,c[1]-by)/q.h)*(.5+R());if(v>max){max=v;j=i}});
  const p=P[j],c=st(p),u=Math.atan2(c[1]-by,c[0]-bx)+(R()<.55?0:Math.PI/2)+(R()-.5)*.9,nx=-Math.sin(u),ny=Math.cos(u),A=[],B=[];
  p.forEach((v,i)=>{const w=p[(i+1)%p.length],d=(v[0]-c[0])*nx+(v[1]-c[1])*ny,e=(w[0]-c[0])*nx+(w[1]-c[1])*ny;(d>=0?A:B).push(v);if((d>=0)!=(e>=0)){const t=d/(d-e),m=[v[0]+(w[0]-v[0])*t,v[1]+(w[1]-v[1])*t];A.push(m);B.push(m)}});
  if(A.length>2&&B.length>2)P.splice(j,1,A,B)}
 return P.map(p=>{const c=st(p);return{x:c[0],y:c[1],z:0,rx:0,ry:0,rz:0,x0:c[0],y0:c[1],v:p.map(v=>[v[0]-c[0],v[1]-c[1]]),d:Math.hypot(c[0]-bx,c[1]-by)/q.h}})}
/** Praskající karta: nejdřív svítí trhliny, roztrhni() ji pustí do vzduchu. ton = [sytost, jas] jako u poškozené karty. */
function praska(k,q,bx,by,n,ton){kartaTex(k);const o={k,q,bx,by,s:rozlam(q,bx,by,Math.ceil(n*Math.max(.5,kvalita))),t:0,leti:false,ton};rozpady.push(o);return o}
function roztrhni(o,sila){o.leti=true;o.t=0;for(const p of o.s){const dx=p.x-o.bx,dy=p.y-o.by,l=Math.hypot(dx,dy)+20,v=sila*(.35+R()*.8)/(.45+p.d*1.3);p.vx=dx/l*v+mezi(-90,90);p.vy=dy/l*v-sila*.38*R();p.vz=mezi(-.25,1)*sila*.75;p.wx=mezi(-9,9);p.wy=mezi(-9,9);p.wz=mezi(-5,5)}}

function posun(dt){
 for(let i=C.length;i--;){const p=C[i];if(p.od>0){p.od-=dt;continue}
  if((p.z-=dt)<=0){C[i]=C[C.length-1];C.pop();continue}
  if(p.cil){const k=1-p.z/p.zi;p.vx+=((p.cil[0]-p.x)*9*k-p.vx*3*k)*dt*3;p.vy+=((p.cil[1]-p.y)*9*k-p.vy*3*k)*dt*3}
  p.vy+=p.g*dt;const o=Math.exp(-p.o*dt);p.vx*=o;p.vy*=o;p.x+=p.vx*dt;p.y+=p.vy*dt;p.u+=p.vu*dt;
  if(p.dno&&p.y>p.dno&&p.vy>0){p.y=p.dno;p.vy*=-.36;p.vx*=.6;p.vu*=.5}}
 vlny.forEach(v=>v.t+=dt);vlny=vlny.filter(v=>v.t<1.6);
 for(const o of rozpady){o.t+=dt;if(!o.leti)continue;for(const p of o.s){p.vy+=1750*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rx+=p.wx*dt;p.ry+=p.wy*dt;p.rz+=p.wz*dt;
  const dno=690-Math.min(0,p.z)*-.1;if(p.y>dno&&p.vy>0){if(p.vy>420&&R()<.5)jiskry(p.x,p.y,2,320,-1.57,1);p.y=dno;p.vy*=-.3;p.vx*=.55;p.vz*=.4;p.wx*=.35;p.wy*=.35;p.wz*=.4}}}
 rozpady=rozpady.filter(o=>o.leti?o.t<2.5:o.t<8);
 hori.forEach(o=>o.t+=dt);hori=hori.filter(o=>o.t<o.ms/1000)}

// ---------- kreslení ----------
const BC=new Float32Array(10*6*(EFEKTY.castic+20)),BS=new Float32Array(10*3*8*2*120);
const ROHY=[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1];
function kresliCastice(g,svetla){let n=0;
 for(const p of C){if(p.od>0||(p.typ%2==0)!=svetla)continue;const k=p.z/p.zi;let ax,ay,bx,by,r=p.r,gr=1,ze=1,mo=1,a=p.a;// osy čtverce
  if(p.typ==0){const v=Math.hypot(p.vx,p.vy)||1,l=p.dl||r*2.2+v*.02;ax=p.vx/v*l;ay=p.vy/v*l;bx=-p.vy/v*r*2.1;by=p.vx/v*r*2.1;ze=.3+.55*k;mo=.05+.45*k*k;a*=Math.min(1,k*2.2)*(p.blik?.55+.45*Math.sin(cas*22+p.s*40):1);if(p.b)[gr,ze,mo]=p.b}
  else{r+=p.rr*(p.typ==4?1-k*k:1-k);const c=Math.cos(p.u),q=Math.sin(p.u);ax=c*r;ay=q*r;bx=-q*r;by=c*r;if(p.typ==3){bx*=.45;by*=.45}if(p.plochy){by*=p.plochy;ay*=p.plochy}[gr,ze,mo]=p.b;a*=p.typ==1||p.typ==5?Math.min(1,(1-k)*7)*Math.min(1,k*1.6):p.typ==3?Math.min(1,k*4):k*k}
  for(let i=0;i<12;i+=2){const u=ROHY[i],w=ROHY[i+1];BC[n++]=p.x+ax*u+bx*w;BC[n++]=p.y+ay*u+by*w;BC[n++]=u;BC[n++]=w;BC[n++]=gr;BC[n++]=ze;BC[n++]=mo;BC[n++]=a;BC[n++]=p.typ;BC[n++]=p.s*5}}
 if(n){g.bufferData(g.ARRAY_BUFFER,BC.subarray(0,n),g.DYNAMIC_DRAW);g.drawArrays(g.TRIANGLES,0,n/10)}}
function kresliRozpad(g,o){const t=C_.tex[o.k];if(!t)return;let n=0;const kryti=o.leti?Math.min(1,(2.5-o.t)*1.6):1,zar=o.leti?Math.max(0,1.25-o.t*.75):1;
 if(o.leti)o.s.sort((a,b)=>a.z-b.z);
 const dej=(x,y,u,v,sv,e,h)=>{BS[n++]=x;BS[n++]=y;BS[n++]=u;BS[n++]=v;BS[n++]=sv;BS[n++]=e;BS[n++]=h;BS[n++]=kryti;BS[n++]=0;BS[n++]=0};
 for(const p of o.s){const a=Math.cos(p.rx),b=Math.sin(p.rx),c=Math.cos(p.ry),d=Math.sin(p.ry),e=Math.cos(p.rz),f=Math.sin(p.rz),m0=e*c,m1=e*d*b-f*a,m3=f*c,m4=f*d*b+e*a,m6=-d,m7=c*b,nx=e*d*a+f*b,ny=f*d*a-e*b,nz=c*a;
  const pr=(x,y,o)=>{const X=p.x+m0*x+m1*y+o,Y=p.y+m3*x+m4*y+o*1.3,q=1500/(1500-Math.min(1050,p.z+m6*x+m7*y));return[860+(X-860)*q,360+(Y-360)*q]};
  const sv=nz>0?Math.max(.14,.28-nx*.35-ny*.6+nz*.72):-.55,h=o.leti?zar*(.5+.5*Math.sin(p.x0*3+o.t*20)*.3+.3):Math.max(0,Math.min(1,o.t*2.1-p.d*1.5))*(.75+.25*Math.sin(cas*31+p.x0)),u=v=>[(p.x0+v[0]-o.q.x)/o.q.w,(p.y0+v[1]-o.q.y)/o.q.h];
  for(const tl of o.leti?[4,0]:[0]){const S=pr(0,0,tl),V=p.v.map(v=>pr(v[0],v[1],tl)),us=u([0,0]),l=tl?-.2:sv;p.v.forEach((v,i)=>{if(n>BS.length-30)return;const j=(i+1)%V.length,u1=u(v),u2=u(p.v[j]);dej(...S,...us,l,0,h);dej(...V[i],...u1,l,1,h);dej(...V[j],...u2,l,1,h)})}}
 g.bindTexture(g.TEXTURE_2D,t);g.uniform1f(C_.s.u('m'),o.leti?0:2);g.uniform2f(C_.s.u('t'),o.ton[0],o.ton[1]);g.bufferData(g.ARRAY_BUFFER,BS.subarray(0,n),g.DYNAMIC_DRAW);g.drawArrays(g.TRIANGLES,0,n/10)}
function kresliHori(g,o){const t=C_.tex[o.k];if(!t)return;const k=o.t*1000/o.ms,y=o.y-70*Math.sin(Math.min(1,k*1.4)*1.57),w=o.w*(1+k*.25)/2,h=w*1.4,c=Math.cos(o.u*k),q=Math.sin(o.u*k);let n=0;
 for(let i=0;i<12;i+=2){const a=ROHY[i],b=ROHY[i+1];[o.x+a*w*c-b*h*q,y+a*w*q+b*h*c,a/2+.5,b/2+.5,1,0,0,1,0,0].forEach(v=>BS[n++]=v)}
 g.bindTexture(g.TEXTURE_2D,t);g.uniform1f(C_.s.u('m'),1);g.uniform1f(C_.s.u('p'),k*1.42);g.bufferData(g.ARRAY_BUFFER,BS.subarray(0,n),g.DYNAMIC_DRAW);g.drawArrays(g.TRIANGLES,0,6);
 if(k<.85&&R()<.9)uhliky(o.x,y+h*(1-k*1.9),2,o.w,{cil:o.cil,z:mezi(.55,.95),g:0})}

let cisto=false;
function kresliPredni(){const g=C_.g,neco=C.length||rozpady.length||hori.length;if(!neco&&cisto)return;cisto=!neco;
 g.viewport(0,0,predni.width,predni.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);if(!neco)return;
 const S=[2*s/(innerWidth*PRESAH),2*s/(innerHeight*PRESAH)],sum=()=>{g.useProgram(C_.c.p);g.uniform2f(C_.c.u('S'),...S);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,C_.sum)};
 sum();kresliCastice(g,false);
 if(rozpady.length||hori.length){g.useProgram(C_.s.p);g.uniform2f(C_.s.u('S'),...S);g.uniform1i(C_.s.u('A'),0);g.uniform1i(C_.s.u('B'),1);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,C_.sum);g.activeTexture(g.TEXTURE0);rozpady.forEach(o=>kresliRozpad(g,o));hori.forEach(o=>kresliHori(g,o));sum()}
 kresliCastice(g,true)}

// ---------- počasí a bojiště ----------
let poz=[null,null],prolnuti=1,pocasi=[0,0,0,0],pocasiCil=[1,0,0,0],blesk=0,bleskX=.5,dalsiBlesk=6,nalada=0,naladaCil=0,zar=[0,0];
async function noveBojiste(){const i=(bgn-1)%4,k='P'+i,im=await obrazek(A[k]).catch(()=>{});if(!im||!Z_)return;
 if(poz[0])Z_.g.deleteTexture(poz[0].t);poz=[poz[1]||{t:textura(Z_.g,im),r:im.width/im.height},{t:textura(Z_.g,im),r:im.width/im.height}];prolnuti=0;pocasiCil=['dest','snih','mlha','bourka'].map(n=>+(n==EFEKTY.pocasi[i]))}
function kresliZadni(dt){const g=Z_.g,p=Z_.p;if(!poz[1])return;prolnuti=Math.min(1,prolnuti+dt/1.2);pocasi=pocasi.map((v,i)=>v+(pocasiCil[i]-v)*Math.min(1,dt*1.5));nalada+=(naladaCil-nalada)*Math.min(1,dt*1.4);
 if(pocasi[3]>.6&&(dalsiBlesk-=dt)<0){dalsiBlesk=mezi(7,17);blesk=1;bleskX=R();zvuk('vybuch',mezi(500,1500),.42,.28)}
 blesk*=Math.exp(-dt*4.5);const bl=blesk*(.55+.45*Math.sin(cas*70));
 P.forEach((q,i)=>{const st=byl?.[i]?.m&&q.m?q.m.st:0,c=st>=9?.75+.35*Math.sin(cas*(st>=10?9:6)):st>=7?.3:0;zar[i]+=(c-zar[i])*Math.min(1,dt*5)});
 g.viewport(0,0,zadni.width,zadni.height);g.useProgram(p.p);const po=zadni.width/zadni.height,kryj=r=>r>po?[po/r,1]:[1,r/po];
 poz.forEach((q,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,q.t);g.uniform1i(p.u('AB'[i]),i);g.uniform2f(p.u(i?'rb':'ra'),...kryj(q.r))});
 g.uniform2f(p.u('O'),zadni.width,zadni.height);g.uniform1f(p.u('T'),cas%900);g.uniform1f(p.u('X'),prolnuti);g.uniform1f(p.u('F'),bl);g.uniform1f(p.u('Q'),bleskX);g.uniform1f(p.u('N'),nalada);g.uniform4f(p.u('V'),...pocasi);g.uniform2f(p.u('Z'),...zar);g.uniform2f(p.u('P'),...mysTed);
 const L=new Float32Array(16),j=innerHeight*PRESAH;vlny.forEach((v,i)=>L.set([(v.x-860)*s/j,(v.y-360)*s/j,v.t,v.v],i*4));g.uniform4fv(p.u('L[0]'),L);g.drawArrays(g.TRIANGLES,0,3)}

/** Co se děje pořád: unikající pára a uhlíky z přetlakovaných mechů, pár vloček a popílku před stolem. */
function trvale(dt){if(byl)P.forEach((q,i)=>{const m=byl[i].m&&q.m;if(!m||m.st<7)return;const o=i?885:0,n=(m.st-6)*7*dt;
  if(R()<n){const l=R()<.5?-1:1;pridej_({typ:1,x:o+417+l*195,y:mezi(90,490),vx:l*mezi(120,300),vy:mezi(-90,10),g:-60,o:1.6,z:mezi(.6,1.3),r:14,rr:mezi(50,110),a:.42,b:[.78,.76,.72],vu:mezi(-1,1)})}
  if(m.st>=9&&R()<dt*26)uhliky(o+mezi(230,600),mezi(480,580),1,30)});
 if(pocasi[1]>.5&&R()<dt*4)pridej_({typ:5,x:mezi(-100,1500),y:-60,vx:mezi(60,150),vy:mezi(110,190),z:7,r:mezi(4,9),a:.5,b:[.96,.97,1]});
 if(pocasi[2]>.5&&R()<dt*5)pridej_({typ:0,x:mezi(0,1720),y:760,vx:mezi(-20,50),vy:mezi(-90,-40),o:0,z:mezi(5,9),r:mezi(1,2),blik:1,a:.8})}

let prum=16,pomalu=0,raf=0;
function smycka(ted){raf=requestAnimationFrame(smycka);const ms=Math.min(100,ted-minule);minule=ted;if(ms<=0)return;
 // Když počítač nestíhá, ubere se rozlišení a částice. Zpátky nahoru se už nejde.
 prum+=(ms-prum)*.04;pomalu=prum>25?pomalu+1:0;if(pomalu>100&&kvalita>.4){kvalita*=.62;pomalu=0;prum=16;velikost()}
 if(tempo!=1&&ted>tempoDo)tempo=1;const dt=Math.min(.05,ms/1000)*tempo;cas+=dt;
 mysTed=mysTed.map((v,i)=>v+(mys[i]-v)*Math.min(1,dt*3));
 trauma=Math.max(0,trauma-dt*1.7);const t2=trauma*trauma,j=EFEKTY.trhani*t2,sx=j*Math.sin(cas*61)+j*.5*Math.sin(cas*97),sy=j*Math.cos(cas*73);let k=1,x=0,y=0;
 if(priblizeni){const q=priblizeni;q.t+=ms;const f=q.t/q.ms;if(f>=1)priblizeni=null;else{const e=f<.18?f/.18:1-(f-.18)/.82;k=1+(q.k-1)*e*e*(3-2*e);x=(innerWidth/2+(q.x-860)*s)*(1-k);y=(innerHeight/2+(q.y-360)*s)*(1-k)}}
 kam.style.transform=t2||k!=1?`translate(${(x+sx).toFixed(2)}px,${(y+sy).toFixed(2)}px) rotate(${(t2*.35*Math.sin(cas*47)).toFixed(3)}deg) scale(${k.toFixed(4)})`:'translate(0,0)';
 posun(dt);trvale(dt);kresliZadni(dt);kresliPredni()}
function velikost(){s=Math.min(innerWidth/W,innerHeight/H);for(const c of[zadni,predni]){const w=Math.min(1860,innerWidth*PRESAH*devicePixelRatio)*Math.max(.5,kvalita);c.width=Math.round(w);c.height=Math.round(w*innerHeight/innerWidth)}cisto=false;for(const d of[video,napisy])d.style.transform=`translate(-50%,-50%) scale(${s})`}

// ---------- co je na stole ----------
let byl=null,vstupy=[];
const snimek=()=>Object.assign(P.map(p=>({m:p.m&&{k:p.m.k,parts:p.m.parts.map(x=>x.c||x.k),heroes:[...p.m.heroes]},ruka:[...p.hand],uhli:!!p.coal,body:p.pts})),{t,phase,turn});
/** Místo karty na stole: n = -1 mech, jinak pořadí ve slotech (hrdinové, pak díly). Stejný výpočet jako v side(). */
const misto=(i,n,m)=>{const o=i?885:0;if(n<0)return{x:o+235,y:30,w:364,h:510};const r=Math.max(2,Math.ceil((m.heroes.length+m.parts.length)/2)),h=Math.min(240,(500-(r-1)*14)/r),w=h*5/7;return{x:o+(n%2?623:40)+(172-w)/2,y:40+(n>>1)*(h+14),w,h}};
const stred=q=>[q.x+q.w/2,q.y+q.h/2],prvek=q=>[...g0.children].find(e=>Math.abs(e.offsetLeft-q.x)<2&&Math.abs(e.offsetTop-q.y)<2);
const balik=i=>[i?1305:395,655],naStul=r=>[860+(r.left+r.width/2-innerWidth/2)/s,360+(r.top+r.height/2-innerHeight/2)/s];
/** Příchod karty. Stůl se při každém kliku kreslí znovu, proto si vstup pamatuju a po překreslení naváže. */
function vstup(i,n,kl,ms,za=0){vstupy.push({i,n,kl,ms:ms+za,za,od:performance.now()});navaz()}
function navaz(){const ted=performance.now();vstupy=vstupy.filter(v=>ted-v.od<v.ms&&P[v.i].m);for(const v of vstupy){const e=prvek(misto(v.i,v.n,P[v.i].m));if(!e||e._v==v)continue;e._v=v;e.style.zIndex=4;const a=e.animate(v.kl,{duration:v.ms-v.za,delay:v.za,fill:'backwards'});a.currentTime=ted-v.od;a.onfinish=()=>e.style.zIndex=''}}
/** Nápis z písmen dopadajících jako parní lis. */
function napis(text,x,y,vel,o={}){const d=document.createElement('div');d.style.cssText=`position:absolute;left:${x}px;top:${y}px;translate:-50% -50%;white-space:nowrap;font:800 ${vel}px/1 Alegreya,Georgia,serif;letter-spacing:.02em;color:${o.barva||'#f4ecd8'};text-shadow:0 2px 0 #6b4a22,0 5px 0 #2a1c0e,0 0 34px #000,0 0 90px #000c`;
 for(const z of text){const b=document.createElement('span');b.textContent=z==' '?'\u00a0':z;b.style.display='inline-block';d.append(b)}napisy.append(d);return d}

// ---------- jednotlivé efekty ----------
function nastup(i,za=0){const m=P[i].m,q=misto(i,-1),[x]=stred(q),dole=q.y+q.h,pad=430,D=za+pad;kartaTex(m.k);
 vstup(i,-1,[{transform:'translateY(-980px) scale(1.5) rotate(-4deg)',easing:'cubic-bezier(.6,0,1,.75)'},{transform:'translateY(0) scale(1) rotate(0)',offset:.72,easing:'ease-out'},{transform:'translateY(9px) scale(1.03,.965)',offset:.8},{transform:'translateY(-3px) scale(.995,1.008)',offset:.9},{transform:'none'}],pad/.72,za);
 // stín na zemi, než dopadne
 for(let j=0;j<5;j++)pridej_({typ:1,x:x+mezi(-60,60),y:dole+2,r:70,rr:190,z:.5,a:.45,b:[.02,.02,.02],od:za/1000,plochy:.22});
 zvuk('para',za,.6,.4);
 po(D,()=>{zvuk('uder',0,.5,1);zvuk('vybuch',0,.8,.5);otresKam(.95);vlna(x,dole-40,1.5);svetlo(x,dole-20,430,.35,[1,.75,.45],.9);prsten(x,dole-30,560,.6,[1,.82,.55],.55);
  for(const l of[-1,1])for(let j=kolik(16);j--;)pridej_({typ:1,x:x+l*mezi(40,190),y:dole+mezi(-26,18),vx:l*mezi(150,760),vy:mezi(-130,10),g:-20,o:2.3,z:mezi(.8,1.9),r:mezi(26,54),rr:mezi(70,170),a:mezi(.35,.6),b:[.47,.41,.33],vu:mezi(-1,1)});
  jiskry(x,dole-20,60,900,-1.57,1.35);ulomky(x,dole-20,26,560,[[.25,.2,.15],[.36,.3,.22],[.15,.13,.11]]);
  [...g0.children].forEach(e=>{if(e._v||e.offsetTop>575||e.offsetTop<29)return;e.animate([{translate:'0 0'},{translate:`0 ${-mezi(8,18)}px`,easing:'ease-in'},{translate:'0 0'}],{duration:mezi(200,320),easing:'ease-out'})});
  const n=napis(M[m.k][0].toUpperCase(),x,dole-96,Math.min(104,560/M[m.k][0].length*1.5));n.animate([{clipPath:'inset(-30% 100% -30% -5%)',letterSpacing:'.3em'},{clipPath:'inset(-30% -5% -30% -5%)',letterSpacing:'.05em',offset:.18,easing:'linear'},{clipPath:'inset(-30% -5% -30% -5%)',letterSpacing:'.09em',opacity:1,offset:.8},{opacity:0,letterSpacing:'.1em'}],{duration:1500,easing:'cubic-bezier(.1,.8,.2,1)'}).onfinish=()=>n.remove()});
 po(D+140,()=>{for(const l of[-1,1])kourit(x+l*170,dole-120,5,60,240,[.8,.78,.74]);zvuk('para',0,1.1,.5)})}

const RETEZ=`url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='16' height='40'><g fill='none' stroke-width='4'><rect x='3.5' y='2' width='9' height='23' rx='4.5' stroke='#201b16'/><rect x='3' y='1.5' width='9' height='23' rx='4.5' stroke='#8d8272' stroke-width='2.6'/><path d='M8 21v21' stroke='#201b16' stroke-width='5'/><path d='M7.4 21v21' stroke='#a59a86' stroke-width='2.4'/></g></svg>")}")`;
/** Díl se spustí na řetězech a přivaří. */
function montaz(i,n){const m=P[i].m,q=misto(i,n,m),[x,y]=stred(q),pad=380;kartaTex(m.parts[n-m.heroes.length].k);
 const kl=[{transform:`translateY(${-q.y-q.h-60}px) rotate(3deg)`,easing:'cubic-bezier(.3,.1,.5,1)'},{transform:'translateY(7px) rotate(-2.4deg)',offset:.55},{transform:'translateY(-4px) rotate(1.3deg)',offset:.75},{transform:'none'}];vstup(i,n,kl,pad/.55);
 for(const l of[.17,.83]){const r=document.createElement('div');r.style.cssText=`position:absolute;left:${q.x+q.w*l-8}px;top:${q.y-900}px;width:16px;height:904px;background:${RETEZ} center bottom/16px 40px repeat-y`;napisy.append(r);
  r.animate([{translate:`0 ${-q.y-q.h-60}px`,easing:'cubic-bezier(.3,.1,.5,1)'},{translate:'0 7px',offset:.32},{translate:'0 0',offset:.42},{translate:'0 0',offset:.68,easing:'ease-in'},{translate:'0 -940px'}],{duration:pad/.32,fill:'both'}).onfinish=()=>r.remove()}
 po(pad,()=>{zvuk('uder',0,1.25,.65);otresKam(.42);vlna(x,y,.4);jiskry(x,q.y+8,16,420,1.57,1.5)});
 // svar jede po obvodu ze dvou stran
 po(pad+170,()=>{zvuk('jiskry',0,1.35,.55);const o=2*(q.w+q.h),bod=d=>{d=(d%o+o)%o;return d<q.w?[q.x+d,q.y]:d<q.w+q.h?[q.x+q.w,q.y+d-q.w]:d<2*q.w+q.h?[q.x+2*q.w+q.h-d,q.y+q.h]:[q.x,q.y+o-d]};
  const N=26;for(let j=0;j<N;j++)po(j*22,()=>{for(const l of[1,-1]){const[a,b]=bod(q.w/2+l*j/N*o/2);svetlo(a,b,54,.12,[.75,.88,1],.9);svetlo(a,b,17,1.5,[1,.45,.12],.95);jiskry(a,b,4,430,Math.atan2(b-y,a-x),1.1,{z:mezi(.2,.55)})}});
  po(N*22,()=>prsten(x,y,q.h*.8,.4,[1,.6,.25],.5))})}
function hrdina(i,n){const q=misto(i,n,P[i].m),[x,y]=stred(q),[bx,by]=i==ja()?[860,650]:balik(i);kartaTex(P[i].m.heroes[n]);
 vstup(i,n,[{transform:`translate(${bx-x}px,${by-y}px) perspective(1100px) rotateY(-170deg) scale(.55)`,easing:'cubic-bezier(.2,.7,.3,1)'},{transform:'translate(0,-34px) perspective(1100px) rotateY(18deg) scale(1.16)',offset:.68,easing:'ease-in'},{transform:'perspective(1100px) rotateY(0deg) scale(1)'}],520);
 po(505,()=>{zvuk('uder',0,.85,.5);otresKam(.3);prsten(x,y+q.h*.35,q.w*1.5,.5,[1,.86,.6],.6);svetlo(x,y,q.h,.4,[1,.8,.5],.45);kourit(x,q.y+q.h,8,50,260,[.5,.45,.38])})}
/** Karta v ruce shoří a uhlíky doletí do kotle. */
function spal(i,k,[x,y],uhli){kartaTex(k);const cil=[(i?885:0)+417,330],q=misto(i,-1);hori.push({k,x,y,w:102,t:0,ms:820,u:mezi(-.3,.3),cil});zvuk('para',0,1.6,.35);
 if(uhli)uhliky(x,y,34,110,{cil,z:mezi(.6,1),g:0,r:mezi(2,4)});
 po(760,()=>{const v=uhli?1:.45;zvuk('para',0,uhli?.75:1.1,.6);svetlo(...cil,480*v+120,.55,[1,.5,.14],.9*v+.15);uhliky(cil[0],480,18*v+6,300);for(const l of[-1,1])kourit(cil[0]+l*150,q.y+30,3+4*v,50,180,[.75,.73,.7],{vy:mezi(-260,-120)});otresKam(.22+.2*v);
  prvek(q)?.animate([{filter:'brightness(1)'},{filter:`brightness(${1+.32*v})`,offset:.2},{filter:'brightness(1)'}],{duration:520})})}
/** Sundaný díl nebo hrdina odletí pryč. */
function odlet(k,q,cil,ms=520){const d=document.createElement('div');d.style.cssText=`position:absolute;left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px;border:2px solid #b89b5e;border-radius:10px;box-sizing:border-box;background:${url(k)} center/cover`;napisy.append(d);const[x,y]=stred(q);
 d.animate([{transform:'none'},{transform:`translate(${cil[0]-x}px,${cil[1]-y}px) rotate(${mezi(-14,14)}deg) scale(.4)`,opacity:.9,offset:.9},{transform:`translate(${cil[0]-x}px,${cil[1]-y}px) scale(.35)`,opacity:0}],{duration:ms,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'}).onfinish=()=>d.remove()}
function tahNapis(){const x=me==null?`HRÁČ ${t+1}`:divak?'HRAJE '+cist(turnaj.sedi[t]).toUpperCase():moje()?'TVŮJ TAH':'';if(!x)return;const l=t?1:-1,d=napis(x,860,300,92);zvuk('para',0,1.9,.3);
 d.animate([{opacity:0,transform:`translateX(${l*420}px) skewX(${-l*14}deg)`},{opacity:1,transform:'none',offset:.25,easing:'linear'},{opacity:1,transform:`translateX(${-l*14}px)`,offset:.72,easing:'ease-in'},{opacity:0,transform:`translateX(${-l*380}px) skewX(${l*14}deg)`}],{duration:1050,easing:'cubic-bezier(.1,.8,.2,1)'}).onfinish=()=>d.remove()}
function konec(za){const w=vitez(),prohra=me!=null&&!divak&&w==1-me,x=w==2?'REMÍZA':me==null?`VYHRÁL HRÁČ ${w+1}`:divak?'VÍTĚZÍ '+cist(turnaj.sedi[w]).toUpperCase():prohra?'PROHRA':'VÝHRA',vel=Math.min(290,1500/x.length*1.35);
 po(za,()=>{naladaCil=prohra?-1:w==2?0:1;const d=napis(x,860,300,vel,{barva:prohra?'#b9b4aa':'#ffe9b8'}),Z=[...d.children],kr=prohra?170:115;
  Z.forEach((b,j)=>{b.animate([{opacity:0,transform:'scale(4.2) translateY(-60px)'},{opacity:1,transform:'scale(1)',offset:.8,easing:'ease-out'},{transform:'scale(1.05,.9)',offset:.9},{transform:'none'}],{duration:240,delay:j*kr,fill:'both',easing:'cubic-bezier(.7,0,1,.6)'});
   if(x[j]!=' ')po(j*kr+195,()=>{const[a,y]=naStul(b.getBoundingClientRect());zvuk('uder',0,prohra?.6:.9+j*.04,.55);otresKam(prohra?.35:.55);if(!prohra){jiskry(a,y+vel*.35,18,800);svetlo(a,y,vel,.25,[1,.75,.4],.6)}kourit(a,y+vel*.4,3,60,200)})});
  const T=Z.length*kr+300;
  if(prohra)po(T+900,()=>Z.forEach(b=>b.animate([{transform:'none',opacity:1},{transform:`translate(${mezi(-60,60)}px,640px) rotate(${mezi(-120,120)}deg)`,opacity:.9}],{duration:mezi(700,1200),delay:R()*260,easing:'cubic-bezier(.5,0,1,.6)',fill:'forwards'})));
  else{po(T,()=>{vlna(860,420,1.6);otresKam(.9);zvuk('vybuch',0,.7,.7);svetlo(860,300,1100,.6,[1,.7,.35],.8);prsten(860,320,1100,.9,[1,.85,.6],.6)});if(w!=2)for(let j=0;j<44;j++)po(T+j*45,()=>{jiskry(70,720,7,1750,-1.15,.22,{z:mezi(.9,1.7),dno:0});jiskry(1650,720,7,1750,-1.99,.22,{z:mezi(.9,1.7),dno:0})})}
  d.animate([{opacity:1},{opacity:1,offset:.86},{opacity:0}],{duration:T+2900,fill:'forwards'}).onfinish=()=>d.remove()})}

// ---------- útoky ----------
/** Karta, na kterou se střílí, se otřese v prostoru. */
function odraz(x,y,smer,v){const e=[...g0.children].find(e=>{const c=e.firstElementChild;return c?.dataset?.k&&c.dataset.k!='R1'&&x>=e.offsetLeft&&x<=e.offsetLeft+e.offsetWidth&&y>=e.offsetTop&&y<=e.offsetTop+e.offsetHeight&&e.offsetTop<575});
 e?.animate([{transform:'none'},{transform:`perspective(1000px) translateX(${smer*22*v}px) rotateY(${smer*20*v}deg) rotateZ(${smer*2.5*v}deg)`,offset:.14,easing:'cubic-bezier(.2,.6,.3,1)'},{transform:`perspective(1000px) translateX(${-smer*6*v}px) rotateY(${-smer*7*v}deg)`,offset:.5},{transform:'none'}],{duration:620,easing:'ease-out'})}
function zasah(e,smrt,dily){if(!e.s)return;const[ax,ay,x,y,d,k]=e.s,typ=EFEKTY.utok[k]||'naraz',sm=Math.sign(x-ax)||1,v=EFEKTY.sila[typ],uhel=Math.atan2(y-ay,x-ax),D=typ=='kulomet'?[...Array(EFEKTY.davka[k])].map((_,i)=>i*48+120):EFEKTY.dopad[typ],posl=D.at(-1);
 D.forEach((ms,j)=>po(ms,()=>{const X=x+mezi(-24,24)*(D.length>1),Y=y+mezi(-34,34)*(D.length>1),pos=j==D.length-1;
  if(!d){jiskry(X,Y,D.length>4?4:44,900,uhel+Math.PI,.7);if(pos){zvuk('uder',0,1.7,.6);prsten(x,y,260,.35,[.85,.92,1],.8)}return}
  if(typ=='kulomet'){jiskry(X,Y,5,760,uhel+Math.PI,1.2);ulomky(X,Y,1,320);pridej_({typ:3,x:ax,y:ay-20,vx:-sm*mezi(80,320),vy:mezi(-620,-380),g:1900,o:.2,z:1.5,r:7,b:[.78,.56,.22],u:R()*6,vu:mezi(-24,24),dno:mezi(670,720)});otresKam(.3);if(j%5==0)odraz(x,y,sm,.35)}
  else if(typ=='delo'){jiskry(X,Y,34,1050,uhel+Math.PI,1.5);ulomky(X,Y,6,520);kourit(X,Y,5,90,240,[.2,.18,.17]);vlna(x,y,.45);otresKam(.5);odraz(x,y,sm,.6)}
  else{jiskry(x,y,130*v,1250,typ=='buchar'?-1.57:uhel,typ=='buchar'?1.5:1.9);ulomky(x,y,26*v,640);kourit(x,y+60,10*v,130,320);vlna(x,y,1.1*v);svetlo(x,y,420*v,.28,[1,.78,.5],.8);otresKam(v);odraz(x,y,sm,v)}
  if(typ=='kosa'||typ=='cepel'){// řez přes celou obrazovku
   const u=(typ=='kosa'?38*sm:84)*Math.PI/180;pridej_({typ:0,x,y,vx:Math.cos(u),vy:Math.sin(u),z:.34,r:4,b:[1,.95,.85],a:2.2,dl:1300});for(let q=-7;q<=7;q++)jiskry(x+Math.cos(u)*q*38,y+Math.sin(u)*q*38,6,700,u+(q<0?Math.PI:0),.6)}
  if(pos&&typ!='kulomet'&&(v>=.7||smrt.length)){zpomal(smrt.length?.12:.25,smrt.length?420:130);najed(smrt.length?1.16:1.05,x,y,smrt.length?1150:420)}
  else if(pos&&smrt.length){zpomal(.15,380);najed(1.16,x,y,1100)}}));
 if(typ=='pila'||typ=='retez'){const dl=typ=='retez'?850:750;for(let j=0;j<dl/22;j++)po(220+j*22,()=>{const f=j*22/dl-.5;jiskry(x+sm*f*150,y+f*58,9,1300,Math.PI*(sm>0)-sm*.35,.32,{z:mezi(.25,.8)});if(j%4==0)otresKam(.34)})}
 if(typ=='drap')for(const f of[-1,0,1])for(let q=0;q<9;q++)po(620+q*16,()=>jiskry(x+f*70+(q-4)*14,y+(q-4)*46,5,520,1.2,.5));
 if(e.h)po(posl+260,()=>{const[a,b]=e.h,u=Math.atan2(b-y,a-x),l=Math.hypot(a-x,b-y);for(let j=0;j<16;j++)jiskry(x+(a-x)*j/16,y+(b-y)*j/16,3,300,u,.5);jiskry(a,b,70,1200,u,1);pridej_({typ:0,x:(x+a)/2,y:(y+b)/2,vx:Math.cos(u),vy:Math.sin(u),z:.25,r:6,b:[1,.85,.6],a:1.6,dl:l*.6});odraz(a,b,sm,.8);vlna(a,b,.8);otresKam(.7)});
 // Praskliny svítí od zásahu, dokud se karta nerozletí.
 for(const o of[...smrt,...dily])if(!o.sam)po(posl+60,()=>o.p=praska(o.k,o.q,x,y,o.n<0?EFEKTY.strepu.mech:EFEKTY.strepu.dil,o.ton))}

function vybuchKotle(e){if(!e.x)return;const[x,y]=e.x,k=e.s?.[5],typ=EFEKTY.utok[k]||'naraz';
 // stejné časování jako v efekt(): dozvuk výstřelu, 1500 ms přetlaku a 180 ms ticha
 const t0=e.s?(typ=='kulomet'?EFEKTY.davka[k]*48+80:EFEKTY.dopad[typ].at(-1))+(['pila','retez','kosa','cepel','drap'].includes(typ)?1100:700):0;
 po(t0+1680,()=>{for(let j=0;j<4;j++)vlna(x+mezi(-60,60),y,1.4);jiskry(x,y,220,1700);ulomky(x,y,60,1100);uhliky(x,y,120,420);kourit(x,y,20,220,420,[.13,.11,.1]);otresKam(1);if(e.y){const[a,c]=e.y;vlna(a,c,1.3);jiskry(a,c,140,1300);ulomky(a,c,34,850);kourit(a,c,12,180,360,[.13,.11,.1])}})}

/** Konec mecha nebo dílu. Vrací, jak dlouho má stůl počkat. */
function rozpad(smrt,dily,e){
 for(const o of dily){const p=o.p||praska(o.k,o.q,...stred(o.q),EFEKTY.strepu.dil,o.ton),[x,y]=stred(o.q);prvek(o.q)?.style.setProperty('opacity',0);roztrhni(p,620);jiskry(x,y,60,950);ulomky(x,y,18,620);kourit(x,y,9,110,260);svetlo(x,y,300,.3);vlna(x,y,.7);otresKam(.6);zvuk('uder',0,.9,.8);zvuk('zkrat',60,1,.6)}
 for(const o of smrt){const{i,q,k,a}=o,[x,y]=stred(q),p=o.p||praska(k,q,x,y,EFEKTY.strepu.mech,o.ton),l=i?885:0;
  for(const c of g0.children)if(c.offsetLeft>=l+30&&c.offsetLeft<=l+790&&c.offsetTop>=29&&c.offsetTop<575)c.style.opacity=0;
  roztrhni(p,1150);svetlo(x,y,700,.7,[1,.7,.4],1);zpomal(.1,430);najed(1.1,x,y,1500);zvuk('zkrat',0,.7,.8);
  a.parts.forEach((c,j)=>{const q=misto(i,a.heroes.length+j,a),z=zk(c),r=praska(z,q,x,y,EFEKTY.strepu.dil,[1,.9]);roztrhni(r,760)});
  const zachr=a.heroes.includes('H9');a.heroes.forEach((h,j)=>{const q=misto(i,j,a);odlet(h,q,zachr?(i==ja()?[860,640]:balik(i)):[stred(q)[0]+mezi(-60,60),900],zachr?1100:900)});
  po(430,()=>{zvuk('vybuch',0,.85,1);otresKam(1);vlna(x,y+120,1.9);vlna(x,y+120,1.1);prsten(x,y,900,.7,[1,.8,.5],.8);klip(video,'vybuch',`left:${x-430}px;top:${y-520}px;width:860px;height:960px;-webkit-mask:radial-gradient(closest-side,#000 55%,#0000);mask:radial-gradient(closest-side,#000 55%,#0000)`,0,1900,1.5);
   jiskry(x,y,200,1600);ulomky(x,y,50,1000);uhliky(x,y,110,460);kourit(x,y+80,22,240,460,[.12,.105,.095],{z:mezi(1.4,2.8)})});
  po(700,()=>{const b=M[k][1],d=napis('+'+b,x,y,190,{barva:'#ffe9b8'}),c=[i?135:1585,640];d.animate([{opacity:0,transform:'scale(3)'},{opacity:1,transform:'scale(1)',offset:.16},{opacity:1,transform:'scale(1)',offset:.55,easing:'cubic-bezier(.6,0,.9,.6)'},{opacity:.9,transform:`translate(${c[0]-x}px,${c[1]-y}px) scale(.2)`}],{duration:1150,fill:'forwards'}).onfinish=()=>{d.remove();jiskry(...c,30,520);zvuk('uder',0,1.5,.5)}});
  if(k=='M7')po(500,()=>{const X=(i?0:885)+417;[0,520,1040].forEach((ms,j)=>po(ms,()=>{zvuk('uder',0,.36,.9);prsten(x,y,700+j*250,1.1,[.95,.8,.45],.6)}));for(const l of[-1,1])kourit(X+l*150,300,14,120,420,[.82,.8,.76])})}
 return smrt.length?1950:dily.length?260:0}

// ---------- napojení na hru ----------
function porovnej(ruka){if(phase=='pick'){byl=null;naladaCil=0;return}
 if(choosing()&&(moje()||phase!='deploy'))return;
 const a=byl,b=snimek();byl=b;b.forEach(x=>x.m&&[x.m.k,...x.m.parts.map(zk),...x.m.heroes].forEach(kartaTex));
 if(!a){if(turn==1)[first,1-first].forEach((i,j)=>b[i].m&&nastup(i,j*520));return}
 b.forEach((n,i)=>{const o=a[i];if(!n.m)return;if(!o.m||o.m.k!=n.m.k)return nastup(i);
  n.m.parts.forEach((c,j)=>o.m.parts.includes(c)||montaz(i,n.m.heroes.length+j));n.m.heroes.forEach((h,j)=>o.m.heroes.includes(h)||hrdina(i,j));
  o.m.parts.forEach((c,j)=>n.m.parts.includes(c)||(zvuk('uder',0,1.4,.35),odlet(zk(c),misto(i,o.m.heroes.length+j,o.m),[i?1650:70,-160])));o.m.heroes.forEach((h,j)=>n.m.heroes.includes(h)||odlet(h,misto(i,j,o.m),[i?1650:70,-160]));
  if(n.uhli&&!o.uhli){const p=o.ruka.map((c,j)=>[c,j]).filter(([c])=>!n.ruka.includes(c)&&P[i].bin.includes(c)),c=p.find(x=>zk(x[0])=='U1')||p[0];if(c)spal(i,zk(c[0]),i==ja()&&ruka[c[1]]||balik(i),zk(c[0])=='U1')}});
 if(phase=='over'){if(a.phase!='over')konec(300)}else if(a.t!=b.t&&phase!='deploy'&&b.every((n,i)=>!n.m==!a[i].m))tahNapis()}
/** Hlas nově nasazeného hrdiny; hraje i s vypnutými efekty a slyší ho oba hráči. Když mech předtím na stole nebyl, načítá se rozehraná hra a ta mlčí. */
let posadky=null;
function hlas(){const n=P?.map(p=>p.m?[...p.m.heroes]:null),novi=posadky&&n?n.flatMap((h,i)=>h&&posadky[i]?h.filter(k=>!posadky[i].includes(k)):[]):[];posadky=n;novi.slice(0,3).forEach((k,i)=>{if(EFEKTY.hlasy[k])zvuk(EFEKTY.hlasy[k],(zap?505:0)+i*800,1,.95)})}
const puvKresli=kresliStul;kresliStul=function(){zkus(hlas);if(!zap)return puvKresli();const ruka=zkus(()=>[...document.querySelectorAll('#h .c')].map(c=>naStul(c.getBoundingClientRect())))||[];puvKresli();zkus(()=>{porovnej(ruka);navaz()})};
const puvEfekt=efekt;efekt=function(e,hotovo){if(!zap||!byl)return puvEfekt(e,hotovo);let smrt=[],dily=[];
 zkus(()=>byl.forEach((o,i)=>{const a=o.m;if(!a)return;if(!P[i].m)return smrt.push({i,k:a.k,a,n:-1,q:misto(i,-1),ton:[.45,.68],sam:!e.s||(e.s[0]>860?1:0)==i});
  if(e.s)a.parts.forEach((c,j)=>P[i].m.parts.some(x=>(x.c||x.k)==c)||dily.push({i,k:zk(c),n:j,q:misto(i,a.heroes.length+j,a),ton:[.45,.68]}))}));
 puvEfekt(e,()=>{const ms=zap&&zkus(()=>rozpad(smrt,dily,e))||0;byl=Object.assign(snimek(),{t:byl.t,phase:byl.phase});ms?setTimeout(hotovo,ms):hotovo()});
 zkus(()=>{for(const q of['#fxs','#fx']){const d=$(q);d&&kam.append(d)}zasah(e,smrt.filter(o=>!o.sam),dily);vybuchKotle(e)})};
const puvPozadi=pozadi;pozadi=function(){puvPozadi();if(zap)zkus(noveBojiste)};

// ---------- zapnutí ----------
const tl=document.createElement('button');tl.id='fxt';tl.onclick=()=>{try{localStorage.setItem('podtlakem:efekty',zap?0:1)}catch(e){}prepni(!zap)};$('#mu').append(tl);
function prepni(v){if(v&&!Z_)v=!!zkus(priprav);zap=v;tl.textContent='Efekty: '+(v?'zapnuté':'vypnuté');for(const c of[zadni,predni,video,napisy])c.style.display=v?'':'none';napisy.replaceChildren();cancelAnimationFrame(raf);C=[];vlny=[];rozpady=[];hori=[];vstupy=[];tempo=1;priblizeni=null;
 kam.style.transform='';if(!v)return;velikost();noveBojiste();byl=choosing()?null:snimek();minule=performance.now();raf=requestAnimationFrame(smycka)}
addEventListener('resize',()=>zap&&velikost());
addEventListener('pointermove',e=>mys=[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1]);
let chci;try{chci=localStorage.getItem('podtlakem:efekty')}catch(e){}
const adresa=new URLSearchParams(location.search).get('fx');
prepni(adresa?adresa!='0':chci?chci=='1':!matchMedia('(prefers-reduced-motion:reduce)').matches);
// pro testy a ladění
window.efektyStav=()=>({zap,kvalita,prum,castic:C.length,rozpadu:rozpady.length});
})();
