// Profil hráče: přezdívka, level, statistiky, mechové s historií a vlastní balíčky.
// Bydlí v prohlížeči. Na server (online/profil.php) jde, až když si hráč vytvoří přenosový kód.
// Každá změna je operace s vlastním id. Díky tomu jde stejný profil hrát na dvou počítačích a nic se nepřičte dvakrát.
const Profil=(()=>{
const KLIC='podtlakem2:profil',R=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>'abcdefghijkmnpqrstuvwxyz23456789'[x&31]).join('');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),cislo=(v,max=1e6)=>Math.max(0,Math.min(max,+v|0));
const jmeno=(s,n=14)=>String(s??'').replace(/[^\p{L}\p{N} .\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,n).trim();
const SOUPERI={ucen:['Učeň',.5],mechanik:['Mechanik',1],velitel:['Velitel',1.5],clovek:['Lidé',2]};
const TITULY=[[1,'Rekrut'],[3,'Svobodník'],[5,'Desátník'],[8,'Četař'],[12,'Rotmistr'],[16,'Poručík'],[20,'Kapitán'],[25,'Major'],[30,'Plukovník'],[40,'Generál']];
// Mech s historií: po kolika bitvách dostane kovový rám. Od první hodnosti ho jde pojmenovat.
const HODNOSTI=[[5,'Ostřílený'],[15,'Veterán'],[40,'Legenda']],MIST=[[1,3],[5,4],[10,5],[15,6]];
const POSLEDNICH=40,OPERACI=200;

// --- výpočty
/** Na level 2 je potřeba 200 zkušeností, na každý další o 50 víc. */
function level(xp){let l=1,k=200;while(xp>=k){xp-=k;l++;k+=50}return{l,ma:xp,z:k}}
const posledni=(tab,n)=>tab.filter(x=>x[0]<=n).at(-1)?.[1],titul=l=>posledni(TITULY,l),mist=l=>posledni(MIST,l);
const hodnost=n=>HODNOSTI.filter(x=>x[0]<=n).length;
/** Dohraná partie 50, výhra +50, remíza +25, krát soupeř. v: 0 výhra, 1 prohra, 2 remíza */
const zkusenosti=(s,v)=>Math.round((50+[50,0,25][v])*SOUPERI[s][1]);
const zbrani=d=>d.filter(k=>E[k][3]).length;
const host=()=>me==null&&!naWebu()&&(me??t)==1,sedadlo=()=>me??t;
const platny=(b,i=sedadlo())=>!!b&&typeof b.id=='string'&&platneDily(b.d)&&b.d.every(k=>b.d.filter(x=>x==k).length<=vlastni(i,k))&&Array.isArray(b.h)&&b.h.every(k=>vlastni(i,k))&&Array.isArray(b.h)&&b.h.length==HRDINU&&new Set(b.h).size==HRDINU&&b.h.every(k=>HRDINOVE.includes(k));

// --- data
const novy=()=>({v:1,pid:R(10),jm:'',xp:0,lb:0,s:{},m:{},h:{},b:{},so:{},r:{u:0,pa:0,d:0,q:0},th:0,se:[0,0],mj:{},bal:[],posl:[],sb:[],ops:[]});
const pricti=(o,k,a)=>{const x=o[k]??=a.map(()=>0);a.forEach((n,i)=>{x[i]=(x[i]||0)+n})};
const OP={
hra(d,o){if(d.posl.some(x=>x.g==o.g))return;const v=[0,0,0];v[o.v]=1;d.xp+=o.x;d.th+=o.d;pricti(d.s,o.s,v);
for(const k in o.m)pricti(d.m,k,[1,+(o.v==0),...o.m[k].slice(1)]);for(const k of o.h)pricti(d.h,k,[1,+(o.v==0)]);if(o.b)pricti(d.b,o.b,v);
if(o.p){const s=d.so[o.p]??=['',0,0,0];s[0]=o.pj||s[0];s[1+o.v]++}
d.r.u=Math.max(d.r.u,o.u);d.r.pa=Math.max(d.r.pa,o.pa);d.r.d=Math.max(d.r.d,o.d);if(o.v==0&&(!d.r.q||o.d<d.r.q))d.r.q=o.d;
d.se[0]=o.v==0?d.se[0]+1:0;d.se[1]=Math.max(...d.se);d.posl=[{g:o.g,s:o.s,v:o.v,x:o.x,c:o.c,pj:o.pj||''},...d.posl].slice(0,POSLEDNICH)},
jm(d,o){d.jm=jmeno(o.j)},
mech(d,o){const j=jmeno(o.j);if(j)d.mj[o.k]=j;else delete d.mj[o.k]},
bal(d,o){const i=d.bal.findIndex(b=>b.id==o.b.id);if(i<0)d.bal.push(o.b);else d.bal[i]=o.b},
pryc(d,o){d.bal=d.bal.filter(b=>b.id!=o.i)},
lb(d,o){d.lb+=o.n},
sb(d,o){d.sb.push(...o.k)},
/** Přičte profil z prohlížeče, který dosud neměl kód. */
slouc(d,{d:x}){d.jm||=x.jm;d.xp+=x.xp;d.lb+=x.lb;d.th+=x.th;for(const q of['s','m','h','b'])for(const k in x[q])pricti(d[q],k,x[q][k]);
for(const k in x.so){const s=d.so[k]??=['',0,0,0];s[0]||=x.so[k][0];for(const i of[1,2,3])s[i]+=x.so[k][i]}
for(const k of['u','pa','d'])d.r[k]=Math.max(d.r[k],x.r[k]);d.r.q=Math.min(d.r.q||1e6,x.r.q||1e6)%1e6;d.se[1]=Math.max(d.se[1],x.se[1]);d.mj={...x.mj,...d.mj};
for(const b of x.bal)if(!d.bal.some(q=>q.id==b.id))d.bal.push(b);d.posl=[...d.posl,...x.posl].sort((a,b)=>b.c-a.c).slice(0,POSLEDNICH);d.sb.push(...x.sb)}};
function pouzij(d,o){if(d.ops.includes(o.o))return d;OP[o.t](d,o);d.ops=[...d.ops,o.o].slice(-OPERACI);return d}

// u: {kod, rev, z: potvrzený základ, f: operace, které server ještě nemá}
let raw,u,ted;
/** Vždy čte prohlížeč, protože hra může být otevřená ve dvou kartách. */
function nacti(){let s=raw;try{s=localStorage.getItem(KLIC)}catch(e){}
if(u&&s===raw)return;raw=s;let x=null;try{x=JSON.parse(s)}catch(e){}
if(!x?.z?.ops){if(!u||s==null){const z=novy();x={kod:'',rev:0,z,f:[]}}else x=u}
u=x;ted=u.f.reduce(pouzij,structuredClone(u.z))}
function uloz(){raw=JSON.stringify(u);ted=u.f.reduce(pouzij,structuredClone(u.z));try{localStorage.setItem(KLIC,raw);}catch(e){}}
const data=()=>(nacti(),ted);
function zmen(o){nacti();o.o=R(8);if(u.kod)u.f.push(o);else pouzij(u.z,o);uloz();obnov();if(u.kod){clearTimeout(syncT);syncT=setTimeout(sync,800)}}

// --- server
const naWebu=()=>!!document.getElementById('lo');
let syncT,bezi=null,stavS='';
async function posli(o){try{const r=await fetch('profil.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),signal:AbortSignal.timeout(15000)}),j=JSON.parse(await r.text());return j.ok?j:{...j,http:r.status}}catch(e){return{ok:false,chyba:'Server neodpovídá, zkus to znovu.'}}}
/** Vezme platný profil ze serveru, přičte k němu čekající operace a pošle ho zpátky. */
const sync=()=>bezi??=(async()=>{for(let n=0;n<4;n++){nacti();const kod=u.kod;if(!kod)return;
const r=await posli({akce:'nacti',kod,rev:u.rev});nacti();if(u.kod!=kod)return;
// Na serveru už není: profil zůstává v prohlížeči, jen bez kódu.
if(r.http==404){u.z=ted;u.f=[];u.kod='';u.rev=0;uloz();stavS='Přenosový kód už na serveru neplatí. Profil zůstal v tomhle prohlížeči.';return}
if(!r.ok){stavS='Server teď neodpovídá, změny se pošlou později.';return}
if(r.data){u.z=r.data;u.rev=r.rev;uloz()}
if(!u.f.length){stavS='Uloženo i na serveru.';return}
const hotove=new Set(u.f.map(o=>o.o)),d=structuredClone(ted),w=await posli({akce:'uloz',kod,rev:u.rev,data:d});nacti();if(u.kod!=kod)return;
if(w.ok){u.z=d;u.rev=w.rev;u.f=u.f.filter(o=>!hotove.has(o.o));uloz();stavS='Uloženo i na serveru.';if(!u.f.length)return}
else if(w.http!=409){stavS=w.http?w.chyba:'Server teď neodpovídá, změny se pošlou později.';return}}})().finally(()=>{bezi=null;obnov()});
async function zalozKod(){nacti();if(u.kod)return;const d=structuredClone(ted),n=d.ops.at(-1),r=await posli({akce:'zaloz',data:d});if(!r.ok){stavS=r.chyba;return obnov()}
// Kdyby se profil během odesílání změnil v jiné kartě, server by měl starý.
nacti();if(ted.ops.at(-1)!==n){stavS='Mezitím se profil změnil, zkus to znovu.';posli({akce:'smaz',kod:r.kod});return obnov()}
u.kod=r.kod;u.rev=r.rev;u.z=d;u.f=[];uloz();ukazKod=true;stavS='';obnov()}
async function pripojKod(text){const kod=String(text).toUpperCase().replace(/[^A-Z2-9]/g,'');if(kod.length!=16){stavS='Kód má 16 znaků.';return obnov()}
const r=await posli({akce:'nacti',kod,rev:-1});if(!r.ok){stavS=r.chyba;return obnov()}
nacti();if(u.kod)return;const x=structuredClone(ted),ma=x.xp||x.sb.length||x.bal.length||x.jm;
u={kod,rev:r.rev,z:r.data,f:ma&&x.pid!=r.data.pid?[{t:'slouc',d:{...x,ops:[]},o:R(8)}]:[]};uloz();stavS='Hotovo, profil je načtený.';obnov();sync()}
async function zrusKod(){if(!confirm(nb('Smazat profil ze serveru? V tomhle prohlížeči zůstane, na ostatních počítačích se přestane ukládat na server.')))return;await sync();nacti();const r=await posli({akce:'smaz',kod:u.kod});if(!r.ok&&r.http!=404){stavS=r.chyba;return obnov()}u.z=ted;u.f=[];u.kod='';u.rev=0;uloz();stavS='Profil je ze serveru smazaný.';obnov()}
async function odpoj(){if(!confirm(nb('Odebrat profil z tohohle prohlížeče? Na serveru zůstane a vrátíš se k němu přenosovým kódem.')))return;await sync();nacti();if(u.f.length){stavS='Poslední změny ještě nejsou na serveru, zkus to za chvíli.';return obnov()}
u={kod:'',rev:0,z:novy(),f:[]};uloz();ukazKod=false;stavS='';obnov()}

// --- sbírka v souboru (bez internetu, třeba na flashku)
const ZALOHA='podtlakem2:zaloha',POCITADLA=['uvod','sucho'],cti_=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const pocitadla=()=>Object.fromEntries(POCITADLA.map(k=>[k,+cti_('podtlakem2:'+k)||0]));
function nasad_(d,poc){u={kod:'',rev:0,z:d,f:[]};uloz();for(const k of POCITADLA)try{localStorage.setItem('podtlakem2:'+k,+poc?.[k]||0)}catch(e){}ukazKod=false}
// Host (hráč 2 u jednoho PC) má soubor ve stejném tvaru, takže si ho doma načte jako svůj profil.
function souborHosta(){const d=novy();d.sb=structuredClone(sbirka(1));d.bal=ted.bal.filter(b=>b.o).map(({o,...b})=>b);return{profil:d,pocitadla:{uvod:cisloZ('uvod',1),sucho:cisloZ('sucho',1)}}}
function nactiHosta(d,poc){const q=klicS(1);pamet[q]=d.sb;try{localStorage.setItem(q,JSON.stringify(d.sb))}catch(e){stavS='Sbírku hosta nejde uložit.';return kresliO()}
for(const k of POCITADLA)zapisZ(k,1,+poc?.[k]||0);for(const b of data().bal.filter(b=>b.o))zmen({t:'pryc',i:b.id});for(const b of d.bal)zmen({t:'bal',b:{...b,id:R(6),o:1}});stavS='Sbírka hosta je načtená.';kresliO()}
function doSouboru(){nacti();const h=host(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({hra:'pod-tlakem',...(h?souborHosta():{profil:ted,pocitadla:pocitadla()})})],{type:'application/json'}));
a.download=`pod-tlakem-sbirka-${h?'host-':''}${new Date().toLocaleDateString('sv')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);stavS=(h?'Sbírka hosta':'Sbírka')+' je uložená do stažených souborů.';obnov()}
function zeSouboru(){const v=document.createElement('input');v.type='file';v.accept='.json';v.onchange=async()=>{let x=null;try{x=JSON.parse(await v.files[0].text())}catch(e){}
const d=x?.profil,vzor=novy();if(x?.hra!='pod-tlakem'||d?.v!=1||Object.keys(vzor).some(k=>typeof d[k]!=typeof vzor[k]||Array.isArray(d[k])!=Array.isArray(vzor[k]))){stavS='Tohle není soubor se sbírkou.';return kresliO()}
if(host()){if(confirm('Soubor nahradí sbírku hosta (hráče 2). Sbírka hráče 1 se nezmění. Pokračovat?'))nactiHosta(d,x.pocitadla);return}
if(!confirm('Načtená sbírka nahradí tu, která je teď v tomhle prohlížeči. Půjde to vrátit zpět. Pokračovat?'))return;
nacti();try{localStorage.setItem(ZALOHA,JSON.stringify({u,pocitadla:pocitadla()}))}catch(e){stavS='Nejde uložit zálohu, nic jsem nezměnil.';return kresliO()}
nasad_(d,x.pocitadla);location.reload()};v.click()}
function vratit(){let x=null;try{x=JSON.parse(cti_(ZALOHA))}catch(e){}if(!x||!confirm('Vrátit sbírku, která tu byla před načtením? Uložte si nejdřív tu současnou do souboru, jinak o ni přijdete.'))return;
u=x.u;uloz();for(const k of POCITADLA)try{localStorage.setItem('podtlakem2:'+k,+x.pocitadla?.[k]||0)}catch(e){}try{localStorage.removeItem(ZALOHA)}catch(e){}location.reload()}

// --- balíčky
const klicB=i=>'podtlakem:balicek'+(me==null&&!naWebu()?i+1:'');
const vybrany=i=>{try{return localStorage.getItem(klicB(i))||''}catch(e){return ''}};
/** Vybraný balíček, nebo null, když si hráč ještě nevybral. */
function balicek(i){const id=vybrany(i);if(Object.hasOwn(SADY,id))return{id,...SADY[id]};const b=data().bal.find(b=>b.id==id&&!!b.o==(me==null&&!naWebu()&&i==1));return platny(b,i)?b:null}
function vyber(id){const i=me??t;try{localStorage.setItem(klicB(i),id)}catch(e){}if(phase=='pick'&&moje()){delete P[i].h;delete P[i].b}obnov()}

// --- hra
/** Co o mně uvidí soupeř. Jména procházejí stejným sítem jako na serveru. */
function vizitka(){const d=data(),hg=P[me].hg,mh={},mj={};for(const k of hg){const h=hodnost(d.m[k]?.[0]||0);if(h)mh[k]=h;if(d.mj[k])mj[k]=d.mj[k]}return{j:d.jm,l:level(d.xp).l,id:d.pid,mj,mh}}
let vysl=null;
/** Po skončení partie ji jednou připíše. Hra dvou lidí u jednoho PC se nepočítá, nejde poznat, čí je profil. */
function konec(){const g=P[0].g;if(me==null||phase!='over'||typeof g!='string'||!P[me].s||vysl?.g==g)return;
const w=vitez(),v=w==2?2:w==me?0:1,s=bot||'clovek',ja=P[me],on=P[1-me],pred=data();
if(pred.posl.some(x=>x.g==g)){vysl={g,x:0};return}
const m={};for(const k in ja.s.m)if(M[k]&&ja.s.m[k]?.[0])m[k]=ja.s.m[k].slice(0,4).map(n=>cislo(n,99));
const x=zkusenosti(s,v),l=level(pred.xp).l,cizi=!bot&&typeof on.id=='string'&&/^[a-z0-9]{10}$/.test(on.id)&&on.id!=pred.pid;
zmen({t:'hra',g,s,v,x,c:Date.now(),d:cislo(turn,999),m,h:(ja.h||[]).filter(k=>HRDINOVE.includes(k)),b:/^[a-z0-9]{1,10}$/.test(ja.bi)?ja.bi:'',u:cislo(ja.s.u,99),pa:cislo(ja.s.pa,99),p:cizi?on.id:'',pj:cizi?jmeno(on.j):''});
vysl={g,x,novy:level(data().xp).l>l}}
/** Řádky do prostředního panelu po hře. */
function poHre(){if(me==null||!vysl||vysl.g!=P[0].g)return'';const l=level(data().xp);return`<p>${vysl.x?`+${vysl.x} zkušeností<br>`:''}${vysl.novy?`<b>Nový level ${l.l}!</b><br>${titul(l.l)}`:`Level ${l.l}, do dalšího ${l.z-l.ma}`}</p>${dluh()?'<button onclick="Profil.booster()">Booster za level</button>':''}<button onclick="Profil.otevri(\'stat\')">Profil</button>`}
const dluh=()=>Math.max(0,level(data().xp).l-1-data().lb);
function booster(){if(!dluh())return;const b=losuj(sedadlo());zmen({t:'lb',n:1});pridejK(b);Balicek.otevri(b,'',()=>{render();obnov()})}
const pridejK=b=>zmen({t:'sb',k:b.map(c=>[c.k,c.f])});

// --- okno
let okno=null,karta='profil',edit=null,ukazKod=false;
const tlac=(text,akce,o='')=>`<button type="button" data-a="${akce}" ${o}>${text}</button>`,procent=(a,n)=>n?Math.round(100*a/n)+'\u00a0%':'–';
const obrazek=k=>`style="background-image:${esc(url(k))}"`;
function prouzek(){const e=document.getElementById('pf');if(!e)return;const d=data(),l=level(d.xp);e.innerHTML=`<b>${esc(d.jm||'Tvůj profil')}</b> · level ${l.l}, ${titul(l.l)}<br>${tlac('Profil a\u00a0statistiky','profil')} ${tlac(`Balíček: ${esc(balicek(0)?.n||'výchozí')}`,'balicky')}`;
e.onclick=q=>{const a=q.target.closest('[data-a]')?.dataset.a;if(a)otevri(a)}}
function obnov(){if(okno&&!okno.contains(document.activeElement?.closest?.('input')))kresliO();prouzek()}
function otevri(k='profil'){karta=k;edit=null;stavS='';if(!okno){okno=document.createElement('div');okno.id='pr';okno.setAttribute('role','dialog');okno.setAttribute('aria-modal','true');okno.setAttribute('aria-label','Profil hráče');okno.onclick=klik;okno.oninput=pis;okno.onchange=zapisJmeno;okno.onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');if(e.target.id=='pr-kod')pripojKod(i.value);else i.blur()};document.body.append(okno)}
kresliO();okno.scrollTop=0;okno.querySelector('[data-a=zavri]').focus();sync()}
function zavri(){document.activeElement?.blur();okno?.remove();okno=null;edit=null;prouzek();if(!busy)render()}
function kresliO(){const T={profil:'Profil',stat:'Statistiky',balicky:'Balíčky'};
const f=okno.contains(document.activeElement)&&document.activeElement.dataset,y=okno.scrollTop;
okno.innerHTML=`<div class="pr-hl"><nav>${Object.entries(T).map(([k,n])=>tlac(n,k,k==karta?'aria-current="page"':'')).join('')}</nav>${tlac('Zavřít','zavri')}</div><div class="pr-t">${edit?editor():{profil:tProfil,stat:tStat,balicky:tBalicky}[karta]()}</div>`;
if(edit)filtruj();
// Po překreslení zůstane stránka i fokus na místě.
okno.scrollTop=y;if(f?.a){const n=okno.querySelector(`[data-a="${f.a}"]${f.i?`[data-i="${f.i}"]`:''}`);(n?.disabled?n.parentElement.querySelector('button:not(:disabled)'):n)?.focus({preventScroll:true})}}
function tProfil(){const d=data(),l=level(d.xp),n=dluh(),dalsi=TITULY.find(x=>x[0]>l.l),misto=MIST.find(x=>x[0]>l.l);
return`<form class="pr-jm"><label>Přezdívka <input maxlength="14" autocomplete="off" data-j="jm" value="${esc(d.jm)}" placeholder="Jak ti máme říkat?"></label></form>
<h2>Level ${l.l}, ${titul(l.l)}</h2><div class="pr-xp" role="progressbar" aria-valuenow="${l.ma}" aria-valuemax="${l.z}" aria-label="Zkušenosti"><i style="width:${100*l.ma/l.z}%"></i></div>
<p>${l.ma} z\u00a0${l.z} zkušeností do dalšího levelu. Za každý level je booster${dalsi?`, na levelu ${dalsi[0]} titul ${dalsi[1]}`:''}${misto?`, na levelu ${misto[0]} další místo na balíček`:''}. Level nikdy nedává silnější karty.</p>
${n?`<p>${tlac(`Otevřít booster za level (${n})`,'booster')}</p>`:''}
<p class="pr-m">Dohraná partie dá 50 zkušeností, výhra dalších 50. Proti Učňovi se počítá polovina, proti Veliteli jeden a\u00a0půl násobek, proti člověku dvojnásobek.</p>
<h2>Poslední partie</h2>${d.posl.length?`<table>${d.posl.slice(0,10).map(x=>`<tr><td>${new Date(x.c).toLocaleDateString('cs-CZ')}<td>${x.s=='clovek'?esc(x.pj||'Člověk'):SOUPERI[x.s][0]}<td>${['výhra','prohra','remíza'][x.v]}<td>+${x.x}`).join('')}</table>`:'<p>Zatím žádná. Zahraj si proti počítači nebo pošli odkaz kamarádovi.</p>'}
${naWebu()?`<h2>Přenos na jiný počítač</h2>${u.kod?`<p>Profil se ukládá i\u00a0na server. Na jiném počítači otevři profil a\u00a0zadej tenhle kód. Komu ho dáš, ten může tvůj profil měnit.</p><p>${ukazKod?`<code>${u.kod.match(/.{4}/g).join('-')}</code>`:tlac('Ukázat kód','kod')}</p><p>${tlac('Odebrat z\u00a0tohohle prohlížeče','odpoj')} ${tlac('Smazat ze serveru','zrus')}</p>`
:`<p>Profil je teď jen v\u00a0tomhle prohlížeči. S\u00a0přenosovým kódem si ho otevřeš i\u00a0jinde a\u00a0nepřijdeš o\u00a0něj, když smažeš data prohlížeče.</p><p>${tlac('Vytvořit přenosový kód','zaloz')}</p><form id="pr-kod"><label>Už kód mám <input autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></label> <button>Načíst profil</button></form><p class="pr-m">Co máš odehráno tady, se k\u00a0načtenému profilu přičte.</p>`}`:''}<h2>${host()?'Sbírka hosta (hráč 2) v\u00a0souboru':'Sbírka v souboru'}</h2><p>Sbírka je uložená jen v\u00a0tomhle prohlížeči. Do souboru si ji zazálohuješ nebo ji přeneseš na flashce na jiný počítač. Po hraní jinde ji tam znovu ulož a\u00a0doma načti.</p>
<p>${tlac('Uložit do souboru','export')} ${tlac('Načíst ze souboru','import')} ${!host()&&cti_(ZALOHA)?tlac('Vrátit předchozí','vratit'):''}</p><p role="status">${esc(nb(stavS))}</p>`}
function tStat(){const d=data(),S=Object.entries(SOUPERI).map(([k,x])=>[x[0],...(d.s[k]||[0,0,0])]),c=[1,2,3].map(i=>S.reduce((a,x)=>a+x[i],0)),her=c[0]+c[1]+c[2];
if(!her)return'<p>Statistiky se začnou plnit po první dohrané partii. Počítají se hry proti počítači i\u00a0po síti, ne hra dvou lidí u\u00a0jednoho počítače.</p>';
const radek=([n,v,p,r])=>`<tr><td>${esc(n)}<td>${v}<td>${p}<td>${r}<td>${procent(v,v+p+r)}`,hl='<th>Výhry<th>Prohry<th>Remízy<th>Úspěšnost';
return`<h2>Souboje</h2><table><tr><th>Soupeř${hl}</tr>${S.filter(x=>x[1]+x[2]+x[3]).map(radek).join('')}${radek(['Celkem',...c])}</table>
<p>Nejsilnější rána ${d.r.u}, nejvíc páry ${d.r.pa}. Nejdelší partie ${d.r.d} tahů${d.r.q?`, nejrychlejší výhra ${d.r.q}`:''}, průměr ${Math.round(d.th/her)}. Série výher ${d.se[0]}, nejdelší ${d.se[1]}.</p>
<h2>Mechové</h2><p>Po 5, 15 a\u00a040 bitvách dostane mech hodnost a\u00a0kovový rám. Od první hodnosti mu můžeš dát jméno, soupeř ho uvidí.</p>
<table><tr><th>Mech<th>Bitvy<th>Výhry<th>Zničil<th>Padl<th>Vybuchl<th>Hodnost<th>Jméno</tr>${Object.entries(d.m).filter(x=>M[x[0]]).sort((a,b)=>b[1][0]-a[1][0]).map(([k,x])=>{const h=hodnost(x[0]);return`<tr><td>${M[k][0]}<td>${x[0]}<td>${procent(x[1],x[0])}<td>${x[2]}<td>${x[3]}<td>${x[4]}<td>${h?HODNOSTI[h-1][1]:`za ${HODNOSTI[0][0]-x[0]}`}<td>${h?`<input maxlength="14" data-j="${k}" aria-label="Jméno mecha ${M[k][0]}" value="${esc(d.mj[k]||'')}">`:''}`}).join('')}</table>
<h2>Hrdinové</h2><table><tr><th>Hrdina<th>V\u00a0balíčku<th>Výhry</tr>${Object.entries(d.h).filter(x=>E[x[0]]).sort((a,b)=>b[1][0]-a[1][0]).map(([k,x])=>`<tr><td>${E[k][0]}<td>${x[0]}<td>${procent(x[1],x[0])}`).join('')}</table>
${Object.keys(d.so).length?`<h2>Soupeři</h2><table><tr><th>Přezdívka${hl}</tr>${Object.values(d.so).sort((a,b)=>b[1]+b[2]+b[3]-a[1]-a[2]-a[3]).map(([n,...x])=>radek([n||'Bez přezdívky',...x])).join('')}</table>`:''}`}
function tBalicky(){const d=data(),i=me??t,ma=balicekH(i).id,m=mist(level(d.xp).l),moje_=d.bal.filter(b=>!!b.o==host());
const blok=(b,vl)=>{const s=d.b[b.id],ok=!vl||platny(b);return`<section class="${b.id==ma?'ted':''}"><h2>${esc(b.n)}${b.id==ma?' <small>vybraný</small>':''}</h2><p>${souhrn(b.d)}${s?`. Výhry ${s[0]}, prohry ${s[1]}, remízy ${s[2]}`:''}</p>${b.id!=ma&&ok?tlac('Hrát s\u00a0ním','hrat',`data-i="${b.id}"`):''} ${vl?`${tlac('Upravit','upravit',`data-i="${b.id}"`)} ${tlac('Smazat','smazat',`data-i="${b.id}"`)}`:moje_.length<m?tlac('Zkopírovat a\u00a0upravit','kopie',`data-i="${b.id}"`):''}</section>`};
return`<p>${me==null&&!naWebu()?`<b>${host()?'Sbírka a balíčky hosta (hráč 2)':'Tvoje sbírka a balíčky (hráč 1)'}.</b> `:''}Balíček má 20 karet: 5 uhlí, 5 hrdinů a\u00a010 dílů. Od stejného dílu nejvýš 2 kusy, zbraní nejvýš ${ZBRANI}. Hodnoty karet jsou pro všechny stejné.</p><div class="pr-b">${Object.entries(SADY).map(([id,b])=>blok({id,...b})).join('')}${moje_.map(b=>blok(b,true)).join('')}${moje_.length<m?`<section><h2>Nový balíček</h2><p>Vlastní balíčky ${moje_.length} z\u00a0${m}.</p>${tlac('Sestavit','novy')}</section>`:''}</div>`}
const pocty=d=>DILY.map(k=>[k,d.filter(x=>x==k).length]).filter(x=>x[1]),souhrn=d=>pocty(d).map(([k,n])=>nb(E[k][0])+(n>1?`\u00a0${n}×`:'')).join(', ');
let zal='zbrane',vaha=0,hledat='';
const bezHacku=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ma=k=>vlastni(sedadlo(),k),strop=k=>Math.min(STEJNYCH,ma(k));
const ZAL={zbrane:['Zbraně',()=>DILY.filter(k=>E[k][3]&&ma(k))],moduly:['Moduly',()=>DILY.filter(k=>!E[k][3]&&ma(k))],hrdinove:['Hrdinové',()=>HRDINOVE.filter(ma)]};
function editor(){const b=edit,z=zbrani(b.d),chyb=[b.d.length!=DILU&&`díly ${b.d.length} z\u00a0${DILU}`,b.h.length!=HRDINU&&`hrdinové ${b.h.length} z\u00a0${HRDINU}`,!jmeno(b.n)&&'chybí název'].filter(Boolean);
const hr=zal=='hrdinove',seznam=ZAL[zal][1]().filter(k=>hr||!vaha||E[k][1]==vaha);
const karta_=k=>{const n=hr?+b.h.includes(k):b.d.filter(x=>x==k).length,plno=hr?!n&&b.h.length>=HRDINU:n>=strop(k)||b.d.length>=DILU||E[k][3]&&z>=ZBRANI;
return`<div class="pr-k" data-n="${esc(bezHacku(E[k][0]))}"><div class="c ${n?'je':plno?'neni':''}" data-k="${k}" data-f="" data-a="${hr?'hrdina':plno?'':'pridej'}" data-i="${k}" ${obrazek(k)}>${popE(k)}${!hr?`<span class="pr-v">máš ${ma(k)}</span>`:''}${n&&!hr?`<span class="pr-n">${n}×</span>`:''}</div>${hr?tlac(n?'Odebrat':'Přidat','hrdina',`data-i="${k}" ${plno?'disabled':''}`):`<div>${tlac('−','uber',`data-i="${k}" aria-label="Ubrat ${E[k][0]}" ${n?'':'disabled'}`)}<b>${n}</b>${tlac('+','pridej',`data-i="${k}" aria-label="Přidat ${E[k][0]}" ${plno?'disabled':''}`)}</div>`}</div>`};
const radek=(k,n,a)=>tlac(`${n>1?n+'× ':''}${esc(E[k][0])} ✕`,a,`data-i="${k}" title="Odebrat"`);
return`<div class="pr-ed"><form class="pr-jm"><label>Název <input maxlength="14" autocomplete="off" data-j="nazev" value="${esc(b.n)}"></label></form>
<p role="status"><b>Díly ${b.d.length}/${DILU}</b> · zbraně ${z}/${ZBRANI} · <b>hrdinové ${b.h.length}/${HRDINU}</b> · průměrná váha ${b.d.length?(b.d.reduce((s,k)=>s+E[k][1],0)/b.d.length).toFixed(1).replace('.',','):'–'}</p>
${tlac(chyb.length?`Uložit (${chyb.join(', ')})`:'Uložit a\u00a0hrát s\u00a0ním','uloz',chyb.length?'disabled':'')} ${tlac('Doplnit náhodně','nahodne')} ${tlac('Vyprázdnit','prazdny')} ${tlac('Zahodit změny','zahod')}
<div class="pr-vyb">${pocty(b.d).map(([k,n])=>radek(k,n,'uber')).join('')}${b.h.map(k=>radek(k,1,'hrdina')).join('')}</div>
<div class="pr-f">${Object.entries(ZAL).map(([k,v])=>tlac(`${v[0]} (${v[1]().length})`,'zal',`data-i="${k}" ${k==zal?'aria-pressed="true"':''}`)).join('')}
${hr?'':'<span>Váha</span>'+[0,...new Set(DILY.filter(ma).map(k=>E[k][1]))].sort((a,b)=>a-b).map(v=>tlac(v||'vše','vaha',`data-i="${v}" ${v==vaha?'aria-pressed="true"':''}`)).join('')}
<input type="search" data-j="hledat" placeholder="Hledat název" value="${esc(hledat)}"></div></div>
<p class="pr-m">Klepnutí na kartu ji přidá, pravé tlačítko ji zvětší.</p><div class="pr-g">${seznam.map(karta_).join('')}</div>`}
function filtruj(){const q=bezHacku(hledat);okno.querySelectorAll('.pr-k').forEach(e=>e.hidden=!e.dataset.n.includes(q))}
function nahodne(){const h=HRDINOVE.filter(k=>ma(k)&&!edit.h.includes(k)).sort(()=>Math.random()-.5);edit.h.push(...h.slice(0,HRDINU-edit.h.length));
while(edit.d.length<DILU){const m=DILY.filter(k=>edit.d.filter(x=>x==k).length<strop(k)&&(!E[k][3]||zbrani(edit.d)<ZBRANI));edit.d.push(m[Math.random()*m.length|0])}}
function klik(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=b.dataset.i,d=data(),kopie_=(n,x)=>({id:R(6),n,d:[...x.d],h:[...(x.h||hrd(me??t))],...(host()?{o:1}:{})});
const vymaz=()=>{const j=edit.d.indexOf(i);if(j>=0)edit.d.splice(j,1)};
({export:doSouboru,import:zeSouboru,vratit,zavri,booster,odpoj,zaloz:zalozKod,zrus:zrusKod,kod(){ukazKod=true;kresliO()},profil(){karta=a;edit=null;kresliO()},stat(){karta=a;edit=null;kresliO()},balicky(){karta=a;edit=null;kresliO()},
hrat(){vyber(i)},upravit(){edit=structuredClone(d.bal.find(b=>b.id==i));kresliO();okno.scrollTop=0},kopie(){edit=kopie_(SADY[i].n+' 2',SADY[i]);kresliO();okno.scrollTop=0},novy(){edit=kopie_('Můj balíček',{d:[]});kresliO();okno.scrollTop=0},
smazat(){if(confirm('Smazat tenhle balíček?'))zmen({t:'pryc',i})},zahod(){edit=null;kresliO()},uber(){vymaz();kresliO()},pridej(){edit.d.push(i);kresliO()},hrdina(){edit.h=edit.h.includes(i)?edit.h.filter(k=>k!=i):edit.h.length<HRDINU?[...edit.h,i]:edit.h;kresliO()},
zal(){zal=i;kresliO()},vaha(){vaha=+i;kresliO()},nahodne(){nahodne();kresliO()},prazdny(){edit.d=[];edit.h=[];kresliO()},
uloz(){const x={...edit,n:jmeno(edit.n)};if(!platny(x))return;edit=null;zmen({t:'bal',b:x});vyber(x.id);kresliO()}})[a]?.()}
function pis(e){if(e.target.dataset.j=='hledat'){hledat=e.target.value;filtruj();return}if(e.target.dataset.j=='nazev'&&edit)edit.n=e.target.value}
function zapisJmeno(e){const k=e.target.dataset.j,j=jmeno(e.target.value);if(k=='nazev'){if(edit){edit.n=j;kresliO()}}else if(k&&k!='hledat'){e.target.value=j;zmen(k=='jm'?{t:'jm',j}:{t:'mech',k,j})}}
addEventListener('keydown',e=>{if(e.key=='Escape'&&okno&&!e.defaultPrevented){e.stopImmediatePropagation();zavri()}},true);
addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
const css=document.createElement('style');css.textContent=`#pr{position:fixed;inset:0;z-index:25;overflow:auto;background:#0e0c0a;font-size:17px;line-height:1.45;user-select:text;-webkit-user-select:text}
#pr button,#pf button{width:auto;font-size:1em;padding:.4em .9em;border-radius:3px;margin:.2em .2em .2em 0}#pr h2{font-size:1.35em;margin:1.4em 0 .4em}#pr p{margin:.5em 0;max-width:44em}
.pr-hl{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;gap:12px;padding:12px max(16px,calc(50% - 600px));background:#0e0c0a;border-bottom:2px solid #b89b5e66}#pr nav [aria-current]{background:#ffd46b}
.pr-t{max-width:1200px;margin:auto;padding:12px 16px 60px;box-sizing:border-box}#pr .pr-m{color:#a89c80;font-size:15px}
#pr input{font:inherit;padding:.35em .5em;background:#1d1914;color:#f4ecd8;border:2px solid #b89b5e;border-radius:3px;max-width:100%;box-sizing:border-box}#pr-kod input{width:15em}#pr td input{padding:.1em .4em;width:10em}#pr code{font:800 1.3em monospace;letter-spacing:.05em}
.pr-xp{height:14px;max-width:44em;background:#3a342a;border-radius:7px;overflow:hidden}.pr-xp i{display:block;height:100%;background:#ffc233}
#pr table{border-collapse:collapse;font-variant-numeric:tabular-nums;display:block;overflow-x:auto}#pr th,#pr td{text-align:left;padding:.3em 1.4em .3em 0;border-bottom:1px solid #b89b5e44;white-space:nowrap}#pr th{color:#b89b5e;font-weight:400}
.pr-b{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}.pr-b section{background:#1a1612;border-radius:6px;padding:14px 16px;border:2px solid #0000}.pr-b .ted{border-color:#ffc233}#pr .pr-b h2{margin:0}.pr-b small{font-size:.7em;color:#ffc233}
.pr-ed{position:sticky;top:62px;z-index:1;background:#0e0c0a;padding:6px 0 10px;border-bottom:2px solid #b89b5e44}.pr-ed form,.pr-ed p{display:inline-block;margin:.2em 1.2em .2em 0!important}
.pr-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.pr-k{text-align:center}.pr-k .c{cursor:default}.pr-k .neni{filter:brightness(.45)}.pr-k .pop{font-size:14px;line-height:16px}.pr-k .pop b{font-size:15px}.pr-k>div+div{display:flex;justify-content:center;align-items:center;gap:12px}.pr-k>div+div button{min-width:44px}
.srm{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:8px}.srm>*{position:absolute;translate:-50% -50%}.srm>u{background:center/100% 100% no-repeat;opacity:.9;filter:grayscale(.7) drop-shadow(0 1px 0 #c9bda5aa)}.srm>b{aspect-ratio:1.25;border-radius:3px;border:1px solid #1c1712;opacity:.8;background:radial-gradient(circle at 12% 15%,#c9bda5 0 5%,#0000 7%),radial-gradient(circle at 88% 15%,#c9bda5 0 5%,#0000 7%),radial-gradient(circle at 12% 85%,#c9bda5 0 5%,#0000 7%),radial-gradient(circle at 88% 85%,#c9bda5 0 5%,#0000 7%),linear-gradient(135deg,#6e675c,#453f37 60%,#2f2a25);box-shadow:0 1px 3px #000a}.ram{position:absolute;inset:-2px;border:7px solid;border-radius:10px;pointer-events:none;box-shadow:inset 0 0 0 1px #000a}.ram.h1{border-color:#a9713f #7a4d28 #63401f #8d5c32}.ram.h2{border-color:#dfe3e6 #8f979c #747c81 #b9c0c4}.ram.h3{border-color:#ffe08a #b8862b #94691c #e2b64c}`;css.textContent+=`.pr-g{margin-top:8px}.pr-k[hidden]{display:none}#pr .pr-k .c{cursor:pointer;position:relative}#pr .pr-k .je{outline:4px solid #ffc233}.pr-v{position:absolute;top:4px;left:4px;background:#14110ee8;border-radius:10px;padding:0 7px;font-size:13px}.pr-n{position:absolute;top:4px;right:4px;background:#ffc233;color:#17130f;font-weight:800;border-radius:12px;padding:1px 8px}.pr-vyb{display:flex;flex-wrap:wrap;max-height:5.6em;overflow:auto}#pr .pr-vyb button{font-size:.8em}.pr-f{display:flex;flex-wrap:wrap;align-items:center;gap:4px}#pr .pr-f [aria-pressed]{background:#ffd46b}`;document.head.append(css);
/** Tlačítko u hry na jednom PC; po síti je profil v úvodu. */
function tlacitko(){const b=document.createElement('button');b.textContent='Profil';b.onclick=()=>otevri();$('#mu').append(b)}
nacti();
return{balicek,vizitka,konec,poHre,booster,otevri,tlacitko,prouzek,data,sbirka:()=>data().sb,pridej:k=>zmen({t:'sb',k}),esc,sync,_:{level,zkusenosti,zmen,platny,pouzij,novy,stav:()=>(nacti(),u)}}
})();
