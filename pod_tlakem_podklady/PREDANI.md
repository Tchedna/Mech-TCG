# Pod tlakem: sloučené předání (29. 12. 2026)
Claude: přečti tohle, PRAVIDLA.md a PLAN.md (jak funguje síť, nasazení, deník), mluv česky. Režimy: KONCEPT / PROTOTYP / BUILD / BRAINSTORM. Art je na prvním místě.

## Jeden společný zdroj
Platí složka `pod_tlakem_podklady/` na https://github.com/Tchedna/Mech-TCG (větev main). Nahrazuje všechny zipy. Před prací vždy stáhnout poslední stav, po práci nahrát zpátky.
Autor pracuje ve dvou chatech (efekty / zbytek).
Upravovat jen zdroj.html, assets/, data/ a online/ a pak `python build.py` -> hra.html (dva u jednoho PC) + web/ (hra přes internet). Otevírání boosteru je teď součást obou, balicek.html už nevzniká.
prehled_foilu.html je samostatná zkušební stránka (generována jednorázově, build.py ji nepřegeneruje).
Než začne druhý chat pracovat, stáhnout mu poslední stav z GitHubu; na stejném souboru nepracovat souběžně. Zipy v kořeni repozitáře jsou staré, nepoužívat.

## Co bylo sloučeno (PROTOTYP, čeká na otestování)
- Z efektové větve: pravidla, útoky, videa, zvuky, poškození.
- Z druhé větve: nový Popraskaný led, holo H7 + H8 s galerií, nové otevírání balíčku (balicek.html).
- Ověřeno jen načtení bez chyb v Chromiu. Celá partie a otevření balíčku neproklikány.

## Přehled fólií (uhlí U1 + komisařka v korzetu)
Bez, Cosmos, Reverse, Tinsel, Ice (= led), Lepty (= Zlaté lepty), Holo (snímky H8).
- Tinsel: svislé proužky za postavou, ze starého nepoužitého vzoru v kódu; ve hře už je (karta Epic v boosteru), čeká na hodnocení autora.
- Masky pro U1 a korzet vytvořeny automaticky (GrabCut + hrany), mohou mít nepřesné okraje.
- Holo H8 je ve hře vedené jako „Kapitánka“; H3 Komisařka má ve hře dál kabát.
- Stříbrný a Galaxie v přehledu nejsou (autor je nejmenoval), ve hře zůstávají.

## Otevřené
- Kam patří Ice, Galaxie, Cosmos v raritách; návrh šancí a pity („Manometr“, koncept, neschválen).
- H7 a H8 nemají schopnosti a nejsou v balíčcích hráčů.
- Dráp a pila: čekají na schválení.

## Úprava přehledu fólií (PROTOTYP, čeká na hodnocení; hra beze změny)
- Základní art korzetové komisařky (Kapitánky): assets/H8-zaklad.webp, z autorova easter_egg.png. Opice MÁ BÝT pod podpatkem, a to v každém úhlu.
- „Holo z klipu“: stávající snímky H8 to nedrží (kamera obíhá, opice se odsouvá). Potřeba nový CapCut klip.
- „Holo z originálu“: hloubkový posun z originálu, kontakt drží.
- Tinsel = vodorovné proužky (jako v reálu). Reverse = fólie jen na pozadí a lemu, vzor ozubených kol. Reliéf = nová textured fólie.
- Galaxy je podle autora nejlepší fólie (nejvyšší rarita).
- Nové fólie jsou WebGL shader jen v prehled_foilu.html; do hry se zapojí až po schválení.

## Autorovo hodnocení přehledu (29. 12.)
- Cosmos a Reverse fungují (v ostrých náklonech posíleny, v přehledu). Reliéf, Ice, Lepty dobré. Galaxy super. Tinsel zatím nehodnocen.
- Holo z originálu (hloubkový posun) ZAMÍTNUTO a odstraněno. Starý klip H8 neodpovídá artu: správné holo Kapitánky zatím NEEXISTUJE, čeká na nový CapCut klip (opice pod podpatkem ve všech snímcích).

