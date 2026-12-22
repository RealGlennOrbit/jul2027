# Längdskidspelet

Ett skidlopp i 3D på en bana inspirerad av sprintbanan på Lugnet i Falun.
`index.html` är hela spelet i en fil och fungerar utan nät.

## Ändra spelet

Fart, rytm, ork, svårighet, åkare, dräkter och banprofil ligger i `REGLER` högst upp i `src/spel.js`.
Bygg sedan om filen:

    npm install
    npm run bygg

Det går också att ändra `REGLER` direkt i `index.html`, men nästa bygge skriver över ändringen.

## Koppling till portalen

Spelet läser `window.portal.data` när menyn visas och anropar `window.portal.spara(data)` efter lopp och val.
Utan portal fungerar spelet, men inget sparas när sidan stängs. `data` innehåller inga personuppgifter:

| Fält | Innehåll | När två enheter ska slås ihop |
| --- | --- | --- |
| `basta` | bästa tid i sekunder per teknik | behåll den lägsta |
| `medaljer` | antal guld, silver och brons | lägg till skillnaden sedan senaste synk |
| `lopp`, `segrar` | antal | lägg till skillnaden sedan senaste synk |
| `niva`, `forluster` | svårighet | senast sparad gäller |
| `drakt`, `skidor`, `teknik`, `ljus`, `ljud` | val | senast sparad gäller |

Lås svårigheten genom att sätta `REGLER.svarighet.lastNiva` till ett tal mellan 0 och 10.

## Om innehållet

Privat julklapp utan koppling till VM-arrangören eller åkarna. Styrkorna i spelet är spelbalans.
Biblioteket three.js används under MIT-licens.
