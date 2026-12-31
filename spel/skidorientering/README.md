# Skidorientering

Orientering på skidor i 3D med karta och kompass. `index.html` är hela spelet i en fil och fungerar utan nät.

## Ändra spelet

Ändra i `src/mall.html` och bygg om filen:

    npm install
    npm run bygg

Farten per underlag ligger i `BASE`. Hur tätt spårnätet är per svårighet ligger i `NAT`. Lätt har det ursprungliga nätet, Klassisk och Natt tätare. Skogen och banan räknas fram ur bannumret i `makeWorld`, så ändringar där ger nya banor för alla nummer. Byt då också `best2.` i `bestKey` och töm rekorden, eftersom gamla tider inte gäller längre.

Banan på kartan (start, kontroller, siffror, linjer och mål) ritas i `drawMap` med mått och färg från symbolfilen Bansymboler 1:10000, version 2026-2.

## Koppling till portalen

Spelet läser `window.portal.data` vid start och anropar `window.portal.spara(data)`. Inga personuppgifter sparas.

| Fält | Innehåll | När två enheter ska slås ihop |
| --- | --- | --- |
| `rekord` | bästa tid i sekunder per `bannummer.kontroller.svårighet` (`0`, `1t`, `2t`; `1` och `2` är från det gamla, glesare nätet och används inte) | behåll den lägsta |
| `val` | bana, längd, svårighet, ljud och hur kartan passas | senast sparad gäller |

`rorelse: true` i `spel.json` låter spelet läsa telefonens rörelsesensor, så att spelaren kan passa kartan genom att vrida telefonen. Utan sensor går spelet över till att passa kartan för hand.

Biblioteket three.js används under MIT-licens och typsnittet Barlow under SIL Open Font License.
