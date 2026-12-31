# Pod tlakem (Mech-TCG): předání 31. 12. 2026

## Stav hry
- Poslední sestavení: **pod-tlakem-test-7.zip** (jen lokálně; na web ani GitHub nenahráno). K navázání nahraj tento zip (test-7) a tohle předání.
- 92 karet: 30 mechů, 51 dílů, 10 hrdinů, uhlí. Do 100 chybí 8, doplní se později.
- Balíček 20: 10 dílů, 5 hrdinů, 5 uhlí; od dílu max 2, zbraní max 7. Mechové zvlášť (max 3, 6 bodů).
- Upravuje se `zdroj.html`, `data/`, `assets/`. `python build.py` potřebuje i `assets/` a `online/` z repozitáře Tchedna/Mech-TCG; přes ně se kopírují `assets/` ze zipu.

## Dříve hotovo
- Nový editor balíčku (záložky, filtr váhy, hledání, doplnit náhodně).
- Zvětšení karty pravým tlačítkem na 95 % výšky okna.
- Výběr mechů a hrdinů se nepřekrývá.
- Kapitánka odstraněna (překvapení pro kamaráda). **Na veřejném GitHubu a případně webu ale dál je.**
- `build.py` bere holo soubory podle obsahu `data/`.
- Zkoušeno jen klikacím skriptem v 1600×900; celá partie neodehrána.

## Schváleno a hotovo v test-7
Cíl: hra jako pro zákazníka, žádné vývojářské pomůcky.

- Pryč galerie holo, přepínač fólií, přehledy všech karet, stříbrná fólie. Testovací sbírku vynulovat.
- Balíček jen z vlastněných karet (2 kusy v balíčku = 2 ve sbírce).
- Jeden základní balíček místo Kladiva a Kulometů.

**Rarity** (odhad, neměřeno)
- Legendary (8): Veterán, Komisařka, Šógun, Brodič, Svazkový kulomet, Obléhací hmoždíř, Velký kotel, Kaple
- Epic (17): Koloss, Houfnice, Baterie, Pevnost, Devítka, Bitevní člun, Parní railgun, Dvojdělo, Parní dělo, Obří kladivo, Dvojitý moždíř, Rázový kloub, Salvová baterie, Litý plát, Siréna, Sersej, CGJ
- Rare (25): Stará bába, Zvon, Koráb, Samovar, Vánice, Parník, Světlonoš, Mechintoš, Poutník, Parní kosa, Čtyřdělo, Dráp, Rotační kulomet, Dlouhé dělo, Důlní vrták, Trojhlaveň, Ledová řetězovka, Parní srp, Žhavá trojice, Dvojče s hledím, Pancéřový štít, Parní motor, Tlaková nádrž, Holubník, Zdravotnice
- Basic (41 + uhlí): ostatní

**Startovní sada:** mechové Kosec, Poskok, Dělník, Čepel, Čáp, Slon, Dřevorubec, Hákovník; po 2 kusech Pěst, Kotoučová pila, Parní buchar, Motorová pila, Kulomet v hangáru, Plát s lampami, Pancéřový díl, Hrudní plát, Pomocný kotel; hrdinové Topič, Mechanička, Dělostřelkyně, Vlkař, Samurajka; uhlí bez omezení.

**Booster (5 karet):** 3× Basic, 1× Rare, 1× lepší slot (Rare 62 %, Epic 26 %, Legendary 12 %). Legendary nejpozději v 10. boosteru. Třetí kopie nepadne, dokud v raritě něco chybí.

**Fólie** (šance na booster; jen vzhled)

| Fólie | Běžná karta | Uhlí (losuje se zvlášť) |
|---|---|---|
| Cosmos, Reverse, Reliéf | 1/3 | 1/15 |
| Ice, Tinsel | 1/8 | 1/40 |
| Galaxy, Lepty | 1/20 | 1/100 |
| Holo | 1/25 | 1/200 |

Holo mají jen Veterán, Sersej, Zdravotnice, CGJ, Uhlí.

**Boostery:** 3 na začátek, 1 za výhru, 1 za level.

**Sbírky:** hráč 1 = profil v prohlížeči (stejný u jednoho PC i po síti), hráč 2 u jednoho PC = „host“ s vlastní sbírkou a balíčky. Kamarád po síti má svůj profil.

**Počítač:** Učeň jen základní karty, Mechanik a Velitel všechny.

**Provedení:** rarity, start a šance jsou v `data/booster.js`. Holo nahradí jednu kartu boosteru; fólie uhlí je karta navíc. Změřeno na 20 000 boosterech: legendary 17 % (s pojistkou), holo 4 %, 0,54 fólie na booster. Ověřeno 40 partií počítač proti počítači, editor a otevření tří boosterů; hru po síti a webovou verzi nikdo nezkoušel. Seznam karet (web/karty.html) se už nevytváří.

**test-7:** v Profilu přibylo Uložit sbírku do souboru / Načíst ze souboru / Vrátit předchozí (funguje i z hra.html). Soubor nese profil hráče 1, ne sbírku hosta. Počítadla boosterů hráče 1 jsou společná pro všechny režimy.
