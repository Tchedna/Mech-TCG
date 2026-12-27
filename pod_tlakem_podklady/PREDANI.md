# Pod tlakem – předání pro spolupracovníka (27. 12. 2026)
Claude: přečti tohle a PRAVIDLA.md, mluv česky, neptej se na to, co tu je. Před velkým kódem krátce ukaž, jak úkolu rozumíš.

## Stav
Hra 1v1 přes internet je hotová a běží na https://mucker.cz/games/pod-tlakem/. Jak funguje a co chybí, je v PLAN.md. Art, foil a otevírání balíčku zůstaly, jak byly.

## Co je hotové
- `python build.py` vytvoří `hra.html`: hra pro dva u jednoho PC se zakrýváním, mechové, balíčky, pára, poškození dílů, otevírání balíčku pro vítěze.
- `sablona.html` je zdroj hry, `art/` obrázky (ID podle níže), `prototyp_mechy_balicek.html` schválené otevírání.

## Přání autora
Art na prvním místě, velké karty, monitor 3440×1440, dieselpunk styl Jakuba Różalského, foil nesmí rušit temnou atmosféru. Změny po jedné a testovat.

## Pozor
- Hudba v balíku není (autor používá cizí skladbu, tu nešířit). Ve hře je tlačítko „Vybrat hudbu“.
- Na M4 je vodoznak „Lumina“, na Z11 podpis „Jożalski“. Obě karty vygenerovat znovu, než se hra zveřejní víc.
- Získané karty se zatím neukládají, sbírka a stavba balíčku chybí.
- Hra byla ověřena jen náhodnými automatickými partiemi a hraním autora o samotě.
