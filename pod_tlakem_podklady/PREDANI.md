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
- Tajná karta je zatím vždy holo Veterán, nebo uhlí. Další se přidá do seznamu HOLO v data/booster.js (potřebuje data/holo_<karta>.js a náhled v holo_nahledy.js).
- Balíčky hráče 1 a 2 se liší v 5 kartách. Fólie na kartu, kterou balíček nemá, čeká ve sbírce.
- Online je propojené: soupeř vidí útoky, poškození i fólie. Soupeřova ruka je zakrytá, ale v datech pořád je.
- Během animace nejde klikat na stůl. Dřív šlo tlačítkem Ukončit tah přeskočit soupeře.

## Pravidla, chat a záznam partií (29. 12., odpoledne)
- Vyhrává se na 6 bodů (dřív 4). Hangár má nejvýš 6 bodů, takže je většinou potřeba zničit všechny soupeřovy mechy.
- Když hráč nemůže nic zahrát (spálit, přidat, líznout, vystřelit ani narazit), tah po chvíli skončí sám. Od druhého tahu přitom natlakuje +2.
- Po síti je chat: tlačítko vpravo nahoře nebo Enter, Escape zavře.
- Text na stole nejde označit myší, v chatu a u odkazu pro soupeře ano.
- Partie po síti se ukládají, přehled je na https://mucker.cz/games/pod-tlakem/hry.php (bez jmen, IP adres, karet v ruce a chatu).

## Návrh nových hrdinů (29. 12., KONCEPT, čeká na schválení autorem, ve hře není)
- Kapitánka: můžeš přidat 2 výbavy za tah (opice s klíčem montuje za ni).
- Harpunářka: co zbude po zničení dílu, projde do trupu, pancíř platí.
- Zdravotnice (zrzka): když mech padne, hrdinové se ti vrátí do ruky. Červený kříž na rukávu přebarvit, znak je chráněný zákonem.
- Havranář (děda s havranem): na začátku tahu si vyber jednu ze dvou vrchních karet.
- Simulace: všichni čtyři vycházejí zhruba stejně silní jako dnešní hrdinové. Moc silné byly Harpunářka, která pancíř ignoruje, a Zdravotnice s opravou trupu +1 za tah (68 až 76 % výher).
- K rozhodnutí: hrdinů by bylo 9 a míst v balíčku je 5. Doporučení: každý si před hrou vybere 5 z 9, na výběr mají všichni stejné.

## Opravené obrázky (29. 12.)
- M4 (Poskok): pryč logo Lumina, čmáranice vedle něj a zbytek rámečku nahoře, i ve vrstvě pro fólii Lepty. Zůstává starší rozmazané místo u paty stromu.
- Z11 (Hrudní plát): pryč napodobený podpis.
- Autor ověří, jestli Lumina dovoluje obrázek používat bez loga.

## Chybí
- Holo Kapitánky čeká na nový klip.
- Střela z děla a kulometu je zase kreslený proužek, i-strela.webp se nepoužívá. Nejspíš se ztratila při slučování jako HOLE.
