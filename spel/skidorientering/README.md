# Skidorientering

Orientering på skidor i 3D med karta och kompass. `index.html` är hela spelet i en fil och fungerar utan nät.

## Ändra spelet

Ändra i `src/mall.html` och bygg om filen:

    npm install
    npm run bygg

Farten per underlag ligger i `BASE`. Skogen och banan räknas fram ur bannumret i `makeWorld`, så ändringar där ger nya banor för alla nummer. Byt då också `best2.` i `bestKey` och töm rekorden, eftersom gamla tider inte gäller längre.

## Koppling till portalen

Spelet läser `window.portal.data` vid start och anropar `window.portal.spara(data)`. Inga personuppgifter sparas.

| Fält | Innehåll | När två enheter ska slås ihop |
| --- | --- | --- |
| `rekord` | bästa tid i sekunder per `bannummer.kontroller.svårighet` | behåll den lägsta |
| `val` | bana, längd, svårighet, ljud och hur kartan passas | senast sparad gäller |

`rorelse: true` i `spel.json` låter spelet läsa telefonens rörelsesensor, så att spelaren kan passa kartan genom att vrida telefonen. Utan sensor går spelet över till att passa kartan för hand.

Biblioteket three.js används under MIT-licens och typsnittet Barlow under SIL Open Font License.
