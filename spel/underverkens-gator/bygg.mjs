// Bygger index.html av filerna i src. Kör: node bygg.mjs
// Skriver också katalog.txt, listan över uppgiftstyper som rum.php på webbhotellet behöver.
import fs from 'node:fs';
import vm from 'node:vm';
const l = f => fs.readFileSync(new URL('src/' + f, import.meta.url), 'utf8');
const filer = ['util', 'graphics', 'skills', 'tasks-tal', 'tasks-alg', 'tasks-geo', 'tasks-stat', 'tasks-mellan', 'levels', 'banor-mellan', 'worlds', 'katalog', 'player', 'quiz', 'puzzles', 'screens', 'egna', 'intro', 'main'];
const js = "'use strict';\n" + filer.map(f => l(f + '.js').replace(/^'use strict';\n/, '')).join('\n');
new vm.Script(js);
fs.writeFileSync(new URL('index.html', import.meta.url), l('mall.html').replace('/*STIL*/', () => l('style.css') + l('intro.css')).replace('/*SKRIPT*/', () => js));
const rad = o => o.map(m => `${m[1]}: ${m[2]}`), las = (f, start, slut) => { const s = l(f), i = s.indexOf(start); return s.slice(i, s.indexOf(slut, i)); };
const lag = rad([...las('worlds.js', 'const OVN_LAG', '\n];').matchAll(/id:'(\w+)', name:'([^']+)'/g)]), mellan = rad([...las('katalog.js', 'const OVN_MELLAN', '\n];').matchAll(/O\('(\w+)','([^']+)'/g)]);
fs.writeFileSync(new URL('katalog.txt', import.meta.url), `Åk 1–3\n${lag.join('\n')}\n\nÅk 4–6\n${mellan.join('\n')}\n`);
console.log(fs.statSync(new URL('index.html', import.meta.url)).size, lag.length + mellan.length);
