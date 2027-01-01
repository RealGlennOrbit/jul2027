# Skidorientering

Orientering på skidor i 3D med karta och kompass. `index.html` är hela spelet i en fil och fungerar utan nät.

## Ändra spelet

Ändra i `src/mall.html` och bygg om filen:

    npm install
    npm run bygg

Farten per underlag ligger i `BASE`. Hur tätt spårnätet är per svårighet ligger i `NAT`. Korsningar har tre vägar, någon enstaka fyra.

Banorna läggs i `makeWorld` efter Regelverk för SkidO 2026-10-01 och förbundets tekniska arrangörsstöd: minst 50 m mellan kontroller, en korsning emellan om det är under 100 m, inga kontroller i branta backar, två rimliga vägval per sträcka när det går (`tva`), linjer som ansluter till ringarna, kodsiffror på kartan och reflexstav i stället för skärm på natten. Skogen och banan räknas fram ur bannumret i `makeWorld`, så ändringar där ger nya banor för alla nummer. Byt då också `best2.` i `bestKey` och töm rekorden, eftersom gamla tider inte gäller längre.

Banan på kartan (start, kontroller, siffror, linjer och mål) ritas i `drawMap` med mått och färg från symbolfilen Bansymboler 1:10000, version 2026-2.

## Koppling till portalen

Spelet läser `window.portal.data` vid start och anropar `window.portal.spara(data)`. Inga personuppgifter sparas.

| Fält | Innehåll | När två enheter ska slås ihop |
| --- | --- | --- |
| `rekord` | bästa tid i sekunder per `bannummer.kontroller.svårighet` (`0r`, `1r`, `2r`; andra ändelser är från äldre banor och används inte) | behåll den lägsta |
| `val` | bana, längd, svårighet, ljud och hur kartan passas | senast sparad gäller |
| `osant` | tider som inte har nått resultatlistan än, högst tre | senast sparad gäller |

`tavling: true` i `spel.json` ger spelet `window.portal.tavla(fråga)`, som går till `tavla.php` på webbhotellet. Spelet använder `lista`, `resultat` och `skugga`. Lopp med flera samtidigt går genom `loppen`, `oppna`, `anslut`, `starta`, `puls` och `lamna`. Väntrummet och klockan finns i avsnittet "Lopp med flera samtidigt" i koden. `starta` tar `intervall: true` för en minut mellan åkarna.

Sensorn läses av portalsidan (`window.portal.rorelse`), eftersom Safari i iOS 26 inte ger rörelsedata till sidor i en ruta.

`rorelse: true` i `spel.json` låter spelet läsa telefonens rörelsesensor, så att spelaren kan passa kartan genom att vrida telefonen. Utan sensor går spelet över till att passa kartan för hand.

Biblioteket three.js används under MIT-licens och typsnittet Barlow under SIL Open Font License.