## Tinsel a holo (29. 12., čeká na hodnocení)
- Tinsel byl moc slabý: má to být vzácná, bombastická fólie (nad Cosmos a Reverse). Zesílen v přehledu.
- Holo Kapitánky: autorovi se na starém klipu moc líbí otočení téměř do profilu a plasticita. Nový klip to má mít, s opicí pod botou. Obrázek pro CapCut: kapitanka_pro_capcut.png.

## Kapitánka: nový výřez a holo (29. 12., PROTOTYP, čeká na hodnocení)
- Vybrán výřez s průhledným pozadím (Untitled image (4).png): sedí pixelově na art, odříznut jen vršek čepice opice. Uložen jako assets/H8-vyrez.png.
- Maska pozadí H8 v prehled_foilu.html = výřez + opice (GrabCut). Maska „Lepty“ (LP) beze změny.
- Holo H8: 48 snímků z klipu „Silent 75-degree orbit“ (data/holo_H8.js, holo_nahledy.js, prehled). Podpatek zůstává na čepici (zkontrolováno 12 snímků). Ve vyšších úhlech se ale podrážka zvednuté boty vznáší nad mechem.
- Snímky mají vodoznak CapCut vlevo nahoře: potřeba export bez něj.

## Nové podklady (zatím nezapojené, zdroje drží autor v Holo_sada.zip)
- Nový hrdina: děda s havranem a kráčejícím mechem (art, černý výřez, klip „Frozen statue camera arc“).
- Nový hrdina: zrzka v kabátu s páskou s červeným křížem (art, zelené pozadí, klip „Frozen diorama 5_7 final“).
- Harpunářka (H7, už ve hře): art s kancem-mechem, zelené pozadí, klip „Frozen diorama 5_7“.
- Chybí: jména, schopnosti, rarita obou nových hrdinů.

## Holo (29. 12., PROTOTYP, čeká na hodnocení)
- holo_prehled.html (mimo zip, kvůli velikosti): přehled H1, H7, H8, U1, DEDA, ZDRAV; skládá se z data/holo_*.js.
- Logo CapCut odstraněno inpaintingem z klipů H8, U1, DEDA, ZDRAV (data/holo_*.js). Stejně postupovat u dalších klipů.
- Uhlí: klip „Furnace scene, leftward orbit“, výřez Untitled_image__3_.png (vozík na bílém; zatím nezapojen).
- U1, DEDA, ZDRAV nejsou v galerii hry, jen v holo_prehled.html.
- Autor chce, aby se u Kapitánky nehýbal kabát: nutný nový klip (v postprodukci neřešeno), prompt dostal v chatu.
- Klip zdravotnice je spíš nájezd kamery než oblet.

## Oprava sloučené verze (29. 12., efektový chat)
- Sloučením se ztratila definice `HOLE`: po prvním poškození nešel útok (bez efektů i zvuků). Doplněno do zdroj.html.
- Doplněno druhé kolo úprav efektů (dráp 2 trhliny, buchar a pěst, stupně zničení, Reverse, stopy na figuře).
- Po každém sloučení vyzkoušet útok KLIKNUTÍM na už poškozeného mecha.

## Booster a síť (29. 12., PROTOTYP, čeká na hodnocení)
- Před první hrou otevře booster každý hráč, po hře vítěz. Karty zůstávají v prohlížeči. Obsah a pořadí 6 karet je v data/booster.js.
- Fólie nahradí stejnou základní kartu, balíček má pořád 20. Když je karta v balíčku víckrát (uhlí, Pěst, Kulomet), nese jedna fólie jen jednu kopii. Když jich hráč na stejnou kartu má víc, platí nejvzácnější.
- Bez boosteru nemá žádná karta fólii ani holo. Přepínač fólií při zvětšení a tlačítko Holo karty jsou jen v hra.html, po síti ne.
- Reverse, Tinsel a Reliéf jsou do hry převzaté z prehled_foilu.html beze změny shaderu. Tinsel autor ještě nehodnotil.
- Tajná karta je na webu vždy holo Veterán, nebo uhlí. Další se přidá do seznamu HOLO v data/booster.js (potřebuje data/holo_<karta>.js a náhled v holo_nahledy.js).
- Díly do balíčku si vybírá hráč (30. 12.). Fólie na kartu, kterou balíček nemá, čeká ve sbírce.
- Online je propojené: soupeř vidí útoky, poškození i fólie. Soupeřova ruka je zakrytá, ale v datech pořád je.
- Během animace nejde klikat na stůl. Dřív šlo tlačítkem Ukončit tah přeskočit soupeře.

