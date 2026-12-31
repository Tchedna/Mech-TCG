# Nahrání test-8 na web (do zvláštní složky, současná hra zůstane)
1. Z GitHubu (Tchedna/Mech-TCG) stáhni čerstvý ZIP, rozbal a složku `pod_tlakem_podklady` si zkopíruj pod názvem `pod_tlakem_web_test`.
2. Do ní rozbal `pod-tlakem-test-8.zip` a potvrď nahrazení souborů.
3. V řádku s cestou napiš `cmd`, Enter, pak `python build.py`. Vznikne složka `web`.
4. Obsah složky `web` nahraj přes FTP na server do NOVÉ složky `/www/games/pod-tlakem-test/` (`index.html` jako poslední). Do `pod-tlakem` nic nenahrávej.
5. Otevři https://mucker.cz/games/pod-tlakem-test/ a zahrajte celou partii po síti.

Pozor: hra po síti a webové sestavení téhle verze zatím nikdo nezkoušel. Když `build.py` skončí chybou, pošli snímek okna.

# Sbírka hosta (nové v test-8)
U jednoho PC: když vybírá hráč 2, otevři Profil → „Uložit do souboru“. Kamarád si soubor doma načte přes „Načíst ze souboru“ (nahradí mu sbírku v tom prohlížeči).
Příště u tebe: po hře doma soubor znovu uloží a u tebe ho jako hráč 2 načte. Nahradí jen sbírku hosta.
Level a zkušenosti host nepřenáší, jen karty a balíčky.
