# Pod tlakem

Karetní souboj parních mechů 1v1. Web: https://mucker.cz/games/pod-tlakem/ (neveřejně: noindex, není v přehledu her).

## Kde co je
- `zdroj.html` je jediný zdroj hry a pravidel (čísla karet v objektech M a E), `assets/` jeho podklady. `me` = null u jednoho PC, 0/1 po síti.
- `data/`: `booster.js` (obsah boosteru), `balicek.js` (otevírání), `holo_*.js` (snímky, načítají se až při použití). Stav výtvarných věcí je v `PREDANI.md`.
- `online/`: `online.js` (klient), `api.php` (místnosti), `lobby.html` (úvod a pozvánka), `.htaccess`, `og.jpg`.
- `python build.py` vytvoří `hra.html` (dva u jednoho PC) a `web/` (hra přes internet). `web/` a `hra.html` neupravovat ručně.

## Jak funguje síť
- Tah počítá prohlížeč hráče na tahu a pošle celý stav, server hlídá sedadla, pořadí a revizi, druhý čeká dlouhým dotazem (20 s).
- Místnosti jsou JSON v temp složce serveru, bez tahu zaniknou po 3 dnech. Místo u stolu drží token v localStorage, takže přežije reload i zavření karty. Zkoušet sám se sebou jde jen s anonymním oknem.
- Stav obsahuje i soupeřovu ruku a balíčky. Na stole vidět není, ale kdo umí vývojářské nástroje, najde ji.

## Nasazení
1. `python build.py`
2. Nahrát změněné soubory z `web/` na server s PHP 8.1+, `index.html` vždy zvlášť a poslední. Přístup k FTP je v `ftpsync.json`, ten do gitu nepatří.

## Co chybí
- M4 (Poskok) má vodoznak „Lumina“, Z11 (Hrudní plát) podpis „Jożalski“ (napodobenina podpisu J. Różalského). Vygenerovat znovu, pak teprve do přehledu her a zrušit noindex v `build.py`.
- Zahrát ve dvou ze dvou domácností. Z jedné IP ve dvou kartách ochrana Wedosu nezasáhla (2026-12-29).
- Hráč 2 vyhrává asi 58 % náhodných partií (1449 z 2500), jeho balíček je nejspíš silnější.
- Schopnosti nových hrdinů, stavba balíčku, prohlížení sbírky. Telefon neřešen.

## Denik
2026-12-27 · Claude Code · hra přes internet (PHP místnosti), test dvou prohlížečů celou partií, nasazeno na mucker.cz/games/pod-tlakem/ · hotovo, čeká na zahrání ve dvou
2026-12-29 · Claude Code · sloučena autorova verze ze tří zipů (efekty, poškození, fólie, hola) se sítí, přidané boostery a sbírka; test dvou prohlížečů celou partií, 2500 partií naprázdno · hotovo, na GitHubu a na mucker.cz; na živém webu dohraná celá partie ve dvou kartách, stavy shodné, žádný odmítnutý požadavek