## Pravidla, chat a záznam partií (29. 12., odpoledne)
- Vyhrává se na 6 bodů (dřív 4). Hangár má nejvýš 6 bodů, takže je většinou potřeba zničit všechny soupeřovy mechy.
- Když hráč nemůže nic zahrát (spálit, přidat, líznout, vystřelit ani narazit), tah po chvíli skončí sám. Od druhého tahu přitom natlakuje +2.
- Po síti je chat: tlačítko vpravo nahoře nebo Enter, Escape zavře.
- Text na stole nejde označit myší, v chatu a u odkazu pro soupeře ano.
- Partie po síti se ukládají, přehled je na https://mucker.cz/games/pod-tlakem/hry.php (bez jmen, IP adres, karet v ruce a chatu).

## Velká aktualizace (29. 12. večer): bývalá zkušební verze je hlavní
Zed ji 29. 12. povýšil na hlavní: běží na https://mucker.cz/games/pod-tlakem/ a je na GitHubu (main). Předchozí hlavní verze je commit 15db684. Jména a hodnoty označené níž jako návrh může autor dál měnit.
- Noví hrdinové: H7 Sersej (co zbude po zničení dílu, projde do trupu, pancíř platí), H9 Zdravotnice (když mech padne, hrdinové se vrátí do ruky), H10 CGJ, děda s havranem (na začátku tahu vybírá jednu ze dvou vrchních karet, fáze `havran`), H11 Vlkař (náraz ignoruje pancíř).
- Nový mech: M7 Zvon, 2 body, trup 13, pancíř 1, nosnost 9 (když padne, soupeř ztratí všechnu páru).
- Jména a schopnosti Vlkaře a Zvonu navrhl Claude, autor je ještě neviděl.
- Kapitánka (H8, korzet) NENÍ hotová, proto ve hře, v boosterech ani v galerii není. Původní návrh (2 výbavy za tah) už nemá smysl, vykládat se teď smí bez omezení; vymyslet jí jinou schopnost. Její podklady v assets/ a data/ zůstaly.
- Každý si před hrou vybere 5 z 9 hrdinů, výchozí je původní pětka. Výběr se pamatuje v prohlížeči. Balíček se rozdá až po potvrzení hangáru.
- Zdravotnice a CGJ padají v boosteru jen v tajném slotu jako holo (HOLO v data/booster.js). Sersej, Vlkař a Zvon holo nemají, padají v ostatních slotech.
- Obrázky: Sersej je žena s parní puškou a damanem (`H7-e4728f12.webp`, nahradila ženu s harpunou a obrněným zvířetem). Staré holo Sersej (`data/holo_H7.js`) ukazuje původní postavu, proto se nepoužívá, nové dodá autor. Základní art Zdravotnice a CGJ je 25. snímek jejich hola (600x840), lepší rozlišení dodá autor.
- Rudé hvězdy jsou zkusmo pryč: Komisařka (čepice), Čepel (rameno), Zdravotnice (baret a mech, i ve všech 48 snímcích hola), Kapitánka (čepice v H8-zaklad a H8-vyrez, ve starém holu H8 zůstaly). Dvouhlavý orel na mechovi Zdravotnice a železný kříž Vlkaře zůstávají.
- Červený kříž na pásce Zdravotnice je přebarvený na zelený, znak je chráněný zákonem.
- Soubory holo_DEDA.js a holo_ZDRAV.js se jmenují holo_H10.js a holo_H9.js.
- Zbraň namontovaná v tomhle tahu ještě nestřílí (zadal Zed 29. 12.). Díl si pamatuje tah montáže v `od`, rozhoduje `strili()` ve zdroj.html. Náraz to neomezuje.
- Mechanička (H5) opravuje trup mecha o 2, když hráč neútočí (zadal autor 29. 12.).
- Vykládat jde za tah tolik dílů a hrdinů, kolik dovolí pára a nosnost (zadal Zed 29. 12.), rozhoduje `can()`. Uhlí nebo spálení zůstává jedno za tah.
- Čtyřdělo (Z5, poškození 6): dokud ho má hráč namontované, soupeři v přetlaku stoupne riziko výbuchu o 25 % (9 párů 50 %, 10 párů 75 %), počítá `riziko()`. Kartu vybral Claude, zadání bylo „zkusmo“.
- Vyváženost (zadal Zed 29. 12., návrhy 1 až 3 z PLAN.md): na zbraň z minulého soupeřova tahu nejde mířit (`kryta()`, hlídá ji i `shoot()`); Rotační kulomet má bonus páry jako ostatní zbraně, Parní buchar bere 1 páru, Čtyřdělo má poškození 6, Kulomet v hangáru a Pěst 5; druhý hráč začíná s +2 párami a kartou navíc. Popisky „zásahy po 2“ u kulometů zmizely, s novými čísly neplatily.
- Mechintoš (M22, zadal Zed 29. 12., hodnoty a schopnost navrhl Claude): 2 body, trup 14, pancíř 1, nosnost 9. Když mu vybuchne kotel, dostane stejně i soupeř (`boom()`, k přehrání `ev.y`). Vypadá jako první Macintosh, záměrně bez loga Applu.
- Sundání dílu nebo hrdiny stojí 1 páru (zadal Zed 29. 12., ať si hráč rozmyslí, co nasadí), `unmount()`. Karta jde do odhozu jako dřív.
- Prázdný balíček zůstane prázdný (zadal Zed 29. 12.), odhoz se zpátky nemíchá: `draw()`, `lizne()`. Dřív se po dolíznutí zamíchal celý odhoz.
- Rez (schválil Zed 29. 12.): když oběma dojde balíček i ruka, ztratí mech na tahu na konci tahu 1 trup, rozhoduje `rez()`, k přehrání `ev.z`. Pojistku 10 tahů a zákaz opravy Mechaničkou přidal Claude, bez nich se partie dál zasekávaly. Rotační kulomet má kvůli prázdným balíčkům poškození 7.
- Nápověda nad stolem nabízí jen to, co opravdu jde. Dřív psala „spálit nebo líznout“, i když na líznutí nebyla pára.
- Opravené schopnosti: Kosec dává v červené zóně +1 i při nárazu; po pádu Zvonu má střelec 0 páry, i když mu zároveň vybuchne kotel.
- Hudba: `hudba.py` skládá 90 s smyčku do `assets/hudba.mp3` (není to nahrávka). Hraje po prvním kliku ve hře, vypnutí se pamatuje (`podtlakem:ticho`), vlastní vybraná hudba má přednost.
- Rozložení stolu: horní část končí na 540, ruka začíná na 566. Rozměry jsou na třech místech: `side()` a `pos()` ve zdroj.html, `misto()` v data/efekty.js. Ruku umisťuje `mistoRuky()`.
- Zvuky hrdinů při nasazení (`EFEKTY.hlasy` v data/efekty.js): Veterán kocour, Komisařka bič, Topič kanec, Mechanička sova, Dělostřelkyně medvěd, Sersej daman, CGJ havran, Vlkař vlci, Zdravotnice tlukot srdce. Počítá je `zvuky.py` do `assets/z-*.mp3`, nejsou to nahrávky; skutečnou nahrávku stačí dát pod stejné jméno. Od 29. 12. večer jsou havran, medvěd, kanec (prase), bič a srdce sestříhané nahrávky z Wikimedia Commons (`nahravky/`, autoři a licence v `zdroje.json`, u CC BY je uvádí `online/karty.html`). Sova a vlk se autorům líbí, zůstávají. Kočka a daman čekají na nahrávku.
- Čtrnáct nových mechů z autorova release `mechovePROmucker`: M8 až M21, ve hře „Mech 1“ až „Mech 14“. Jména doplní autor, čísla sedí se seznamem karet. Hodnoty a schopnosti navrhl Claude, jsou v `const M` ve zdroj.html. Z pěti obrázků je odstraněná značka Ai.
- Pravidla, která se kvůli nim počítají na jednom místě: `riziko()` (výbuch), `cenaN()` a `jdeN()` (náraz), `cenaL()` (líznutí).
- Seznam karet v PDF: `pod-tlakem-karty.pdf` vedle `karty.html`, vyrábí ho `C:\tools\pod-tlakem\testy\pdf-karty.js` po `build.py`; po změně karet udělat znovu a zvednout `?v=` v `online/karty.html`.
- Seznam karet: `online/karty.html`, `build.py` do něj vloží data ze zdroj.html, takže sedí s hrou. https://mucker.cz/games/pod-tlakem/karty.html
- Efekty navíc (experiment): celé v `data/efekty.js`, ladí se v `EFEKTY` nahoře. Jen kreslí: porovnávají stav stolu před tahem a po něm, pravidla ani síť nemění, oba hráči vidí totéž. Vypínají se tlačítkem Efekty nebo `?fx=0`, při nastavení „omezit pohyb“ jsou vypnuté samy. Když počítač nestíhá, uberou rozlišení a částice.
- Co efekty umí: počasí na bojišti podle pozadí (déšť, sníh, mlha, bouřka), tlakové vlny, nástup mecha pádem, díly na řetězech a svařování, hořící uhlí, zpomalení a najetí kamery při velkém zásahu, rozpad mecha i dílu na střepy z jeho obrázku, výhra a prohra.
- Kouř, zkrat a oheň na poškozených kartách se kreslí ze tří sdílených videí (`ozivPlatna` ve zdroj.html). Dřív běželo až 22 videí naráz a hra na 3440x1440 spadla z 60 na 30 snímků.
- Simulace po přidání mechů (88 000 partií, dva styly hráče): noví mechové za 3 body 53 až 64 % výher, za 2 body 42 až 57 %, za 1 bod 45 až 49 %. Původní: Koloss 56 až 74 %, Stará bába 60 %, ostatní 44 až 51 %. Hrdinové 46 až 54 %.
- Po každém nasazení dají oba hráči F5, jinak může mít každý jiná pravidla.

