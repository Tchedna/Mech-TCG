// Testy karet a pravidel: co je napsané na kartě proti tomu, co hra udělá. Spouští se ve stránce hra.html (viz spust.js).
window.testKaret=()=>{
const chyby=[];let n=0;const ok=(co,mam,chci)=>{n++;if(JSON.stringify(mam)!==JSON.stringify(chci))chyby.push(`${co}: je ${JSON.stringify(mam)}, má být ${JSON.stringify(chci)}`)};
const nahoda=Math.random,uloz=[me,ticho,bot,divak];me=null;ticho=true;bot='';
const mech=(k,o={})=>({k,hp:M[k][2],max:M[k][2],st:5,heroes:[],saved:false,...o,parts:(o.parts||[]).map(p=>typeof p=='string'?{k:p,c:p,hp:E[p][2]}:{c:p.k,hp:E[p.k][2],...p})});
// A je na tahu, B soupeř. Výchozí tah 6, náhoda 0,999 (nevybuchne nic, co není jisté).
const stav=(a,b,o={})=>{Math.random=()=>o.rnd??.999;P=[0,1].map(()=>({d:['Z2','Z2b','Z6','Z7'],hand:['Z12','Z13','Z5','Z1'],bin:[],hg:['M8'],m:null,pts:0,s:{u:0,pa:0,m:{o:[0]}},coal:false,drew:false}));P[0].vz=o.vz?1:0;P[0].m=a;P[1].m=b;t=0;turn=o.turn??6;first=0;phase='play';log=[];tg='trup';sel=null;ev=null};
const A=()=>P[0].m,B=()=>P[1].m;
// Cíl bez pancíře a schopností: Pavouk (pancíř 0). Mířím j-tou zbraní na v, vrací ztrátu cíle.
const rana=(a,b,j=0,v='trup',o)=>{stav(a,b,o);const m=B(),x=v=='trup'?m:m.parts[v],h=x.hp;tg=v;shoot(j);return h-x.hp};
const terc=(o={})=>mech('M27',{hp:60,max:60,...o});
const dil=(k='Z8',hp=60)=>({k,hp});

// --- zbraně: základ, cena, vedlejší účinek. Pára = přesně cena, bonus podle stupně páry.
const st=s=>s>=9?3:s>=7?2:s>=4?1:0;
for(const k of DILY.filter(k=>E[k][3])){const[jm,,,dmg,cena,text='']=E[k],s=Math.max(cena,3),bon=st(s)*(/Bonus páry dvojnásobný/.test(text)?2:1);
const trup=dmg+bon+(/Do trupu \+1/.test(text)?1:0);ok(jm+' do trupu',rana(mech('M5',{st:s,parts:[k]}),terc()),trup);ok(jm+' cena výstřelu',A().st>=0?s-cena:null,P[0].m.st);
const proti=+(text.match(/Proti dílům \+(\d)/)||[])[1]||0,dv=/Proti dílům dvojnásob/.test(text)?2:1;
ok(jm+' do dílu',rana(mech('M5',{st:s,parts:[k]}),terc({parts:[dil()]}),0,0),(dmg+bon+proti)*dv);
// pancíř 3 (Koloss)
ok(jm+' proti pancíři',rana(mech('M5',{st:s,parts:[k]}),mech('M1',{hp:60,max:60})),/Ignoruje pancíř/.test(text)?trup:Math.max(0,trup-3));
ok(jm+' poškozená −1',rana(mech('M5',{st:s,parts:[{k,hp:1}]}),terc()),trup-1);
const beru=+(text.match(/Soupeř ztratí (\d) pár/)||[])[1]||0,davam=+(text.match(/Soupeři přidá (\d) pár/)||[])[1]||0;
rana(mech('M5',{st:s,parts:[k]}),terc({st:3}));ok(jm+' pára soupeře',P[1].m.st,3-beru+davam+2);// +2 za začátek jeho tahu
// stupně páry
for(const x of[4,7,9])if(x>=cena)ok(`${jm} s ${x} párami`,rana(mech('M5',{st:x,parts:[k]}),terc()),dmg+st(x)*(k=='Z24'?2:1)+(/Do trupu \+1/.test(text)?1:0));
// čerstvá zbraň soupeře a vlastní zbraň z tohoto tahu
ok(jm+' na čerstvou zbraň',rana(mech('M5',{st:s,parts:[k]}),terc({parts:[{k:'Z2',hp:60,od:5}]}),0,0)>0,/čerstvou/.test(text));
ok(jm+' ve svém tahu montáže',rana(mech('M5',{st:s,parts:[{k,od:6}]}),terc()),0);
// totéž klikáním: má stůl nabídnout cíl?
stav(mech('M5',{st:s,parts:[k]}),terc({parts:[{k:'Z2',hp:9,od:5}]}));sel=0;ok(jm+' stůl nabízí čerstvou zbraň',/aim\(0\)/.test(side(1)),/čerstvou/.test(text));}
stav(mech('M5'),mech('M5'));for(const k of DILY){P[0].m=mech('M1',{st:9});P[0].hand=[k];P[0].coal=true;play(0);ok(E[k][0]+' cena montáže',9-A().st,E[k][1]>3?2:1);ok(E[k][0]+' na stole',A().parts.map(x=>x.k),[k])}

// --- ostatní díly
ok('Čtyřdělo riziko 9',(stav(mech('M5',{st:9}),mech('M5',{parts:['Z5']})),riziko(A())),.5);ok('Čtyřdělo riziko 10',(A().st=10,riziko(A())),.75);
for(const[s,r]of[[8,0],[9,.25],[10,.5],[11,1]])ok('riziko '+s,(stav(mech('M5',{st:s}),mech('M5')),riziko(A())),r);
for(const[k,o]of[['Z3',1],['Z10',2],['Z30',2]])ok(E[k][0],armor(mech('M5',{parts:[k]})),1+o);
const zac=(m,o={},b=mech('M5'))=>{stav(m,b);Object.assign(P[0],o);P[0].coal=P[0].drew=true;const h=P[0].hand.length,s=A().st;begin();return[P[0].hand.length-h,A().st-s,P[0].coal,P[0].drew]};
ok('začátek tahu',zac(mech('M5')),[1,2,false,false]);ok('Pomocný kotel',zac(mech('M5',{parts:['Z8']}))[1],3);ok('Velký kotel',zac(mech('M5',{parts:['Z31']}))[1],4);ok('Topič',zac(mech('M5',{heroes:['H4']}))[1],3);
ok('Koloss pára',zac(mech('M1'))[1],1);ok('Vánice',zac(mech('M5'),{},mech('M17'))[1],1);ok('Vánice proti Kolossovi',zac(mech('M1'),{},mech('M17'))[1],1);
const R=n=>({hand:Array(n).fill('U1')});ok('Zásobní skříň 1 karta',zac(mech('M5',{parts:['Z37']}),R(1))[0],2);ok('Zásobní skříň 2 karty',zac(mech('M5',{parts:['Z37']}),R(2))[0],1);
ok('Mlynář 2 karty',zac(mech('M20'),R(2))[0],2);ok('Mlynář 3 karty',zac(mech('M20'),R(3))[0],1);ok('Mlynář a skříň, 1 karta',zac(mech('M20',{parts:['Z37']}),R(1))[0],3);
const pal=(m,karta)=>{stav(m,mech('M5'));P[0].hand=[karta];const s=A().st;karta=='U1'?play(0):burn(0);return A().st-s};
ok('Uhlí',pal(mech('M5'),'U1'),3);ok('Slon uhlí',pal(mech('M9'),'U1'),4);ok('Topeniště uhlí',pal(mech('M5',{parts:['Z32']}),'U1'),4);ok('Spálení',pal(mech('M5'),'Z2'),1);ok('Polní kotel',pal(mech('M5',{parts:['Z33']}),'Z2'),2);ok('Polní kotel zápis',/\+2 páry/.test(log[0]),true);
stav(mech('M5'),mech('M5'));P[0].hand=['U1','U1b'];play(0);play(0);ok('uhlí jen jednou',P[0].hand.length,1);
const li=m=>{stav(m,mech('M5'));const s=A().st,h=P[0].hand.length;whistle();const r=[P[0].hand.length-h,s-A().st];whistle();ok('líznout jen jednou',P[0].hand.length-h,r[0]);return r};
ok('Líznutí',li(mech('M5')),[1,2]);ok('Parník',li(mech('M19')),[1,1]);ok('Rozvodný blok',li(mech('M5',{parts:['Z38']})),[1,1]);ok('Holubník',li(mech('M5',{parts:['Z42']})),[2,2]);
stav(mech('M5'),mech('M5'));P[0].hand=['Z11'];play(0);ok('Hrudní plát',[A().hp,A().max],[15,15]);unmount('Z11',0);ok('Hrudní plát sundání',[A().hp,A().max,A().st],[11,11,3]);
stav(mech('M5'),mech('M5'));P[0].hand=['Z40'];play(0);ok('Siréna',B().st,3);
const klid=m=>{stav(m,mech('M5'));A().hp-=5;const h=A().hp;end(false);return P[0].m.hp-h};ok('Mechanička',klid(mech('M5',{heroes:['H5']})),2);ok('Polní kuchyně',klid(mech('M5',{parts:['Z41']})),1);ok('Bez opravy',klid(mech('M5')),0);
stav(mech('M5',{st:4,hp:5,heroes:['H5'],parts:['Z41']}),terc());natlakuj();ok('Oprava při natlakování',P[0].m.hp,8);stav(mech('M5',{st:4,hp:5,heroes:['H5'],parts:['Z41','Z2']}),terc());shoot(1);ok('Při útoku se neopravuje',P[0].m.hp,5);
const vyb=(m,b=mech('M5'),r=0)=>{stav(m,b,{rnd:r});A().st=11;const h=A().hp,hb=B().hp;end(false);return[h-(P[0].m?.hp??0),P[0].m?.st,hb-(P[1].m?.hp??0)]};
ok('Výbuch',vyb(mech('M5')),[4,3,0]);ok('Stará bába výbuch',vyb(mech('M3')),[2,3,0]);ok('Přetlakový ventil',vyb(mech('M5',{parts:['Z34']})),[2,3,0]);ok('Veterán',vyb(mech('M5',{heroes:['H1']})),[0,5,0]);ok('Mechintoš',vyb(mech('M22')),[4,3,4]);ok('Mechintoš s Veteránem',vyb(mech('M22',{heroes:['H1']})),[0,5,0]);
stav(mech('M5',{st:11,heroes:['H1'],saved:true}),mech('M5'));end(false);ok('Veterán jen jednou',P[0].m.hp,7);
ok('Samovar',(stav(mech('M13',{st:9}),mech('M5')),[riziko(A()),(A().st=10,riziko(A())),(A().st=11,riziko(A())),(A().st=12,riziko(A()))]),[0,.25,.5,1]);ok('Tlaková nádrž',(stav(mech('M5',{st:9,parts:['Z35']}),mech('M5')),riziko(A())),0);
ok('Litý plát chrání ostatní',rana(mech('M5',{st:3,parts:['Z2']}),terc({parts:['Z39',dil()]}),0,1),4);ok('Litý plát sebe ne',rana(mech('M5',{st:3,parts:['Z2']}),terc({parts:['Z39']}),0,0),5);
stav(mech('M5',{st:3,parts:['Z2']}),mech('M27',{hp:1,parts:['Z43']}));shoot(0);ok('Kaple',[P[1].m?.hp,P[1].m?.parts.length,P[0].pts],[1,0,0]);

// --- náraz
const nar=(a,b=terc(),v='trup')=>{const d=rana(a,b,-1,v);return[d,P[0].m?P[0].m.st:null]};
ok('Náraz',nar(mech('M5')),[2,4]);ok('Čepel',nar(mech('M6')),[3,4]);ok('Žnec',nar(mech('M25')),[4,3]);ok('Silák',nar(mech('M18')),[2,5]);ok('Pevnost',nar(mech('M24')),[0,5]);ok('Parní motor',nar(mech('M5',{parts:['Z36']})),[4,4]);
for(const k of Object.keys(M))ok(M[k][0]+' létá',nar(mech('M5'),mech(k,{hp:60,max:60}))[1]==5,/Létá/.test(M[k][5]));
ok('Vlkař',nar(mech('M5',{heroes:['H11']}),mech('M1',{hp:60}))[0],2);ok('Náraz bez Vlkaře do pancíře 3',nar(mech('M5'),mech('M1',{hp:60}))[0],0);
rana(mech('M15'),terc(),-1);ok('Hákovník',B().st,5-2+2);
stav(mech('M29'),terc({parts:[dil()]}));shoot(-1);ok('Šógun na trup',[60-B().hp,60-B().parts[0].hp],[2,2]);stav(mech('M29'),terc({parts:[dil()]}));tg=0;shoot(-1);ok('Šógun na díl',[60-B().hp,60-B().parts[0].hp],[2,2]);
stav(mech('M5',{st:3,parts:['Z29']}),terc({parts:[dil()]}));shoot(0);ok('Salvová baterie',[60-B().hp,60-B().parts[0].hp],[5,5]);

// --- mechové a hrdinové při střelbě (Pěst 5, pára 3)
const pest=(k,o={},b=terc(),v='trup')=>rana(mech(k,{st:3,parts:['Z2'],...o}),b,0,v),zbr=(k,z,b=terc(),v='trup',o={})=>rana(mech(k,{st:4,parts:[z],...o}),b,0,v);
ok('Čáp celý',pest('M8'),6);ok('Čáp poškozený',pest('M8',{hp:9}),5);ok('Kosec v 9',pest('M2',{st:9}),9);ok('Kosec v 8',pest('M2',{st:8}),7);
ok('Dřevorubec díl',pest('M14',{},terc({parts:[dil()]}),0),6);ok('Dřevorubec trup',pest('M14'),5);ok('Brodič',pest('M5',{},mech('M11',{parts:[dil()]}),0),4);
ok('Dělostřelkyně díl',pest('M5',{heroes:['H6']},terc({parts:[dil()]}),0),6);ok('Dělostřelkyně trup',pest('M5',{heroes:['H6']}),5);ok('Komisařka 3',pest('M5',{heroes:['H3']}),6);ok('Komisařka 7',pest('M5',{st:7,heroes:['H3']}),8);
const DELA=/děl|railgun|salvová|kanón|kulomet|čtyřdělo|dvojdělo|hmoždíř|moždíř|trojhlaveň|trojice|dvojče/i;
for(const k of DILY.filter(k=>E[k][3])){const z=E[k][3]+1+(k=='Z24'?1:0)+(/Do trupu/.test(E[k][5]||'')?1:0),c=(m,o)=>zbr(m,k,terc(),'trup',o)-z;
ok('Devítka '+E[k][0],c('M26')==2,/kulomet/i.test(E[k][0])||k=='Z27');
ok('Houfnice '+E[k][0],c('M10')==1,DELA.test(E[k][0]));
ok('Samurajka '+E[k][0],c('M5',{heroes:['H12']})==1,/^(Parní kosa|Dráp|.*pila|Ledová řetězovka|Parní srp)$/.test(E[k][0]));
ok('Baterie cena '+E[k][0],(rana(mech('M23',{st:4,parts:[k]}),terc()),4-P[0].m.st),E[k][4]>=3?E[k][4]-1:E[k][4])}
for(const k of['M12','M17','M20','M21'])ok('Protiletecké dvojče na '+M[k][0],zbr('M5','Z16',mech(k,{hp:60})),4+1+3-M[k][3]);ok('Protiletecké dvojče na zem',zbr('M5','Z16'),5);
stav(mech('M16',{st:3,parts:['Z2']}),terc({parts:['Z42']}));tg=0;shoot(0);ok('Šroťák',P[0].m.st,3);
stav(mech('M5',{st:3,parts:['Z2'],heroes:['H7']}),terc({parts:[dil('Z8',2)]}));tg=0;shoot(0);ok('Sersej',60-B().hp,3);stav(mech('M5',{st:3,parts:['Z2'],heroes:['H7']}),mech('M27',{parts:[dil('Z10',2)]}));tg=0;shoot(0);ok('Sersej a pancíř dílu',10-B().hp,1);
stav(mech('M5',{st:3,parts:['Z2']}),mech('M27',{hp:1,heroes:['H9','H4'],parts:['Z8']}));const r0=P[1].hand.length;P[1].hg=['M8'];shoot(0);ok('Zdravotnice',[P[1].hand.length-r0,P[1].bin],[2,['Z8']]);
stav(mech('M5',{st:9,parts:['Z2']}),mech('M7',{hp:1}));shoot(0);ok('Zvon',P[0].m.st,0);
stav(mech('M27',{st:0,parts:['Z8']}),mech('M5'));ok('Pavouk tlačítko při 0 páře',/class="off"[^>]*disabled/.test(side(0)),false);unmount('Z8',0);ok('Pavouk',[A().st,A().parts.length],[0,0]);
stav(mech('M28',{st:5}),mech('M5'));P[0].hand=['Z8'];play(0);ok('Poutník',A().parts[0].hp,6);ok('Poutník ukazuje životy',/6\/6/.test(side(0)),true);
ok('Poutník poškozená zbraň (4 z 9)',rana(mech('M28',{st:3,parts:[{k:'Z2',hp:4}]}),terc()),4);
stav(mech('M23',{parts:['Z5']}),mech('M5'));ok('Baterie ukazuje cenu výstřelu',/výstřel 2/.test(side(0)),true);
stav(mech('M21',{parts:['Z2']}),terc({parts:[{k:'Z2',hp:60,od:5}]}));sel=0;ok('Světlonoš stůl nabízí čerstvou zbraň',/aim\(0\)/.test(side(1)),true);tg=0;shoot(0);ok('Světlonoš',B().parts[0].hp<60,true);
stav(mech('M21'),mech('M5'));P[1].hand=['Z13'];ok('Světlonoš neukazuje soupeřovu ruku',/data-k="Z13"/.test(side(1)),false);
stav(mech('M5'),mech('M5'));P[0].m.heroes=['H10'];P[0].hand=[];begin();const w=[...P[0].vyb];ok('CGJ dvě karty',[phase,w.length],['havran',2]);vezmi(1);ok('CGJ výběr',[P[0].hand[0],P[0].d[0],phase],[w[1],w[0],'play']);
// nasazení
const nas=(k,b=mech('M5'))=>{stav(null,b);P[0].hg=[k];phase='deploy';const h=P[0].hand.length;deploy(k);return[A().st-(k=='M1'?1:2),P[0].hand.length-h-1,P[1].m.st]};
ok('nasazení',nas('M8'),[2,0,5]);ok('Poskok',nas('M4'),[4,0,5]);ok('Dělník',nas('M5'),[2,1,5]);ok('Bitevní člun',nas('M30'),[2,0,3]);
for(const f of[0,1]){stav(null,null);phase='first';turn=1;first=t=f;P[f].hg=['M30'];P[1-f].hg=['M8'];deploy('M30');deploy('M8');ok(`Bitevní člun jako první mech, ${f?'druhé':'první'} místo`,P[1-f].m.st,2)}

// --- dva stejné díly
for(const k of DILY){stav(mech('M1',{st:9,parts:[k]}),mech('M5'));P[0].hand=[k+'b'];kresliStul();ok('upozornění na druhý kus '+E[k][0],/účinek se nesčítá/.test(document.getElementById('h').innerHTML),!['Z11','Z40','Z43'].includes(k)&&(!E[k][3]||k=='Z5'))}
ok('dva Pancéřové díly',armor(mech('M5',{parts:['Z10','Z10']})),3);ok('dva kotle',zac(mech('M5',{parts:['Z8','Z8']}))[1],3);
// --- pravidla kolem
stav(mech('M5',{st:1,parts:['Z2']}),terc());shoot(0);ok('bez páry se nestřílí',[P[1].m.hp,P[0].m.st,turn],[60,1,6]);
stav(mech('M5',{st:3,parts:['Z29']}),mech('M27',{hp:3,max:14,parts:[{k:'Z11',hp:1}]}));shoot(0);ok('smrtelná rána, která zničí i Hrudní plát',[P[1].m,P[0].pts],[null,1]);
stav(mech('M29',{st:3}),mech('M27',{hp:2,max:14,parts:[{k:'Z11',hp:1}]}));shoot(-1);ok('totéž nárazem Šóguna',P[1].m,null);
stav(mech('M5',{st:3,parts:['Z2']}),mech('M27',{hp:1}));P[1].hg=[];shoot(0);ok('výhra bez mechů',[phase,vitez()],['over',0]);
stav(mech('M5',{st:3,parts:['Z2']}),mech('M27',{hp:1}));P[0].pts=5;shoot(0);ok('výhra na 6 bodů',[phase,vitez()],['over',0]);
stav(mech('M22',{hp:2,st:11}),mech('M27',{hp:2}));P[0].hg=[];P[1].hg=[];end(false);ok('oba padnou = remíza',vitez(),2);
stav(mech('M5',{hp:5}),mech('M5'));for(const p of P){p.d=[];p.hand=[]}end(false);ok('rez',P[0].m.hp,4);
// Odpočet v panelu: slíbený tah se musí shodovat s tahem, kdy rez opravdu začne.
stav(mech('M5'),mech('M5'));for(const p of P)p.d=[];{const cti=()=>+(mid().match(/rez začne nejpozději za&nbsp;(\d+)/)||[])[1],slib=[];let zacalo=0;for(let i=0;i<30&&!zacalo;i++){const tah=turn;slib.push(tah+cti());A().st=B().st=0;end(false);if(A().hp+B().hp<22)zacalo=tah}slib.pop();ok('odpočet do rzi',[...new Set(slib)],[zacalo]);ok('po začátku rzi odpočet zmizí',[cti()>0,/mech rezaví/.test(mid())],[false,true])}
for(const[bd,t]of[[5,'9&nbsp;tahů'],[0,'4&nbsp;tahy'],[-3,'1&nbsp;tah']]){stav(mech('M5'),mech('M5'));for(const p of P){p.d=[];p.bd=bd}ok('odpočet '+t,mid().includes(`za&nbsp;${t}.`),true)}
stav(mech('M5'),mech('M5'));P[0].d=[];ok('odpočet jen po dojití obou balíčků',/rez začne/.test(mid()),false);
stav(null,mech('M5'),{vz:1});P[0].hg=['M8'];P[1].pts=2;P[0].bin=['Z28','Z13','Z12b'];phase='deploy';deploy('M8');ok('Poslední vzdor',[A().parts.map(x=>x.k),P[0].bin,strili(A().parts[0])],[['Z28'],['Z13','Z12b'],true]);
stav(mech('M5'),mech('M5'),{turn:1});shoot(-1);ok('v prvním tahu se neútočí',[turn,B().hp],[1,11]);natlakuj();ok('ani netlakuje',A().st,5);
stav(mech('M8',{st:9,heroes:['H1','H3','H4'],parts:['Z2']}),mech('M5'));P[0].hand=['Z2'];ok('nosnost',can('Z2'),false);ok('nosnost lehčí',can('Z3'),true);
Math.random=nahoda;[me,ticho,bot,divak]=uloz;return{n,chyby}};
