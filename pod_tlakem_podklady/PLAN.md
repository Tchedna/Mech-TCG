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
- Z M4 (Poskok) odstraněné logo „Lumina“, nečitelný podpis a zbytek rámečku nahoře, ze Z11 (Hrudní plát) napodobený podpis (2026-12-29). U M4 zůstává starší rozmazané místo u paty stromu. Ověřit, že Lumina dovoluje použití bez loga, pak zrušit noindex v `build.py`.
- Zahrát ve dvou ze dvou domácností. Z jedné IP ve dvou kartách ochrana Wedosu nezasáhla (2026-12-29).
- Návrh schopností nových hrdinů čeká na schválení autorem: Kapitánka 2 výbavy za tah, Harpunářka přebytek po zničení dílu do trupu (pancíř platí), Zdravotnice vrátí hrdiny z padlého mecha do ruky, Havranář vybírá ze dvou vrchních karet.
- Síla balíčků není jasná: podle stylu simulovaného hráče vyhrává hráč 2 asi 40 %, 58 % nebo 67 % partií.
- Schopnosti nových hrdinů, stavba balíčku, prohlížení sbírky. Telefon neřešen.

## Denik
2026-12-27 · Claude Code · hra přes internet (PHP místnosti), test dvou prohlížečů celou partií, nasazeno na mucker.cz/games/pod-tlakem/ · hotovo, čeká na zahrání ve dvou
2026-12-29 · Claude Code · sloučena autorova verze ze tří zipů (efekty, poškození, fólie, hola) se sítí, přidané boostery a sbírka; test dvou prohlížečů celou partií, 2500 partií naprázdno · hotovo, na GitHubu a na mucker.cz; na živém webu dohraná celá partie ve dvou kartách, stavy shodné, žádný odmítnutý požadavek
2026-12-29 · Claude Code · výhra na 6 bodů, automatický konec tahu, chat (`online/`), záznam partií (`online/api.php` do `zaznamy/`, přehled `hry.php`), vypnuté označování textu, obrázky M4 a Z11 bez loga a podpisu · testy ve dvou prohlížečích prošly, nasazeno na mucker.cz
2026-12-29 · Claude Code · hlavní hra: kouř a oheň na poškozených kartách ze tří sdílených videí místo až 22 (na 3440x1440 z 30 na 60 snímků), nasazeno na mucker.cz · hotovo
2026-12-29 · Claude Code · hlavní hra: nově namontovaná zbraň střílí až v dalším tahu, Mechanička opravuje trup mecha o 2 místo dílu · testy klikáním a celá partie po síti, nasazeno na mucker.cz · hotovo
