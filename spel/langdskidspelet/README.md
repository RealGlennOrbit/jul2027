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
| `ager` | köpta skidor och belag | slå ihop listorna |
| `spenderat` | använda medaljpoäng | lägg till skillnaden sedan senaste synk |
| `burkar` | lopp kvar per valla | senast sparad gäller |
| `hemlig` | om den hemliga burken är öppnad | sant om någon är sant |
| `drakt`, `land`, `material`, `belag`, `valla`, `teknik`, `ljus`, `ljud` | val | senast sparad gäller |

Lås svårigheten genom att sätta `REGLER.svarighet.lastNiva` till ett tal mellan 0 och 10.

## Nationalsånger

Melodierna spelas av webbläsaren från noter i `REGLER.hymner`, utan ljudfiler. Själva melodierna är fria från upphovsrätt.
Tonerna är kontrollerade mot [openttd-national-anthem](https://github.com/Maicarons/openttd-national-anthem) (CC BY 4.0, förenklade till en stämma),
[anthem-scores](https://github.com/MarianBecher/anthem-scores) och Musica Vivas noter till Du gamla, du fria.

## Om innehållet

Privat julklapp utan koppling till VM-arrangören eller åkarna. Styrkorna i spelet är spelbalans.
Biblioteket three.js används under MIT-licens.
