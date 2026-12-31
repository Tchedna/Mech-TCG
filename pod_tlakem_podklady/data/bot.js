// Hra proti počítači. Počítač je hráč 2 a hraje stejnými funkcemi jako člověk (play, shoot, end…), vlastní pravidla nemá.
// Nevidí hráči do ruky ani pořadí balíčků: při přemýšlení si neznámé karty vždy zamíchá.
const Bot=(()=>{
// sum: jak často zahraje náhodně, ms: jak dlouho zkouší tahy nanečisto (0 = hraje jen podle odhadu)
const UROVNE={ucen:{n:'Učeň',sum:.6,ms:0},mechanik:{n:'Mechanik',sum:.08,ms:0},velitel:{n:'Velitel',sum:0,ms:450}};
const R=Math.random,nah=a=>a[R()*a.length|0];
let plan=[],cas,beh=0;

/** Provede jednu akci. Karty se hledají podle jména, protože pořadí v ruce se během tahu mění. */
function proved([co,a,b,c]){const p=P[t],i=()=>p.hand.indexOf(a);
if(co=='karta'){if(can(a)&&i()>=0)play(i())}
else if(co=='spal'){if(i()>=0)burn(i())}
else if(co=='lizni')whistle();
else if(co=='nasad')deploy(a);
else if(co=='havran')vezmi(a);
else if(co=='hangar'){p.hg=a;p.h=b;p.b=c;confirmPick()}
else if(co=='strel'){const kolo=turn;tg=b;shoot(a);if(turn==kolo&&phase=='play')end(false)}
else if(co=='tlak')natlakuj();
else end(false)}

// Odhad ceny karty na stole
function cenaKarty(c,m){const k=zk(c),e=E[k];return k[0]=='H'?5:!e[3]&&zbytecny(m,k)?1:e[3]?(m.parts.filter(x=>E[x.k][3]).length<2?e[3]+1:1):k=='Z8'||k=='Z10'?6:4}
/** Odhad jednoho tahu na právě platném stavu: tah rovnou hraje a vrací seznam akcí. sum 0 až 1 přidává náhodu. */
function tah(sum){const akce=[],p=P[t],delej=(...a)=>{akce.push(a);proved(a)};
if(phase=='havran'){const v=p.vyb.map(c=>zk(c)=='U1'?5:cenaKarty(c,p.m));delej('havran',R()<sum?R()*2|0:+(v[1]>v[0]))}
const m=p.m,uhli=p.hand.find(c=>zk(c)=='U1');
if(uhli&&(R()<sum||m.st<=5))delej('karta',uhli);
for(let n=0;n<9;n++){const jde=p.hand.filter(c=>zk(c)!='U1'&&can(c)&&(R()<sum||m.st-fee(zk(c))>=(m.parts.some(strili)?2:0)));if(!jde.length||R()<sum*.25)break;
delej('karta',R()<sum?nah(jde):jde.sort((a,b)=>cenaKarty(b,m)-cenaKarty(a,m))[0])}
if(!p.coal&&p.hand.length>3&&m.st<7){const c=p.hand.find(c=>!can(c)&&zk(c)!='U1');if(c)delej('spal',c)}
// Líznutí taky upouští páru, když hrozí výbuch.
if(lizne(p)&&(p.hand.length<2&&m.st>=5||riziko(m)&&R()>sum)){delej('lizni');for(let n=0;n<2;n++){const c=p.hand.find(can);if(c)delej('karta',c)}}
const u=utok(sum);if(u)delej('strel',...u);else if(turn>1&&(m.st<=6||m.k=='M13'&&m.st<=7))delej('tlak');else delej('konec');
return akce}
function utok(sum){const m=P[t].m,en=P[1-t].m,moz=[];if(turn<2||!en)return null;
const zbrane=m.parts.map((x,j)=>j).filter(j=>strili(m.parts[j]));if(jdeN())zbrane.push(-1);
for(const j of zbrane){moz.push([j,'trup']);en.parts.forEach((y,v)=>chran(m.parts[j],y)||moz.push([j,v]))}
if(!moz.length)return null;if(R()<sum)return nah(moz);
const r=riziko(m);let nej=null,max=-1e9;
for(const[j,v]of moz){const d=dmgOf(j,v);let s;
if(v=='trup')s=d>=en.hp?100+10*M[en.k][1]:d*1.25;
else{const y=en.parts[v],e=E[y.k];s=Math.min(d,y.hp)*(e[3]+e[4]/2+2+(y.k=='Z10'?3:0))/e[2]+(d>=y.hp?2:0)+pruraz(j,v)*1.25}
s-=r*(m.hp<=(m.k=='M3'?2:4)?14:3);if(s>max){max=s;nej=[j,v]}}
return max<(m.st<=4&&m.parts.length&&!m.parts.some(strili)?3:1.2)?null:nej}
// Učeň hraje jen se základními kartami, vyšší obtížnosti se všemi.
const smi=k=>bot!='ucen'||rarita(k)=='B';
const heroji=()=>mix(HRDINOVE.filter(smi)).slice(0,HRDINU);
function dily(){if(bot=='ucen')return[...SADY.zaklad.d];let d;do d=mix([...DILY,...DILY]).slice(0,DILU);while(!platneDily(d)||d.filter(k=>E[k][3]).length<5);return d}
function hangar(){let h;do h=mix(Object.keys(M).filter(smi)).slice(0,3);while(h.reduce((s,k)=>s+M[k][1],0)!=6);return h}

// --- zkoušení nanečisto
const uloz=()=>[P,t,turn,phase,tg,log,ev,sel],vrat=s=>{[P,t,turn,phase,tg,log,ev,sel]=s};
/** Spustí f na kopii hry a skutečnou hru vrátí beze změny. */
function nanecisto(f,vzor){const s=uloz(),q=[ticho,zaBota];ticho=zaBota=true;try{P=JSON.parse(vzor||JSON.stringify(P));log=[];ev=null;sel=null;return f()}finally{vrat(s);[ticho,zaBota]=q}}
/** Co počítač nemůže vědět, zamíchá: ruku a balíček soupeře a pořadí svého balíčku. Soupeřův balíček nezná, místo skrytých dílů si představuje náhodné. */
function zamichej(ja){const p=P[1-ja],n=p.hand.length,k=mix([...p.hand,...p.d]).map(c=>c[0]=='Z'?nah(DILY):c);p.hand=k.slice(0,n);p.d=k.slice(n);mix(P[ja].d)}
/** Dohraje partii odhadem. 1 = výhra hráče ja. */
function dohraj(ja){for(let n=0;n<160&&phase!='over';n++){if(phase=='deploy'||phase=='first')deploy(nah(P[t].hg));else tah(.08)}
if(phase!='over')return .5;const w=vitez();return w==2?.5:+(w==ja)}
/** Různé tahy, které má smysl porovnat. */
function kandidati(){const ja=t;if(phase=='deploy'||phase=='first')return P[t].hg.map(k=>[['nasad',k]]);
const v=new Map(),vzor=JSON.stringify(P);
for(let n=0;n<44;n++){const a=nanecisto(()=>{zamichej(ja);return tah(n?.15+n/60:0)},vzor),x=a.findIndex(q=>q[0]=='lizni'||q[0]=='havran'),b=x<0?a:a.slice(0,x+1);v.set(JSON.stringify(b),b)}
return[...v.values()]}
/** Postupně zkouší kandidáty a horší polovinu vždy vyřadí. Po každém kousku vrací řízení, aby stránka neškubala. */
function*hledej(ms,hodiny=()=>performance.now()){const ja=t,vzor=JSON.stringify(P);let zive=kandidati().map(a=>({a,n:0,s:0}));const od=hodiny();
while(zive.length>1&&hodiny()-od<ms){for(const q of zive)for(let i=0;i<6;i++){q.s+=nanecisto(()=>{zamichej(ja);const h=turn;for(const a of q.a)proved(a);return dohraj(ja)},vzor);q.n++;yield}
zive.sort((a,b)=>b.s/b.n-a.s/a.n);if(zive.length>4)zive=zive.slice(0,Math.ceil(zive.length/2))}
return zive[0].a}
/** Naplánuje tah odhadem; po líznutí plán končí, protože novou kartu ještě nezná. */
function odhad(sum){if(phase=='deploy'||phase=='first')return[['nasad',nah(P[t].hg)]];const a=nanecisto(()=>tah(sum)),x=a.findIndex(q=>q[0]=='lizni'||q[0]=='havran');return x<0?a:a.slice(0,x+1)}
function naplanujHned(u,ms=u.ms){if(phase=='pick')return[['hangar',hangar(),heroji(),dily()]];if(!ms)return odhad(u.sum);const g=hledej(ms);for(let r;;)if((r=g.next()).done)return r.value}

// --- rozehraná partie: přežije obnovení stránky. Platí proti počítači a u hry dvou lidí na jednom PC, po síti drží stav server.
// Při změně podoby stavu zvednout V, starší partie se pak nenabídne.
const KLIC='podtlakem:partie',V=2;
/** Volá se před každým překreslením, ještě před animací, aby obnovení stránky nešlo použít k opakování výstřelu. */
function zapis(){if(phase=='pick'||!hraje()||!bot&&me!=null)return;try{localStorage.setItem(KLIC,JSON.stringify({v:V,bot,s:{P,t,turn,phase,log:log.slice(0,8),tg,first,opened,ev}}))}catch(e){}}
function partie(){try{const d=JSON.parse(localStorage.getItem(KLIC));return d?.v===V&&(!d.bot||UROVNE[d.bot])&&d.s?.P?.length==2?d:null}catch(e){return null}}
function pokracuj(){const d=partie();if(!d)return false;beh++;plan=[];clearTimeout(cas);bot=d.bot;me=bot?0:null;({P,t,turn,phase,log,tg,first,opened,ev=null}=d.s);
sel=null;videno=ev?.n;const s=document.getElementById('souper');if(s)s.value=bot;render();return true}

// --- ve stránce
const naTahu=()=>bot&&!ticho&&!busy&&me!=null&&t!=me&&phase!='over'&&hraje();
/** Volá se po každém překreslení stolu. */
function krok(){clearTimeout(cas);if(phase=='over'&&hraje()&&(bot||me==null))try{localStorage.removeItem(KLIC)}catch(e){}
const s=document.getElementById('souper');if(s)s.hidden=phase!='pick'&&phase!='over';// při hře by na širokém monitoru zakrýval karty
if(!naTahu())return;const b=beh;cas=setTimeout(()=>zahraj(b),phase=='pick'?300:plan.length?750:500)}
async function zahraj(b){const u=UROVNE[bot],plati=()=>b==beh&&naTahu();if(!plati())return;
if(!plan.length){if(phase=='pick'||!u.ms)plan=naplanujHned(u);
else{const g=hledej(u.ms),p0=P;let r=g.next();while(!r.done){const do_=performance.now()+10;while(!r.done&&performance.now()<do_)r=g.next();if(!r.done){await new Promise(q=>setTimeout(q));if(!plati()||P!==p0)return}}plan=r.value}}
const a=plan.shift();if(['strel','tlak','konec'].includes(a[0]))plan=[];
ticho=zaBota=true;try{proved(a)}finally{ticho=zaBota=false}
if(a[0]=='nasad')pozadi();render()}
/** Nová hra proti počítači. */
function start(u){beh++;plan=[];clearTimeout(cas);bot=u;me=0;init()}
function konec(){beh++;plan=[];clearTimeout(cas);bot='';me=null}
/** Výběr soupeře u hry na jednom PC. Po síti se vybírá v úvodu (online/lobby.html). */
function vyber(){const s=document.createElement('select');s.setAttribute('aria-label','Soupeř');s.innerHTML='<option value="">Dva hráči u jednoho PC</option>'+Object.entries(UROVNE).map(([k,u])=>`<option value="${k}">Počítač: ${u.n}</option>`).join('');
s.style.cssText='font:800 14px Alegreya,serif;padding:7px;background:#8a744a;color:#14110e;border:0;border-radius:6px';
s.id='souper';s.onchange=()=>{s.blur();if(s.value)start(s.value);else{konec();init()}};$('#mu').append(s)}
return{UROVNE,zapis,partie,pokracuj,krok,start,konec,vyber,naplanujHned,proved,nanecisto,novy(){beh++;plan=[]}}
})();
