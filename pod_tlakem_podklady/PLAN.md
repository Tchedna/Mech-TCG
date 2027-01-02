# Pod tlakem

Karetní souboj parních mechů 1v1. Web: https://mucker.cz/games/pod-tlakem/ (neveřejně: noindex, není v přehledu her).

**Drží se jen jedna verze (Zed 30. 12. 2026):** hlavní adresa a větev `main`. Adresa `pod-tlakem-test` na ni přesměrovává (`.htaccess` na serveru, není v repu). Před větší změnou označit stav webu značkou v gitu.

## Kde co je
- `zdroj.html` je jediný zdroj hry a pravidel (čísla karet v objektech M a E), `assets/` jeho podklady. `me` = null u jednoho PC, 0/1 po síti.
- `data/`: `booster.js` (obsah boosteru), `balicek.js` (otevírání), `holo_*.js` (snímky, načítají se až při použití). Stav výtvarných věcí je v `PREDANI.md`.
- `data/bot.js`: soupeř počítač (Učeň, Mechanik, Velitel). Hraje stejnými funkcemi jako člověk, při přemýšlení počítá na kopii hry (`nanecisto()`).
- `data/profil.js`: přezdívka, statistiky, level, hodnosti mechů a stavba balíčku, okno i ukládání. Pravidla balíčku (`platneDily`, `SADY`) jsou v `zdroj.html`.
- `online/profil.php`: profily uložené pod přenosovým kódem ve složce `profily/` na serveru.
- `online/`: `online.js` (klient), `api.php` (místnosti), `lobby.html` (úvod a pozvánka), `.htaccess`, `og.jpg`.
- `python build.py` vytvoří `hra.html` (dva u jednoho PC) a `web/` (hra přes internet). `web/` a `hra.html` neupravovat ručně.

## Jak funguje síť
- Tah počítá prohlížeč hráče na tahu a pošle celý stav, server hlídá sedadla, pořadí a revizi, druhý čeká dlouhým dotazem (20 s).
- Místnosti jsou JSON v temp složce serveru, bez tahu zaniknou po 3 dnech. Místo u stolu drží token v localStorage, takže přežije reload i zavření karty. Zkoušet sám se sebou jde jen s anonymním oknem.
- Stav obsahuje i soupeřovu ruku a balíčky. Na stole vidět není, ale kdo umí vývojářské nástroje, najde ji.

## Nasazení
1. `python build.py`
2. Nahrát změněné soubory z `web/` na server s PHP 8.1+, `index.html` vždy zvlášť a poslední. Přístup k FTP je v `ftpsync.json`, ten do gitu nepatří.

