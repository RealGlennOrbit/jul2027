# Underverkens gåtor i portalen

Portalversion av mattespelet i repot `spel-undervarken-gator` (CC0, se `LICENSE`). Skolläget är borttaget, och åk 4–6 och egna matterum har tillkommit.

- `index.html` är hela spelet i en fil. Ändra i `src/` och kör `node bygg.mjs`. Behåll `bild.jpg`.
- `src/tasks-mellan.js`: uppgifterna för åk 4–6. `src/katalog.js`: alla uppgiftstyper och världarna för åk 4–6. `src/worlds.js`: världarna för åk 1–3.
- `src/egna.js`: Mina rum, alltså byggverktyget, räknesagorna och chatten.
- `katalog.txt` skrivs av bygget. Ändras den måste listan i `rum.php` på webbhotellet uppdateras. Byt aldrig ett id, för då försvinner uppgiften ur sparade rum.

## Sparad data
`spara` får alltid hela objektet: `v`, `avatar`, `niva` (`lag` eller `mellan`), `oppet`, `framsteg`, `stats`, `sett`, `ljud`, `rum` och `rumstjarnor`. Reglerna för sammanslagning står i `spel/spel.json`.

Ett rum: `{namn, intro, plats: 0–6, uppg: [{typ, antal} | {saga, tal: {a: [min, max]}, svar: "a*b", tips, antal}], tid}`. Högst 12 rum med 20 uppgifter var. Svaret på en räknesaga räknas alltid ut av spelet.

## Chatten
`window.portal.byggRum(text, rum, niva)` ger `{svar, rum}`. Finns när `rumsbygge` är true i `spel/spel.json` och spelverkstaden är öppen för barnet. Kräver `rum.php` bredvid `api.php`.
