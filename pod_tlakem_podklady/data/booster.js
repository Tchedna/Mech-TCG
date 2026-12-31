// Rarity, startovní sada a losování boosteru. Čísla šancí se ladí tady.
const HOLO=['H1','H7','H9','H10','U1'];
const RARITA={L:'H1 H3 M29 M11 Z28 Z23 Z31 Z43'.split(' '),
E:'M1 M10 M23 M24 M26 M30 Z14 Z15 Z24 Z44 Z50 Z21 Z29 Z39 Z40 H7 H10'.split(' '),
R:'M3 M7 M12 M13 M17 M19 M21 M22 M28 Z1 Z5 Z9 Z13 Z18 Z25 Z27 Z46 Z48 Z49 Z51 Z30 Z36 Z35 Z42 H9'.split(' ')};
const NAZEV_R={B:'Basic',R:'Rare',E:'Epic',L:'Legendary'};
const START=Object.fromEntries([...'M2 M4 M5 M6 M8 M9 M14 M15 H4 H5 H6 H11 H12'.split(' ').map(k=>[k,1]),...'Z2 Z4 Z6 Z7 Z12 Z3 Z10 Z11 Z8'.split(' ').map(k=>[k,2])]);
const PITY=10,HOLO_SANCE=1/25;
// šance na booster, od nejvzácnější; první zásah v řadě platí pro jednu fólii daného stupně
const FOLIE=[[['gal','tin'],1/20],[['led','tns'],1/8],[['cos','rev','rel'],1/3]];
const UHLI_FOLIE=[[['hol'],1/200],[['gal','tin'],1/100],[['led','tns'],1/40],[['cos','rev','rel'],1/15]];
const PORADI=['cos','rev','rel','tns','led','tin','gal','hol'];
const rarita=k=>Object.keys(RARITA).find(r=>RARITA[r].includes(k))||'B';
const maxKusu=k=>k[0]=='Z'?2:1;
/** Jeden booster. vse: všechny karty kromě uhlí, pocet(k): kolik jich hráč má, sucho: boostery bez legendary. */
function losujBooster(vse,pocet,sucho,R=Math.random){
const nah=a=>a[R()*a.length|0],ven=[];
const karta=r=>{const vsechny=vse.filter(k=>rarita(k)==r&&!ven.some(c=>c.k==k)),chybi=vsechny.filter(k=>pocet(k)<maxKusu(k));return nah(chybi.length?chybi:vsechny)};
for(const r of['B','B','B','R'])ven.push({k:karta(r),f:''});
const x=R(),r=sucho>=PITY-1||x<.12?'L':x<.38?'E':'R';ven.push({k:karta(r),f:''});
for(const[f,p]of FOLIE)if(R()<p){const volne=ven.filter(c=>!c.f);if(volne.length)nah(volne).f=nah(f)}
// holo má jen pár karet, proto nahradí poslední kartu (legendary z pojistky zůstane)
if(R()<HOLO_SANCE){const i=r=='L'?3:4;ven[i]={k:nah(HOLO.filter(k=>k!='U1'&&!ven.some(c=>c.k==k))),f:'hol'}}
for(const[f,p]of UHLI_FOLIE)if(R()<p){ven.push({k:'U1',f:nah(f)});break}
return ven.map(c=>{const q=rarita(c.k);return{...c,r:q,t:c.f=='hol'||q=='L'?2:q=='E'||['gal','tin'].includes(c.f)?1:0}})}