## Testy a nahrávání (mimo repozitář)
`C:\tools\pod-tlakem\` na Zedově PC, postup v tamním `README.md`: `nahraj.sh` (nahrání a kontrola proti webu), `testy/` (celá partie po síti, karty proti textům, překrývání, simulace vyváženosti).

## Vyváženost (změřeno 29. 12. 2026; body 1 až 3 jsou ve hře)
Simulace s novým vykládáním, rozumný hráč. Skuteční hráči hrají kratší partie (dvě zkušební 27 a 34 tahů), takže čísla brát jako směr, ne jako přesnou předpověď. Body 1 a 2 patří k sobě: samotný bod 1 dá hráči 2 výhru v 65 % partií, samotný bod 2 v 38 %. Před úpravami měl hráč 2 49 %, po všech třech 54 %, začínající 49 %, čerstvá zbraň aspoň jednou vystřelí v 87 % (dřív 14 %), partie má obvykle 34 tahů (dřív 55).
1. HOTOVO. Na zbraň, která ještě nemůže střílet, nejde mířit: aspoň jednou vystřelí 86 % vyložených zbraní místo 14 %, partie 36 tahů místo 54, nedohraných 0 místo 6 %. Úprava `skryt`.
2. HOTOVO. Rotační kulomet: bonus páry +1 místo +2 za stupeň, Parní buchar bere 1 páru, Čtyřdělo 6 poškození, Kulomet v hangáru a Pěst 5: hráč 2 vyhrává 54 % místo 65 %. Úprava `karty3`, měřená společně s bodem 1.
3. HOTOVO. Druhý hráč na začátku +2 páry a karta navíc místo +1 páry: začínající vyhrává 49 % místo 56 %. Úprava `start`.
Po zákazu míchání odhozu (29. 12., měřeno až po bodech 1 až 3): hráč 2 vyhrává 44 % místo 54 %, začínající 52 %, balíček je prázdný ve 45 % tahů, partie 32 tahů, výbuchů 1,8 na partii místo 0,4. Asi 1 partie ze 700 se zasekla. VYŘEŠENO 29. 12.: rez (`rez()`) a Rotační kulomet s poškozením 7. Teď hráč 2 vyhrává 51 % (rozumný hráč) a 48 % (náhodný), začínající 52 %, zaseknutých 0 ze 138 000, partie 31 tahů.
   Kdo první přijde o mecha a má další, vyhraje 30 %; férový závod ze stavu 2:3 na mechy by dal 31 %, ve skutečných partiích 2 ze 7. Zkoušeno pomoci prohrávajícímu: +3 páry a 2 karty 33 %, zachráněné díly z vraku 33 %, +3 trup novému mechovi 40 % (ale hráč 2 klesne na 41 %). Nic z toho ve hře není.
4. NEUDĚLÁNO. Mechové: trojbodoví (Koloss, Mech 4, Mech 6) jsou nejsilnější, Kosec, Poskok a Mech 10 nejslabší; samotná změna trupu to srovná jen částečně. Úprava `mechy1`.
5. Zamítnuto měřením: dva výstřely za tah, na druhý skoro nikdy není pára.

## Testovací verze (30. 12. 2026, je hlavní)
Hra proti počítači, popisky na kartách v ruce i v hangáru, bublina s celým textem po najetí myší, náhodní mechové a Poslední vzdor.
- Síla počítače (posazení losované): Mechanik porazí Učně v 84 % partií, Velitel Mechanika v 79 z 80. Velitel přemýšlí 0,45 s na tah, čísla výš jsou s 0,06 s.
- Poslední vzdor, jak často vyhraje ten, kdo první zničí mecha: bez něj 68 %, se vzdorem 53 % (dva Mechanici, přes 16 000 partií na variantu). Dva Velitelé: bez něj 70 %, se vzdorem 60 % (kolem 200 partií, ±7 %).
- Začínající vyhrává 55 % bez vzdoru a 48 % se vzdorem (Mechanici). Partie se prodlouží z 35 na 40 tahů.
- Zamítnuto měřením: vzdor pro oba hráče (69 %, žádná změna) a vzdor jednou za partii (63 %, u Velitelů 67 %).
- Riziko: slabého mecha se může vyplatit obětovat schválně. Sledovat při hraní; pojistka by byla dát vzdor až od ztráty 2 bodů.
- Partie proti počítači se neukládají na server, drží je prohlížeč (`podtlakem:partie`, `zapis()` a `pokracuj()` v `data/bot.js`) a po obnovení stránky jdou dohrát z úvodu. Ukládá se před animací, takže obnovením nejde opakovat výstřel. Totéž platí pro hru dvou lidí u jednoho PC. Výhra dá booster stejně jako proti člověku.

- Návrat k verzi před Bradkovým test-8: značka `web-hlavni-2026-12-30-obnova`, stejný postup jako níž, nahrát celou složku `data/`, `hry.php` a nakonec `index.html`. Staré sbírky v prohlížečích zůstaly.
- Návrat k verzi s profilem, ale bez obnovení partie a šrámů: značka `web-hlavni-2026-12-30-profil`, stejný postup, nahrát `data/profil.js`, `data/bot.js` a nakonec `index.html`.
- Návrat k verzi před profilem: značka `web-hlavni-2026-12-30`, stejný postup, nahrát `api.php`, `data/bot.js` a nakonec `index.html`. Složku `profily/` na serveru nechat.
- Návrat k verzi z 29. 12.: značka `web-hlavni-2026-12-29`. `git switch --detach web-hlavni-2026-12-29`, `python build.py`, na `/www/games/pod-tlakem/` nahrát `karty.html` a nakonec `index.html`. Značka `web-test-2026-12-29` je tatáž hra s popiskem zkušební verze.

## Profil a balíčky (30. 12. 2026, je na webu)
- Profil je v prohlížeči (`podtlakem:profil`). Na server jde, až když si hráč vytvoří přenosový kód. Soubor se jmenuje podle otisku kódu, kód sám na serveru není. Limity: 512 kB na profil, 5000 profilů, 60 nových za hodinu.
- Změny se ukládají jako fronta operací s vlastním číslem, takže výpadek sítě nic neztratí a partie se nezapočítá dvakrát. Souběh dvou počítačů hlídá revize (409 a nové sloučení).
- Zkušenosti: 50 za dohranou partii, +50 za výhru, +25 za remízu. Učeň × 0,5, Mechanik × 1, Velitel × 1,5, člověk × 2. První level stojí 200, každý další o 50 víc. Partie dvou lidí u jednoho PC se nepočítají.
- Mech dostane hodnost a rám po 5, 15 a 40 bitvách, od první hodnosti i jméno, které vidí soupeř. S hodností přibývají šrámy a záplaty na obrázku (`sramy()` v `zdroj.html`), jen vzhled.
- Balíčky, rozumný hráč (Mechanik), se vzdorem: Kladivo proti Kulometům 50 % (20 704 partií). Původní pevné balíčky měly 58 %, proto mají Kulomety druhý Rotační kulomet místo Kotoučové pily.
- Nejvýš 7 zbraní: bez omezení porazil nejsilnější nalezený balíček Kladivo v 69 % partií. S omezením vyhraje nejsilnější nalezený (`Z10 Z11 Z13 Z2 Z2 Z3 Z5 Z6 Z6 Z7`) 57 až 58 % proti oběma hotovým. Hledal to jednoduchý hráč, silnější složení může existovat.
- Složení balíčků se ukládá do záznamu partie (`bl` v první fázi), aby šlo ladit podle skutečných her.
- Výsledky počítá prohlížeč hráče, kdo umí vývojářské nástroje, může si zkušenosti připsat. Level nic silnějšího nedává, takže to nevadí.
- Zatím ne: tažení, turnaje a začátek s omezenými kartami v nich (zadal Zed 30. 12., návrh má v poznámkách).

## Verze test-8 od Bradka (31. 12. 2026, je hlavní)
Podklad je `Pod_Tlakem31_12_2026.zip`, popis v `PREDANI_nove_karty.md` a `NAHRANI_NA_WEB.md`. Vychází z hlavní verze z 30. 12., nic z ní nechybí. Test-8 přidává proti test-7 jen sbírku hosta do souboru (`data/profil.js`). Na hlavní adresu nahráno na Zedův pokyn.
- `build.py`: hola se berou podle seznamu `HOLO` v `data/booster.js`, ne podle obsahu `data/`, jinak by se na web dostala i nepoužitá.
- Síla sbírky, Mechanik proti Mechanikovi se vzdorem: startovní sada porazí náhodný balíček ze všech karet jen v 13 % partií (180 partií, 95% interval zhruba 9 až 19 %). Startovní proti startovní 55 % pro hráče 1 (160 partií), plná proti plné 54 % (180 partií), v mezích náhody.
- Profil má nový klíč `podtlakem2:profil`, takže hráči z webu začínají od nuly včetně levelu a statistik. Starý profil v prohlížeči zůstane ležet. Starý profil s přenosovým kódem jde načíst i se starou sbírkou.
- Seznam karet `karty.html` se už nevytváří, na webu zůstal starý, nic na něj neodkazuje.

## Turnaj pro tři (31. 12. 2026)
- Jedna místnost a jeden odkaz `?t=KOD`. Tři zápasy 1–2, 2–3, 3–1, v dalším turnaji se pořadí posune (`dvojice()` v `online/api.php` i `online/online.js`, držet stejné).
- V místnosti je navíc `tu` (hráči, číslo zápasu, výsledky), `tokeny` drží jen dvojici u stolu. Třetí má sedadlo 2 = divák: server mu místo karet v ruce a balíčků posílá jen jejich počet (`proDivaka()`) a tah od něj odmítne.
- Ve hře `divak` a `turnaj` v `zdroj.html`; divák se dívá z místa hráče 1.
- Pořadí: výhra 2, remíza 1, pak rozdíl skóre a skóre, úplná shoda = společné místo.
- Další zápas spustí kdokoli z trojice. Vítěz, který si nestihl otevřít booster, ho dostane při začátku dalšího zápasu; když mezitím stránku obnovil, přijde o něj.
- Kdo je přes 2 minuty pryč, tomu může soupeř vzít zápas 6 : 0 (bez zkušeností a boosteru).
- „Náhodní mechové“ dřív brali i karty, které hráč nemá, teď jen vlastní.

## Testy karet (31. 12. 2026)
- `node testy/spust.js 25` nad sestaveným `hra.html`: `testy/karty.js` porovná každou kartu s jejím textem, `testy/partie.js` hraje náhodné partie a náhodně kliká na stůl a po každé akci kontroluje stav (počet karet, nosnost, trup, pára). Po změně karty nejdřív upravit očekávání v testu, pak kartu.
- Houfnice počítá jako děla a kulomety i Protiletecké dvojče, Parní railgun a Salvovou baterii. Plamenomet ne.
- Dva stejné díly s trvalým účinkem se nesčítají (`zbytecny()`), karta v ruce to hráči napíše. Autor nechal rozhodnutí na agentovi.

## Mobilní verze: cílový telefon (zadal Zed 31. 12. 2026)
Oukitel G6: displej 6,52″, 1280 × 576, 4 GB RAM, procesor Unisoc T615, Android 16, hra na šířku. Mobilní verze se bude přizpůsobovat jemu.
- Displej má poměr stran 20 : 9, stůl hry 1720 × 720 (asi 21,5 : 9), takže rozhoduje výška a čitelnost textů na kartách.
- Domněnka, ověřit na telefonu: prohlížeč hlásí menší rozměr než 1280 × 576 (podle hustoty displeje) a lišta prohlížeče ubere další výšku.
- 4 GB RAM a slabší grafika: počítat s vypínáním videí a efektů (`data/efekty.js`), měřit plynulost.

## Co chybí
- Z M4 (Poskok) odstraněné logo „Lumina“, nečitelný podpis a zbytek rámečku nahoře, ze Z11 (Hrudní plát) napodobený podpis (2026-12-29). U M4 zůstává starší rozmazané místo u paty stromu. Ověřit, že Lumina dovoluje použití bez loga, pak zrušit noindex v `build.py`.
- Zahrát ve dvou ze dvou domácností. Z jedné IP ve dvou kartách ochrana Wedosu nezasáhla (2026-12-29).
- 14 nových mechů má zatím jen čísla, jména doplní autor. Kapitánka není hotová, ve hře není. Podrobnosti v `PREDANI.md`.
- Telefon na šířku: stůl se vejde, ale horní tlačítka ho překrývají.
- Kočka (Veterán) a daman (Sersej) mají vypočítaný zvuk, čekají na nahrávku.
- Síla balíčků není jasná: podle stylu simulovaného hráče vyhrává hráč 2 asi 40 %, 58 % nebo 67 % partií.
- Prohlížení sbírky. Telefon neřešen.

## Denik
2026-12-27 · Claude Code · hra přes internet (PHP místnosti), test dvou prohlížečů celou partií, nasazeno na mucker.cz/games/pod-tlakem/ · hotovo, čeká na zahrání ve dvou
2026-12-29 · Claude Code · sloučena autorova verze ze tří zipů (efekty, poškození, fólie, hola) se sítí, přidané boostery a sbírka; test dvou prohlížečů celou partií, 2500 partií naprázdno · hotovo, na GitHubu a na mucker.cz; na živém webu dohraná celá partie ve dvou kartách, stavy shodné, žádný odmítnutý požadavek
2026-12-29 · Claude Code · výhra na 6 bodů, automatický konec tahu, chat (`online/`), záznam partií (`online/api.php` do `zaznamy/`, přehled `hry.php`), vypnuté označování textu, obrázky M4 a Z11 bez loga a podpisu · testy ve dvou prohlížečích prošly, nasazeno na mucker.cz
2026-12-29 · Claude Code · zkušební verze: noví hrdinové Harpunářka, Zdravotnice, CGJ a Vlkař s výběrem 5 z 9, mech Zvon, obrázky bez rudých hvězd, Kapitánka vyndaná; testy klikáním, dva prohlížeče celou partií, 2378 partií naprázdno bez chyby · NESCHVÁLENO, jen na mucker.cz/games/pod-tlakem-test/, necommitnuto
2026-12-29 · Claude Code · zkušební verze: 14 nových mechů (jen čísla), seznam karet `karty.html`, efekty navíc `data/efekty.js`, Harpunářka je Sersej, poškozené karty ze sdílených videí (30 na 60 snímků na 3440x1440) · testy schopností, 2323 partií naprázdno, celá partie po síti ve dvou prohlížečích · NESCHVÁLENO, jen na zkušební adrese, necommitnuto
2026-12-29 · Claude Code · hlavní hra: kouř a oheň na poškozených kartách ze tří sdílených videí místo až 22 (na 3440x1440 z 30 na 60 snímků), nasazeno na mucker.cz · hotovo
2026-12-29 · Claude Code · zkušební verze: Sersej má nový obrázek (žena s damanem), její staré holo už nepadá, čekajícímu hráči mechové při výběru nepřetékají · NESCHVÁLENO, necommitnuto
2026-12-29 · Claude Code · zkušební verze: nově namontovaná zbraň střílí až v dalším tahu, Mechanička opravuje trup mecha o 2 · testy klikáním, celá partie po síti, 145 000 simulovaných partií · NESCHVÁLENO pro hlavní hru, necommitnuto
2026-12-29 · Claude Code · zkušební verze: zvuk každého hrdiny při nasazení podle zvířete z obrázku (`zvuky.py`) · test spuštění u všech devíti, i po síti; poslech na člověku · NESCHVÁLENO, necommitnuto
2026-12-29 · Claude Code · hlavní hra: nově namontovaná zbraň střílí až v dalším tahu, Mechanička opravuje trup mecha o 2 místo dílu · testy klikáním a celá partie po síti, nasazeno na mucker.cz · hotovo
2026-12-29 · Claude Code · zkušební verze: vykládání bez limitu karet (jen pára a nosnost), Čtyřdělo zvyšuje soupeři riziko výbuchu, hudební podkres `hudba.py`, ruka nepřekrývá stůl, Kosec a Zvon dělají, co mají napsané; návrhy k vyváženosti výše · 1 milion útoků proti textům karet bez neshody, 380 terčů klikáním, 480 rozložení bez překryvu, celá partie po síti · NESCHVÁLENO, necommitnuto, záloha v C:\tools\pod-tlakem
2026-12-29 · Claude Code · zkušební verze: vyváženost 1 až 3 (na novou zbraň nejde mířit, nová čísla pěti zbraní, náskok druhého hráče), mech Mechintoš, sundání karty za 1 páru, odhoz se nemíchá zpátky do balíčku, rez po dojití karet, Rotační kulomet 7, pět hrdinů se skutečnými nahrávkami, seznam karet v PDF, nápověda nenabízí líznutí bez páry · 7,1 milionu porovnání s texty karet bez neshody, klikací testy, celá partie po síti, 1945 partií naprázdno, přes 300 000 simulovaných · Zed zkušební verzi povýšil na hlavní: nasazeno na mucker.cz/games/pod-tlakem/ a na GitHubu
2026-12-30 · Claude Code · zkušební verze ve větvi `zkusebni`: hra proti počítači (3 obtížnosti), čitelné karty, hodnoty v hangáru, Poslední vzdor; měření v PLAN.md, partie proti počítači a partie po síti ve dvou prohlížečích klikáním · Zed ji téhož dne povýšil na hlavní: mucker.cz/games/pod-tlakem/ s popiskem „Mírně upraveno – testovací verze“, sloučeno do main
2026-12-30 · Claude Code · profil, statistiky, level, stavba balíčku, přenosový kód (`data/profil.js`, `online/profil.php`) · skriptem dohrané partie proti Učňovi a po síti, přenos kódu mezi dvěma prohlížeči i s výpadkem sítě, bez chyb; nasazeno na hlavní adresu
2026-12-30 · Claude Code · rozehraná partie přežije obnovení stránky, šrámy na meších podle hodnosti · skriptem ověřeno obnovení uprostřed partie i závěrečného výbuchu, výsledek se započítá jednou; nasazeno na hlavní adresu
2026-12-31 · Claude Code · Bradkův test-7 složený s webem ve větvi `test-7`, oprava výběru hol v `build.py` · tři partie po síti do konce (od 6. tahu se zmenšeným trupem, ať skončí dřív), pět dalších po 22 až 29 tazích utnutých, booster vítěze, odveta a obnovení stránky, stavy obou hráčů shodné; přenosový kód, soubor se sbírkou, 520 simulovaných partií bez chyby · zadání předal Zed
2026-12-31 · Claude Code · Bradkův test-8 nahraný na hlavní adresu mucker.cz/games/pod-tlakem/ a sloučený do main · celá partie po síti u sebe, sbírka hosta do souboru a zpět, soubory na webu shodné se sestavením
2026-12-31 · Claude Code · turnaj pro tři s divákem (větev `turnaj`) · skriptem tři prohlížeče celý turnaj (mechům od začátku ubraný trup, ať zápasy skončí dřív), odchod hráče a kontumace, obnovení stránky, čtvrtý zájemce, stejné přezdívky; hra ve dvou po síti do konce, u jednoho PC a proti počítači spuštěná · NENASAZENO, ve třech lidech nehráno
2026-12-31 · Claude Code · turnaj nahraný na hlavní adresu, potom hledání chyb v kartách: opraveno 12 věcí (seznam v commitu) · 777 kontrol karet, náhodné partie, 7880 náhodných kliknutí, partie po síti a turnaj skriptem · nahráno, v lidech nehráno
2026-12-31 · Claude Code · Houfnice počítá i Protiletecké dvojče, railgun a Salvovou baterii, upozornění na druhý stejný díl · 831 kontrol karet, náhodné partie a klikání bez chyby · nahráno
2027-01-02 · Claude Code · rezivění prověřené na Bradkův dotaz (funguje, po dojití balíčků ale s kartami v ruce čeká až 10 tahů) a do panelu přidaný odpočet, za kolik tahů rez začne (`doRzi()`) · 837 kontrol karet, náhodné partie a klikání, odpočet po síti ve dvou prohlížečích skriptem; nahráno na hlavní adresu, v lidech nehráno
