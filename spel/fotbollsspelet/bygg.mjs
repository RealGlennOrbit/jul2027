// Bygger index.html av filerna i src. Statistiken kommer från portalen när spelet körs.
// Kör: node bygg.mjs   (node bygg.mjs data.json ut.html bakar in statistik för provspelning)
import fs from 'node:fs';
const l = f => fs.readFileSync(new URL('src/' + f, import.meta.url), 'utf8'), b = f => fs.readFileSync(new URL('src/typsnitt/' + f, import.meta.url)).toString('base64');
const omr = { latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212', 'latin-ext': 'U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF' };
const typ = [600, 800].flatMap(v => Object.keys(omr).map(o => `@font-face{font-family:BC;font-weight:${v};font-display:swap;src:url(data:font/woff2;base64,${b(`barlow-condensed-${o}-${v}-normal.woff2`)}) format("woff2");unicode-range:${omr[o]}}`)).join('\n');
const [, , dfil, utfil] = process.argv, data = dfil ? fs.readFileSync(dfil, 'utf8').replace(/</g, '\\u003c') : '[]';
const js = `'use strict';\n${l('motor.js')}\n${l('spel.js').replace('const SAS', () => `const DATA = ${data};\nconst SAS`)}`;
const mal = utfil || new URL('index.html', import.meta.url);
fs.writeFileSync(mal, l('mall.html').replace('/*TYPSNITT*/', () => typ).replace('/*STIL*/', () => l('stil.css')).replace('/*SKRIPT*/', () => js));
console.log(fs.statSync(mal).size);
