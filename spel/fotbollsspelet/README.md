# Fotbollsspelet

Bygg ett lag av riktiga fotbollsspelare. Poängen räknas ur verklig statistik från 15 säsonger i Premier League, La Liga, Bundesliga, Serie A och Ligue 1 (2023/24–2025/26).

- `index.html` är hela spelet i en fil. Den byggs av filerna i `src` med `node bygg.mjs`.
- Reglerna (poäng, svårighet, formationer) ligger i `REGLER` i `src/motor.js`.
- Statistiken ligger inte här. Portalen hämtar den från webbhotellet och lämnar den i `window.portal.speldata.sasonger`, en post per säsong. Säsonger med djupare matchstatistik (betyg, nyckelpassningar, tacklingar, dueller) ligger i `speldata.extra` och får fler omgångar efter hand. Där räknar `varde` i `src/motor.js` ut priserna, och omgång 1–3 är försäsong.
- Framsteg: `spel` (pågående säsong), `rekord` (hogst), `bast` (lagst), `utm` (union), `lagnamn`, `farg`.

Data: [transfermarkt-datasets](https://github.com/dcaribou/transfermarkt-datasets) (CC0 enligt källan). Typsnitt: Barlow Condensed (OFL).
