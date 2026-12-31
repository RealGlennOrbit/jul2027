// Slår ihop källan, three.js och typsnittet till en enda index.html som fungerar utan nät.
import fs from 'fs';
const l = (f, k = 'utf8') => fs.readFileSync(new URL(f, import.meta.url), k);
let h = l('src/mall.html');
const s = (m, t) => { if (!h.includes(m)) throw new Error('Saknar ' + m); h = h.replace(m, () => t); };
const t = v => `@font-face{font-family:"Barlow Semi Condensed";font-weight:${v};src:url(data:font/woff2;base64,${l(`node_modules/@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-${v}-normal.woff2`, 'base64')}) format("woff2")}`;
s('/*TYPSNITT*/', '/* Barlow Semi Condensed, SIL Open Font License 1.1, github.com/jpt/barlow */\n' + [500, 600, 800].map(t).join('\n'));
s('/*THREE*/', '/* three.js r128, MIT-licens, threejs.org */\n' + l('node_modules/three/build/three.min.js').replace(/<\/script/gi, '<\\/script'));
fs.writeFileSync(new URL('index.html', import.meta.url), h); console.log('index.html', (h.length / 1024 | 0) + ' kB');
