# Spelportalen

Barnens spelportal. Sidorna här är öppna för alla: skriv aldrig barnens namn, lösenord eller API-nycklar i repot.

| Fil | Vad den gör |
| --- | --- |
| `index.html` | Barnens portal med spel och spelverkstad |
| `foralder.html` | Föräldrasidan |
| `js/config.js` | Adressen till `api.php` på webbhotellet. Tom adress ger testläge |
| `spel/spel.json` | Listan över startspel |
| `spel/<id>/index.html` | Ett spel i en fil |

## Lägga till ett startspel

1. Lägg spelet i `spel/<id>/index.html`. Id får innehålla a–z, siffror och bindestreck.
2. Lägg till en rad i `spel/spel.json` med `id`, `titel` och `emoji`. `bild` är en kvadratisk bild i spelets mapp och kan utelämnas.
3. Sätt `byggom` till `true` om barnen får bygga om spelet. Filen får då vara högst 150 kB.
4. Sätt `banbygge` till `true` om spelet får chatta med Banbyggaren. Det kräver filen `banor.php` bredvid `api.php` på webbhotellet. `musikalbygge` gör samma sak för Musikalbyggaren i Ane och musikalen och kräver `musikal.php`. `rumsbygge` gör samma sak för matterummen i Underverkens gåtor och kräver `rum.php`.
5. Sätt `speldata` till `true` om spelet behöver en stor datafil som inte ska ligga öppet här. Den heter `data/speldata_<id>.php` på webbhotellet och lämnas ut av `speldata.php` bredvid `api.php`. Spelet läser den i `window.portal.speldata`.
6. Sätt `rorelse` till `true` om spelet ska få läsa telefonens rörelsesensor.
7. Sätt `tavling` till `true` om spelet ska ha resultatlista och skuggor mellan spelare. Det kräver `tavla.php` bredvid `api.php`, och spelet måste finnas i `SPEL` i den filen.
8. Välj på föräldrasidan vilket barn som ska se spelet.

`slaihop` styr hur framsteg från två enheter läggs ihop, fält för fält: `skillnad`, `lagst`, `hogst`, `union`, `eller` eller `pernyckel` (varje post för sig, och borttaget förblir borttaget). Fält som saknas följer regeln att det senast ändrade gäller.

Spelen körs i en låst ruta utan nät. De sparar med `window.portal?.spara({...})` och läser `window.portal?.data`. Rutan tillåter inte formulär (`<form>`): använd knappar och Enter.