## Zkušební verze 30. 12. (je hlavní, na mucker.cz/games/pod-tlakem/)
- Zadal Zed 30. 12.: hra proti počítači, čitelné karty v ruce, hodnoty v hangáru, vypínatelný Poslední vzdor. Předchozí hlavní verze je značka `web-hlavni-2026-12-29`.
- Počítač je `data/bot.js`. Ve hře ho značí `bot` (obtížnost), `zaBota` (právě táhne) a `ticho` (zkouší tahy nanečisto, nic se nekreslí).
- Vzdor: `maVzdor()` a `vzdorZ()` ve zdroj.html, volba se přenáší v `P[0].vz`. Že ho dostane jen prohrávající, vyšlo z měření (PLAN.md).
- Popisky karet dělají `popM()` a `popE()`. „Montáž“ je pára za namontování, „výstřel“ pára za ránu; dřív se obojí jmenovalo pára. Karty v ruce se zvětší, když je pod stolem místo (`KW`).

## Opravené obrázky (29. 12.)
- M4 (Poskok): pryč logo Lumina, čmáranice vedle něj a zbytek rámečku nahoře, i ve vrstvě pro fólii Lepty. Zůstává starší rozmazané místo u paty stromu.
- Z11 (Hrudní plát): pryč napodobený podpis.
- Autor ověří, jestli Lumina dovoluje obrázek používat bez loga.

## Chybí
- Holo Kapitánky čeká na nový klip.
- Střela z děla a kulometu je zase kreslený proužek, i-strela.webp se nepoužívá. Nejspíš se ztratila při slučování jako HOLE.
