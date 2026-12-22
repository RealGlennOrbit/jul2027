// Slår ihop källfilerna till en enda index.html som fungerar utan nät.
import fs from 'fs';
const l = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
let h = l('src/mall.html');
const s = (m, t) => { h = h.replace(m, () => t); };
s('/*STIL*/', l('src/stil.css')); s('/*THREE*/', '/* three.js r170, MIT-licens, threejs.org */\n' + l('tre.min.js').replace(/<\/script/gi, '<\\/script')); s('/*BANOR*/', l('src/banor.js')); s('/*SPEL*/', l('src/spel.js'));
fs.writeFileSync(new URL('index.html', import.meta.url), h); console.log('index.html', (h.length / 1024 | 0) + ' kB');
