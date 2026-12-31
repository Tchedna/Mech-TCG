// Náhodné partie se všemi kartami a po každé akci kontrola, že stav dává smysl. klikani() totéž přes skutečná tlačítka na stole.
window.kontrolaStavu=()=>{const ch=[];P.forEach((p,i)=>{const m=p.m,v=[...p.d,...p.hand,...p.bin,...(p.vyb||[]),...(m?[...m.heroes,...m.parts.map(x=>x.c)]:[])];
if(phase!='pick'&&(v.length!=20||new Set(v).size!=20))ch.push(`karet ${v.length}, různých ${new Set(v).size}`);if(!m)return;
if(!(m.hp>0))ch.push('mech bez trupu zůstal stát');if(m.hp>m.max)ch.push('trup nad maximem');if(m.max!=M[m.k][2]+4*m.parts.filter(x=>x.k=='Z11').length)ch.push('maximum trupu nesedí');
if(!(m.st>=0)||!Number.isInteger(m.st))ch.push('pára '+m.st);if(load(m)>M[m.k][4])ch.push('přes nosnost');if(m.parts.some(x=>!(x.hp>0)))ch.push('zničený díl zůstal');if(p.pts>8||p.hg.includes(m.k))ch.push('hangár nebo body')});
if(phase=='play'&&!P[t].m)ch.push('na tahu bez mecha');return ch};
const novaP=n=>{first=n%2;P=[0,1].map(()=>({d:[],hand:[],bin:[],hg:[],m:null,pts:0,s:{u:0,pa:0,m:{o:[0]}}}));P[0].vz=n>>1&1;t=first;turn=1;phase='pick';log=[];sel=ev=null;tg='trup'};
window.partie=async ms=>{const o={partii:0,akci:0,nedohrano:0,nejdelsi:0,chyby:{}},od=performance.now(),uloz=[me,bot];me=null;
const pis=(s,a)=>{const q=s+(a?' po '+a[0]:'');o.chyby[q]=(o.chyby[q]||0)+1};
while(performance.now()-od<ms){Bot.nanecisto(()=>{try{novaP(o.partii);bot='mechanik';for(let q=0;q<2;q++)Bot.proved(Bot.naplanujHned({sum:.08,ms:0})[0]);bot='';
for(let g=0;g<600&&phase!='over';g++)for(const a of Bot.naplanujHned({sum:.5,ms:0})){if(phase=='over')break;
if(phase=='play'&&Math.random()<.04&&P[t].m.parts.length){const j=Math.random()*P[t].m.parts.length|0;unmount(P[t].m.parts[j].k,j);kontrolaStavu().forEach(s=>pis(s,['sundání']))}
Bot.proved(a);o.akci++;kontrolaStavu().forEach(s=>pis(s,a))}
if(phase!='over')o.nedohrano++;o.nejdelsi=Math.max(o.nejdelsi,turn)}catch(e){pis('JS: '+e.message)}});o.partii++;if(o.partii%20==0)await new Promise(r=>setTimeout(r))}[me,bot]=uloz;return o};
window.klikani=async ms=>{for(const k in A)A[k]='data:,';document.getElementById('g').style.display='none';const o={partii:0,kliku:0,chyby:{}},od=performance.now();me=null;bot='';efekt=(e,c)=>c();hraje=()=>true;const pis=s=>o.chyby[s]=(o.chyby[s]||0)+1;
const zak=/init\(|location|Profil|vyhra|prepniVzdor/,R=a=>a[Math.random()*a.length|0];const plna=[...Object.keys(M),...Object.keys(E)].filter(k=>k!='U1').flatMap(k=>[[k,''],[k,'']]);sbirka=()=>plna;
while(performance.now()-od<ms){novaP(o.partii++);render();for(let g=0;g<900&&phase!='over'&&performance.now()-od<ms;g++){
if(phase=='pick'){nahodnyHangar();P[t].h=mix([...HRDINOVE]).slice(0,HRDINU);do P[t].b=mix([...DILY,...DILY]).slice(0,DILU);while(!platneDily(P[t].b));confirmPick();continue}
let q=[...document.querySelectorAll('#g [onclick]:not([disabled])')].filter(x=>x.getAttribute('onclick')&&!zak.test(x.getAttribute('onclick')));const cile=q.filter(x=>/aim/.test(x.getAttribute('onclick')));
// stůl musí nabízet přesně to, co pravidla dovolí
if(sel!=null&&P[1-t].m){const w=sel<0?null:P[t].m.parts[sel],ma=P[1-t].m.parts.map((x,j)=>chran(w,x)?-1:j).filter(j=>j>=0).join(),je=cile.map(x=>x.getAttribute('onclick').match(/aim\((\d+)\)/)?.[1]).filter(Boolean).join();if(ma!=je)pis('cíle na stole nesedí s pravidly');if(Math.random()<.8)q=cile}
else if(Math.random()<.75)q=q.filter(x=>!/end\(|unmount/.test(x.getAttribute('onclick')))||q;if(!q.length)q=[...document.querySelectorAll('#g [onclick="end(false)"]')];if(!q.length){pis('není na co kliknout: '+phase);break}
const c=R(q),co=c.getAttribute('onclick');const pred=JSON.stringify([t,turn]);try{c.click()}catch(e){pis('JS: '+e.message)}o.kliku++;kontrolaStavu().forEach(s=>pis(s+' po '+co.replace(/\d+|'.*'/g,'')));if(o.kliku%40==0)await new Promise(r=>setTimeout(r))}}return o};
