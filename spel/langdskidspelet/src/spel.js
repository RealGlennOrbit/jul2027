'use strict';
/* =====================================================================
   REGLER – allt som är roligt att ändra finns här.
   ===================================================================== */
const REGLER = {
  bana: {
    // [meter från start, höjd i meter]. Avläst ur VM-kartan (nordisk kombination 2,5 km blå).
    profil: [[-60,0],[0,0],[80,0],[180,8],[250,10],[338,13],[438,29],[623,8],[743,23],[828,11],[888,9],[978,0],[1048,0],[1098,7],[1158,7],[1208,0],[1318,0],[1408,2],[1500,2]],
    langd: 1408,
    // Sträckningen sedd uppifrån, ritad efter samma karta.
    punkter: [[560,1568],[478,1496],[405,1432],[372,1384],[392,1342],[450,1334],[520,1334],[572,1296],[622,1238],[700,1222],[764,1264],[780,1332],[742,1394],[676,1424],[618,1420],[598,1390],[626,1362],[684,1340],[716,1306],[698,1274],[656,1276],[622,1318],[570,1358],[500,1376],[484,1398],[474,1428],[502,1462],[566,1504],[632,1542],[700,1544],[758,1540],[780,1566],[752,1596],[690,1620],[626,1646],[576,1642],[530,1608],[466,1550],[380,1475]],
    spar: [-3.6,-1.2,1.2,3.6],
    vatska: { fran: 548, till: 632, mugg: 592, sidospar: 6.8, ork: 28 },
    coach: { fran: 640, till: 742 },
    toppar: [438, 743],
    antalMedaljer: { brons: 9, silver: 5, guld: 3 },
    skyltar: ['SKID-VM 2027','FALUN','SKID-VM 2027','LUGNET'],
    publik: { stadion: 230, backar: 170, langsSparet: 200 }
  },
  fysik: { effekt: 5.5, luft: 0.0047, friktion: 0.15, uppforsFaktor: 0.5, nedforsFaktor: 0.78, fartstallning: 0.68, ryggLuft: 0.82 },
  rytm: { platt: 0.66, uppfor: 0.46, perfekt: 0.15, bra: 0.36, forlatande: 1.15, skateLangre: 1.06 },
  // Spurt: snabbare takt än den ideala ger mer kraft men också mjölksyra. fran och till är andelar av den ideala takten; snabbare än "till" blir bara hets.
  spurt: { fran: 0.82, till: 0.45, bas: 1.18, kraft: 2.2, syra: 4, syraPerSteg: 10, ork: 0.3 },
  ork: { start: 100, platt: 0.42, uppfor: 1.5, vila: 2.0, tomEffekt: 0.84, syraPerFelslag: 7.5, syraVila: 5.5, stumTid: 3.5, stumEffekt: 0.25, stumBroms: 0.3, medCoach: 0.35 },
  teknik: {
    skate:     { namn: 'Skate',     text: 'Snabb på platten, tung uppför', platt: 1.06, uppfor: 0.98, orkUppfor: 1.35, hart: 1.03, nysno: 0.95 },
    klassiskt: { namn: 'Klassiskt', text: 'Stark uppför, sparar ork',      platt: 0.99, uppfor: 1.05, orkUppfor: 1.0,  hart: 1.0,  nysno: 1.03 }
  },
  // Krockar: efter "antal" krockar ramlar spelaren. En krock glöms efter "glom" sekunder. "small" är hur mycket fortare (m/s) man måste komma ikapp för att det ska räknas.
  krock: { pa: true, antal: 3, glom: 14, small: 0.5, ligger: 2.2, skydd: 4, ork: 6 },
  // Motståndarnas tempo går i vågor, olika för var och en. vag är hur stora svängningarna är, dagsform hur olika starka de är för dagen.
  tempo: { vag: 0.26, langd: [220, 360], dagsform: [0.94, 1.035] },
  // utanUtrustning: så många nivåer starkare motståndare med träskidor och räflor. fullUtrustning: samma sak med det bästa från skidboden.
  svarighet: { start: 8.5, utanUtrustning: 1.6, fullUtrustning: -0.4, min: -3, max: 16, lagst: 0.58, perNiva: 0.041, sekunderPerNiva: 3, storstaSteg: 3, senareSteg: 1, minstaSteg: 0.5, loppform: 0.018, lastNiva: null },
  harfarg: 0x7a4a22, // tofsens färg, samma för alla
  startfalt: { legend: 1, svensk: 4, utland: 1 },
  // Styrkorna är spelbalans, inte ett omdöme om åkarna.
  akare: [
    { namn: 'Sixten Jernberg',   grupp: 'legend', drakt: 'ylle',     fakta: 'Tog nio OS-medaljer mellan 1956 och 1964, varav fyra guld.', styrka: 'Jämn och uthållig', platt: 1.0, uppfor: 1.01, slut: 1.03 },
    { namn: 'Thomas Wassberg',   grupp: 'legend', drakt: 'attiotal', fakta: 'Vann OS-guld på 15 km 1980 med en hundradels sekund.', styrka: 'Starkast i slutet', platt: 0.99, uppfor: 1.01, slut: 1.07 },
    { namn: 'Gunde Svan',        grupp: 'legend', drakt: 'attiotal', fakta: 'Har fyra OS-guld och sju VM-guld.', styrka: 'Stark uppför', platt: 0.99, uppfor: 1.07 },
    { namn: 'Charlotte Kalla',   tofs: true, grupp: 'legend', drakt: 'sverige',  fakta: 'Har nio OS-medaljer och vann det allra första guldet i OS 2018.', styrka: 'Snabb på platten', platt: 1.05, uppfor: 0.99 },
    { namn: 'Ebba Andersson',    tofs: true, grupp: 'svensk', drakt: 'sverige',  fakta: 'Vann femmilen i OS 2026, den första för damer i OS.', styrka: 'Svår att skaka av', platt: 1.01, uppfor: 1.02, slut: 1.02 },
    { namn: 'Edvin Anger',       grupp: 'svensk', drakt: 'sverige',  fakta: 'Tog två brons på VM 2025, i stafett och sprintstafett.', styrka: 'Stark på upploppet', platt: 1.02, uppfor: 0.99, slut: 1.06 },
    { namn: 'Calle Halfvarsson', grupp: 'svensk', drakt: 'sverige',  fakta: 'Var med och vann världscupens mixedstafett i Falun 2023.', styrka: 'Offensiv start', platt: 1.01, uppfor: 1.0, start: 1.1 },
    { namn: 'Frida Karlsson',    tofs: true, grupp: 'svensk', drakt: 'sverige',  fakta: 'Vann två individuella guld i OS 2026.', styrka: 'Hög fart hela loppet', platt: 1.03, uppfor: 1.02 },
    { namn: 'Jonna Sundling',    tofs: true, grupp: 'svensk', drakt: 'sverige',  fakta: 'Vann sprintstafetten i OS 2026 med Maja Dahlqvist.', styrka: 'Explosiv i andra backen', platt: 1.02, uppfor: 1.0, backe2: 1.12 },
    { namn: 'Linn Svahn',        tofs: true, grupp: 'svensk', drakt: 'sverige',  fakta: 'Vann OS-guld i sprint 2026.', styrka: 'Snabb spurt', platt: 1.02, uppfor: 0.99, slut: 1.08 },
    { namn: 'Jessie Diggins',    tofs: true, grupp: 'utland', drakt: 'usa',      fakta: 'Var med och tog USA:s första OS-guld i längdskidor, 2018.', styrka: 'Snabb nedför', platt: 1.02, uppfor: 1.0, nedfor: 0.86 },
    { namn: 'Iivo Niskanen',     grupp: 'utland', drakt: 'finland',  fakta: 'Har tagit guld i tre OS i rad: 2014, 2018 och 2022.', styrka: 'Stark i klassiskt', platt: 1.0, uppfor: 1.01, klassiskt: 1.04 }
  ],
  // tröja, byxor, detalj, mössa. Medaljer = så många samlade medaljer som krävs.
  drakter: {
    norge:    { namn: 'Norge',    troja: 0xc8202f, byxa: 0x14264d, detalj: 0xffffff, mossa: 0xc8202f, flagga: 'norge' },
    sverige:  { namn: 'Sverige',  troja: 0x0a5fb4, byxa: 0xffcd1f, detalj: 0xffcd1f, mossa: 0x0a5fb4, flagga: 'sverige' },
    finland:  { namn: 'Finland',  troja: 0xf4f7fa, byxa: 0x174a94, detalj: 0x1f5fb5, mossa: 0x1f5fb5, flagga: 'finland' },
    neutral:  { namn: 'Neutral',  troja: 0x4b5a63, byxa: 0x2a343a, detalj: 0xd9e0e4, mossa: 0x2a343a },
    skog:     { namn: 'Granskog', troja: 0x1f7a4d, byxa: 0x123b2a, detalj: 0xd9f26b, mossa: 0xd9f26b, medaljer: 10 },
    norrsken: { namn: 'Norrsken', troja: 0x17b890, byxa: 0x3b2a78, detalj: 0xb9ffdf, mossa: 0x7a4be0, medaljer: 25 },
    guld:     { namn: 'Mästare',  troja: 0xe8ae1a, byxa: 0x1b1b1f, detalj: 0xffffff, mossa: 0xe8ae1a, medaljer: 50 },
    ylle:     { dold: true, troja: 0x1f5796, byxa: 0x1f4676, detalj: 0xf0c02c, mossa: 0xf0c02c, flagga: 'sverige' },
    attiotal: { dold: true, troja: 0xffcd1f, byxa: 0x0a5fb4, detalj: 0x0a5fb4, mossa: 0x0a5fb4, flagga: 'sverige' },
    usa:      { dold: true, troja: 0x1d2f5f, byxa: 0x1d2f5f, detalj: 0xd23a43, mossa: 0xf4f7fa, flagga: 'usa' },
    coach:    { dold: true, troja: 0xff7a1a, byxa: 0x22282d, detalj: 0xfff3a6, mossa: 0x22282d }
  },
  /* Skidboden. Priserna är i medaljpoäng. Lägre glid och ork är bättre, högre kraft och fäste är bättre. */
  medaljpoang: { guld: 3, silver: 2, brons: 1 },
  material: {
    tra:       { namn: 'Träskidor',        text: 'Tunga men trogna',                 farg: 0xb9854f, pris: 0,   kraft: 1.0,   ork: 1.0 },
    glasfiber: { namn: 'Glasfiberskidor',  text: 'Lättare och styvare',              farg: 0xd9323f, pris: 35,  kraft: 1.012, ork: 0.94 },
    kolfiber:  { namn: 'Kolfiberskidor',   text: 'Mycket lätta',                     farg: 0x23292f, pris: 90, kraft: 1.024, ork: 0.88 },
    bikaka:    { namn: 'Tävlingsskidor',   text: 'Kolfiber med bikakekärna',         farg: 0x24b6ee, pris: 160, kraft: 1.038, ork: 0.82 }
  },
  belag: {
    rafflor:   { namn: 'Räflor',           text: 'Fäster överallt men glider trögt', farg: 0xd8cfc0, pris: 0,   glid: 1.0,  faste: 1.0 },
    stighud:   { namn: 'Stighudar',        text: 'Bäst fäste uppför',                farg: 0xc9a56a, pris: 25,  glid: 0.98, faste: 1.025 },
    grafit:    { namn: 'Grafitbelag',      text: 'Glider bra i alla spår',           farg: 0x3a4046, pris: 65,  glid: 0.94, faste: 1.005 },
    sintrat:   { namn: 'Sintrat racingbelag', text: 'Snabbast glid',                 farg: 0xff8a2a, pris: 120, glid: 0.90, faste: 1.01 }
  },
  // Vallan räcker ett visst antal lopp. hart och nysno är glidet i varje före.
  valla: {
    ingen:    { namn: 'Ingen valla',       text: 'Bara skidorna' },
    paraffin: { namn: 'Paraffin',          text: 'Lite bättre glid i allt före', farg: 0xf2f2ea, pris: 5,  lopp: 3, hart: 0.975, nysno: 0.975 },
    rod:      { namn: 'Röd valla',         text: 'För hårt spår',                farg: 0xd9323f, pris: 12, lopp: 3, hart: 0.93,  nysno: 1.02 },
    bla:      { namn: 'Blå valla',         text: 'För nysnö',                    farg: 0x1f6fb8, pris: 12, lopp: 3, hart: 1.02,  nysno: 0.93 },
    fluor:    { namn: 'Fluorvalla',        text: 'Raketfart nedför. Förbjuden i riktiga tävlingar!', farg: 0xb6ff3b, hemlig: true, hart: 0.97, nysno: 0.97, nedfor: 0.66 }
  },
  // Koden till den hemliga burken lagras som en kontrollsumma. Ny kod: skriv kodsumma('NYKOD') i webbläsarens konsol.
  hemligKod: 2200716806,
  // Nationalsånger: ton (MIDI-nummer) och längd i taktslag. 0 är paus. Alla melodier är fria från upphovsrätt.
  hymner: {
    sverige: { titel: 'Du gamla, du fria', land: 'Sverige', tempo: 80, steg: 4, upp: .5, ton: 10, noter: '74 .5 74 1 70 .5 70 .5 70 1 72 .5 74 .5 74 1 72 .5 70 .5 69 1 0 .5 72 .5 72 1 69 .5 70 .5 72 .5 69 .5 74 .75 70 .25 67 2 65 1 0 .5 65 .5 70 1 70 .5 72 .5 69 1 69 .5 70 .5 67 .75 65 .25 67 .5 69 .5 65 1 0 .5 65 .5 70 .75 69 .25 70 .5 72 .5 74 .5 70 .5 75 .75 74 .25 72 2 70 1 0 .5 65 .5 70 .75 69 .25 70 .5 72 .5 74 .5 70 .5 75 .75 74 .25 72 2 70 3' },
    norge: { titel: 'Ja, vi elsker', land: 'Norge', tempo: 112, steg: 4, upp: 0, ton: 10, noter: '65 1.5 63 .5 62 1 60 1 58 1 60 1 62 1 63 1 65 1.5 67 .5 65 1 63 1 62 4 67 1.5 65 .5 63 1 62 1 60 1 62 1 63 1 65 1 65 1.5 67 .5 67 1 69 1 70 4 70 1.5 70 .5 69 .75 69 .25 67 .75 67 .25 65 2 62 2 67 1.5 67 .5 65 1 65 1 63 3 65 .75 65 .25 65 1 67 1 67 1 69 1 69 2 70 2 70 1.5 70 .5 69 1 70 1 72 3 72 .75 72 .25 72 1 74 1 75 1 74 1 72 2 70 1 69 .75 67 .25 65 1.75 67 .25 67 1 69 1 70 4' },
    finland: { titel: 'Vårt land', land: 'Finland', tempo: 94, steg: 3, upp: 1.5, ton: 9, noter: '64 .5 61 .5 62 .5 64 1.5 69 .5 71 .75 64 .25 73 2 69 1 66 .75 71 .25 69 1 68 1 69 2 64 1 71 .75 69 .25 68 .5 66 .5 64 .5 62 .5 61 .5 66 .5 64 1 64 1 71 .75 69 .25 68 .5 66 .5 64 .5 62 .5 61 .5 66 .5 64 1.5 64 .5 69 .75 64 .25 61 .5 64 .5 69 .5 71 .5 73 2 69 1 66 .75 71 .25 69 1 68 1 69 3' },
    usa: { titel: 'The Star-Spangled Banner', land: 'USA', tempo: 108, steg: 3, upp: 1, ton: 10, noter: '77 .75 74 .25 70 1 74 1 77 1 82 2 86 .75 84 .25 82 1 74 1 76 1 77 2 77 .5 77 .5 86 1.5 84 .5 82 1 81 2 79 .75 81 .25 82 1 82 1 77 1 74 1 70 1 77 .75 74 .25 70 1 74 1 77 1 82 2 86 .75 84 .25 82 1 74 1 76 1 77 2 77 .5 77 .5 86 1.5 84 .5 82 1 81 2 79 .75 81 .25 82 1 82 1 77 1 74 1 70 1 86 .5 86 .5 86 1 87 1 89 1 89 2 87 .5 86 .5 84 1 86 1 87 1 87 2 87 1 86 1.5 84 .5 82 1 81 2 79 .5 81 .5 82 1 74 1 76 1 77 2 77 1 82 1 82 1 82 .5 81 .5 79 1 79 1 79 1 84 1 87 .5 86 .5 84 .5 82 .5 82 1 81 1 77 .5 77 .5 82 1.5 84 .5 86 .5 87 .5 89 2 82 .5 84 .5 86 1.5 87 .5 84 1 82 3' },
    neutral: { titel: 'Segerfanfar', land: '', tempo: 126, steg: 4, upp: 0, ton: 10, noter: '70 .75 70 .25 74 1 77 1 82 2 77 .5 79 .5 81 1 82 3' }
  }
};

/* ---------- Hjälpfunktioner ---------- */
const $ = id => document.getElementById(id);
const klam = (v, a, b) => v < a ? a : v > b ? b : v;
const mjuk = (a, b, v) => { v = klam((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const bland = (a, b, t) => a + (b - a) * t;
const slump = (a, b) => a + Math.random() * (b - a);
const blanda = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
function froslump(f) { return () => { f |= 0; f = f + 0x6D2B79F5 | 0; let t = Math.imul(f ^ f >>> 15, 1 | f); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ordningstal = n => ['etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa', 'sjua'][n - 1] || n + ':a';
const tidtext = t => { const d = Math.round(t * 10); return Math.floor(d / 600) + ':' + String(Math.floor(d / 10) % 60).padStart(2, '0') + ',' + d % 10; };

/* ---------- Sparning (via portalen, annars bara i minnet) ---------- */
const STANDARD = { v: 1, basta: {}, medaljer: { guld: 0, silver: 0, brons: 0 }, lopp: 0, segrar: 0, niva: REGLER.svarighet.start, forluster: 0, drakt: 'norge', land: 'norge', material: 'tra', belag: 'rafflor', valla: 'ingen', ager: ['tra', 'rafflor'], burkar: {}, spenderat: 0, hemlig: false, banor: {}, banrekord: {}, bana: 'falun', teknik: 'klassiskt', ljus: 'dag', ljud: true, senaste: [] };
let sparat = JSON.parse(JSON.stringify(STANDARD)), harLast = false;
function lasSparat() {
  let d = null; try { d = window.portal && window.portal.data; } catch (e) {}
  if (harLast || !d || typeof d !== 'object') return;
  harLast = true;
  sparat = Object.assign({}, sparat, d, { basta: Object.assign({}, d.basta), medaljer: Object.assign({ guld: 0, silver: 0, brons: 0 }, d.medaljer) });
  if (!REGLER.drakter[sparat.drakt] || REGLER.drakter[sparat.drakt].dold) sparat.drakt = 'norge';
  for (const k of ['banor', 'banrekord']) if (!sparat[k] || typeof sparat[k] !== 'object' || Array.isArray(sparat[k])) sparat[k] = {};
  if (!sparat.banor[sparat.bana]) sparat.bana = 'falun';
  if (!Array.isArray(sparat.ager)) sparat.ager = []; for (const g of ['tra', 'rafflor']) if (!sparat.ager.includes(g)) sparat.ager.push(g);
  if (!REGLER.material[sparat.material] || !sparat.ager.includes(sparat.material)) sparat.material = 'tra';
  if (!REGLER.belag[sparat.belag] || !sparat.ager.includes(sparat.belag)) sparat.belag = 'rafflor';
  if (!sparat.burkar || typeof sparat.burkar !== 'object') sparat.burkar = {}; sparat.burkar = Object.assign({}, sparat.burkar); sparat.spenderat = Math.max(0, +sparat.spenderat || 0);
  if (!REGLER.hymner[sparat.land]) sparat.land = 'norge'; if (!harValla(sparat.valla)) sparat.valla = 'ingen';
  if (!REGLER.teknik[sparat.teknik]) sparat.teknik = 'klassiskt';
  if (!Array.isArray(sparat.senaste)) sparat.senaste = [];
  sparat.niva = klam(+sparat.niva || 0, REGLER.svarighet.min, REGLER.svarighet.max);
}
function spara() { try { window.portal?.spara(JSON.parse(JSON.stringify(sparat))); } catch (e) {} }
const poang = () => Object.entries(REGLER.medaljpoang).reduce((n, [k, v]) => n + sparat.medaljer[k] * v, 0) - sparat.spenderat;
function harValla(id) { const v = REGLER.valla[id]; return id === 'ingen' || (!!v && (v.hemlig ? !!sparat.hemlig : sparat.burkar[id] > 0)); }
function kodsumma(t) { let h = 2166136261; for (const c of t.trim().toUpperCase()) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; }
const antalMedaljer = () => sparat.medaljer.guld + sparat.medaljer.silver + sparat.medaljer.brons;

/* ---------- Banan ---------- */
const V3 = THREE.Vector3, FALUN = Object.assign(REGLER.bana, { id: 'falun', titel: 'Lugnet i Falun' });
let LANGD = REGLER.bana.langd;
const STEG = 2, FORE = 60, EFTER = 90;
const raknaBana = () => {
  let p = REGLER.bana.punkter.map(([x, y]) => new V3(x, 0, REGLER.bana.egen ? y : y * 1.35));
  let c = new THREE.CatmullRomCurve3(p, false, 'centripetal'); c.arcLengthDivisions = 3000;
  const k = LANGD / c.getLength(); p.forEach(v => v.multiplyScalar(k));
  c = new THREE.CatmullRomCurve3(p, false, 'centripetal'); c.arcLengthDivisions = 3000;
  const q = c.getSpacedPoints(LANGD / STEG), ut = [];
  const d0 = q[0].clone().sub(q[1]).normalize(), d1 = q[q.length - 1].clone().sub(q[q.length - 2]).normalize();
  for (let s = -FORE; s < 0; s += STEG) ut.push(q[0].clone().addScaledVector(d0, -s));
  ut.push(...q);
  for (let s = STEG; s <= EFTER; s += STEG) ut.push(q[q.length - 1].clone().addScaledVector(d1, s));
  const mitt = new V3(); ut.forEach(v => mitt.add(v)); mitt.divideScalar(ut.length);
  ut.forEach(v => v.sub(mitt));
  ut.forEach((v, i) => { v.y = rahojd(i * STEG - FORE); });
  // Runda av profilens hörn
  for (let n = 0; n < 12; n++) { const h = ut.map(v => v.y); for (let i = 1; i < ut.length - 1; i++) ut[i].y = (h[i - 1] + h[i] * 2 + h[i + 1]) / 4; }
  return ut;
};
function rahojd(s) { const p = REGLER.bana.profil; for (let i = 1; i < p.length; i++) if (s <= p[i][0]) return bland(p[i - 1][1], p[i][1], (s - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; }
let bana = raknaBana(), NB = bana.length;
const hojdspann = () => { if (hojdspann.b !== bana) { const h = bana.map(v => v.y); hojdspann.b = bana; hojdspann.v = [Math.min(...h), Math.max(24, Math.max(...h) - Math.min(...h))]; } return hojdspann.v; };
function banIndex(s) { return klam((s + FORE) / STEG, 0, NB - 1.001); }
function hojd(s) { const f = banIndex(s), i = f | 0; return bland(bana[i].y, bana[i + 1].y, f - i); }
const lutning = s => (hojd(s + 5) - hojd(s - 5)) / 10;
const _a = new V3(), _b = new V3();
function riktning(s, ut) { const f = banIndex(s), i = f | 0, a = Math.max(0, i - 2), b = Math.min(NB - 1, i + 3); ut.copy(bana[b]).sub(bana[a]); const g = f - i, c = Math.min(NB - 1, b + 1); _b.copy(bana[c]).sub(bana[Math.min(a + 1, NB - 1)]); return ut.lerp(_b, g).normalize(); }
/** Punkt på banan. d > 0 är åt höger. */
function punkt(s, d, ut) { const f = banIndex(s), i = f | 0; riktning(s, _a); ut.copy(bana[i]).lerp(bana[i + 1], f - i); const l = Math.hypot(_a.x, _a.z); ut.x -= _a.z / l * d; ut.z += _a.x / l * d; return ut; }

/* ---------- 3D-värld ---------- */
let rit, scen, kam, sol, him, lamper = [], varld = {}, morkt = false, kvalitet = 1;
const C = h => new THREE.Color(h);
function farga(g, f) { const c = C(f), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const flytta = (g, x, y, z) => { g.translate(x, y, z); return g; };
const slaIhop = l => { const g = THREE.mergeGeometries(l.map(x => x.index ? x.toNonIndexed() : x)); return g; };
const lada = (b, h, d, f, x = 0, y = 0, z = 0) => flytta(farga(new THREE.BoxGeometry(b, h, d), f), x, y, z);
const ror = (r1, r2, h, f, x = 0, y = 0, z = 0, n = 7) => flytta(farga(new THREE.CylinderGeometry(r1, r2, h, n), f), x, y, z);
const kon = (r, h, f, x, y, z, n = 7) => flytta(farga(new THREE.ConeGeometry(r, h, n), f), x, y, z);
function ritduk(b, h, fn) { const c = document.createElement('canvas'); c.width = b; c.height = h; fn(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

const sidobredd = s => { const v = REGLER.bana.vatska; return 3.4 * Math.min(mjuk(v.fran - 22, v.fran - 2, s), 1 - mjuk(v.till + 2, v.till + 24, s)); };
let markhojd;

function byggVarld() {
  const B = REGLER.bana, egen = !!B.egen, tema = B.varld || { trad: 'gran', snofarg: '#ffffff', tathet: 1 };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), snomat = new THREE.MeshLambertMaterial({ vertexColors: true, color: tema.snofarg });
  varld.mat = mat;
  /* Terräng */
  const glest = []; for (let i = 0; i < NB; i += 3) glest.push(bana[i]);
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  bana.forEach(v => { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); });
  const MARG = 190, cell = Math.max(5.5, Math.sqrt((x1 - x0 + 380) * (z1 - z0 + 380) / 32000)), nx = Math.ceil((x1 - x0 + 2 * MARG) / cell), nz = Math.ceil((z1 - z0 + 2 * MARG) / cell);
  const bx = x0 - MARG, bz = z0 - MARG, hh = new Float32Array((nx + 1) * (nz + 1));
  const brus = (x, z) => Math.sin(x * .031 + 1.3) * Math.cos(z * .027) * 2.6 + Math.sin(x * .083 + z * .061) * 1.1 + Math.cos(z * .11 - x * .05) * .7;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = bx + i * cell, z = bz + j * cell; let sv = 0, sh = 0, md = 1e9;
    for (const v of glest) { const dx = v.x - x, dz = v.z - z, d = dx * dx + dz * dz, w = 1 / ((d + 4) * (d + 4) * (d + 4)); sv += w; sh += w * v.y; if (d < md) md = d; }
    md = Math.sqrt(md);
    hh[j * (nx + 1) + i] = sh / sv - .75 * (1 - mjuk(9, 15, md)) + mjuk(13, 60, md) * (brus(x, z) + 1.5) + mjuk(70, 190, md) * 26;
  }
  markhojd = (x, z) => { const fx = klam((x - bx) / cell, 0, nx - .001), fz = klam((z - bz) / cell, 0, nz - .001), i = fx | 0, j = fz | 0, u = fx - i, w = fz - j, r = nx + 1; return bland(bland(hh[j * r + i], hh[j * r + i + 1], u), bland(hh[(j + 1) * r + i], hh[(j + 1) * r + i + 1], u), w); };
  { const pos = [], fg = [], ix = [], f = froslump(5), a = C(0xf3f8fc), b = C(0xc9dcea), c = new THREE.Color();
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { pos.push(bx + i * cell, hh[j * (nx + 1) + i], bz + j * cell); c.copy(a).lerp(b, f() * .55); fg.push(c.r, c.g, c.b); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i, q = p + nx + 1; ix.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(fg, 3)); g.setIndex(ix); g.computeVertexNormals();
    scen.add(new THREE.Mesh(g, snomat)); }

  /* Spåret */
  const kors = (cols, uvw) => { const pos = [], uv = [], fg = [], ix = [], n = cols(0).length, p = new V3();
    for (let i = 0; i < NB; i++) { const s = i * STEG - FORE; cols(s).forEach(([d, y, f], k) => { punkt(s, d, p); pos.push(p.x, p.y + y, p.z); uv.push((d + 5.4) / 10.8, s / 5); const c = C(f || 0xffffff); fg.push(c.r, c.g, c.b); }); }
    for (let i = 0; i < NB - 1; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k, b = a + n; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(fg, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const yta = kors(() => [[-5.4, 0], [-2.7, 0], [0, 0], [2.7, 0], [5.4, 0]]);
  const spartex = tek => { const t = ritduk(512, 256, (c, b, h) => {
    c.fillStyle = '#edf4f9'; c.fillRect(0, 0, b, h); const f = froslump(3);
    for (let x = 0; x < b; x += 5) { c.fillStyle = `rgba(120,160,190,${.16 + f() * .1})`; c.fillRect(x, 0, 2, h); }
    for (let i = 0; i < 500; i++) { c.fillStyle = f() < .5 ? 'rgba(255,255,255,.5)' : 'rgba(150,185,210,.25)'; c.fillRect(f() * b, f() * h, 1 + f() * 3, 2 + f() * 7); }
    const m = b / 10.8;
    REGLER.bana.spar.forEach(d => { const x = (d + 5.4) * m;
      if (tek === 'klassiskt') [-.17, .17].forEach(o => { c.fillStyle = 'rgba(80,125,160,.75)'; c.fillRect(x + o * m - 3, 0, 6, h); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(x + o * m + 3, 0, 2, h); });
      else { c.strokeStyle = 'rgba(95,140,172,.26)'; c.lineWidth = 3; [0, 128].forEach(y => { c.beginPath(); c.moveTo(x + 4, y + 66); c.lineTo(x + 32, y + 4); c.moveTo(x - 4, y + 124); c.lineTo(x - 32, y + 62); c.stroke(); }); } });
  }); t.wrapT = THREE.RepeatWrapping; return t; };
  varld.ytmat = { skate: new THREE.MeshLambertMaterial({ map: spartex('skate'), color: tema.snofarg }), klassiskt: new THREE.MeshLambertMaterial({ map: spartex('klassiskt'), color: tema.snofarg }) };
  varld.yta = new THREE.Mesh(yta, varld.ytmat.klassiskt); scen.add(varld.yta);
  scen.add(new THREE.Mesh(kors(s => { const e = sidobredd(s); return [[5.4, 0, 0xd4e3ee], [5.5 + e, 0, 0xd4e3ee], [6.4 + e, .34, 0xffffff], [7.6 + e, .26, 0xf5fafd], [10.5 + e, -1.3, 0xe3eef5]]; }), snomat));
  scen.add(new THREE.Mesh(kors(() => [[-10.5, -1.3, 0xe3eef5], [-7.6, .26, 0xf5fafd], [-6.4, .34, 0xffffff], [-5.4, 0, 0xd4e3ee]]), snomat));

  /* Avstånd till banan för placering */
  const avstand = (x, z) => { let m = 1e9; for (const v of glest) { const d = (v.x - x) ** 2 + (v.z - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
  const arStadion = s => s < 95 || s > LANGD - 193 || (!egen && s > 985 && s < 1060);
  const inne = (x, z) => { if (egen) return false; const p = punkt(1330, 0, new V3()), q = punkt(30, 0, new V3()); return Math.hypot(x - (p.x + q.x) / 2, z - (p.z + q.z) / 2) < 62; };

  /* Skog: instansierade granar i block så att osynliga block hoppas över */
  const gran = tradgeometri(tema.trad, tema.tradfarg);
  gran.computeVertexNormals();
  const f = froslump(2027), block = new Map(), tr = [];
  const lagg = (x, z, sk) => { const k = Math.floor(x / 70) + ',' + Math.floor(z / 70); if (!block.has(k)) block.set(k, []); block.get(k).push([x, z, sk]); };
  const pp = new V3();
  for (let n = 0, N = Math.round(2600 * (egen ? Math.min(1.4, LANGD / 1408) * tema.tathet : 1)); n < N; n++) { const s = f() * (LANGD + 60) - 30, sida = f() < .5 ? -1 : 1, d = sida * (11.5 + Math.pow(f(), 1.7) * 62); punkt(s, d, pp);
    const av = avstand(pp.x, pp.z), krav = arStadion(s) ? 26 : 11 + (sida > 0 ? sidobredd(s) : 0); if (av < krav || inne(pp.x, pp.z)) continue; lagg(pp.x, pp.z, .75 + f() * .85); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new V3();
  varld.skog = [];
  block.forEach(l => { const m = new THREE.InstancedMesh(gran, mat, l.length); l.forEach(([x, z, k], i) => { E.set((f() - .5) * .06, f() * 6.3, (f() - .5) * .06); M.compose(pp.set(x, markhojd(x, z) - .25, z), Q.setFromEuler(E), S.set(k * (.85 + f() * .3), k, k * (.85 + f() * .3))); m.setMatrixAt(i, M); }); m.computeBoundingSphere(); m.userData.fullt = l.length; scen.add(m); varld.skog.push(m); });

  /* Publik */
  const jackor = [0xd9323f, 0x1f6fb8, 0xffcd1f, 0x2f8f62, 0xf07a2a, 0x7b4aa8, 0xffffff, 0x15a0b5, 0xe75a90], hud = [0xf0c6a2, 0xc98d63, 0x8a5a3c, 0xf6d5b8];
  const manniska = (jacka, h, m) => slaIhop([ror(.15, .17, .75, 0x2a3440, 0, .38, 0, 5), ror(.2, .25, .72, jacka, 0, 1.08, 0, 6), flytta(farga(new THREE.SphereGeometry(.15, 7, 5), h), 0, 1.6, 0), kon(.165, .24, m, 0, 1.76, 0, 6)]);
  const flaggor = [0x1565ad, 0xc8202f, 0xffffff];
  const plats = [], P = REGLER.bana.publik;
  const stall = (s0, s1, n, langt) => { for (let i = 0; i < n; i++) { const s = bland(s0, s1, f()), sida = f() < .5 ? -1 : 1, e = sida > 0 ? sidobredd(s) : 0, d = sida * (8.1 + e + Math.floor(f() * (langt ? 3 : 1.6)) * .95 + f() * .3); plats.push([s, d]); } };
  stall(-12, 62, P.stadion * .3, true); stall(LANGD - (egen ? 100 : 173), LANGD + 14, P.stadion * .7, true);
  B.toppar.forEach(t => stall(t - 53, t + 25, P.backar / B.toppar.length, true));
  for (let i = 0; i < P.langsSparet;) { const c = 70 + f() * (LANGD - 258), n = 2 + (f() * 6 | 0); stall(c, c + 5, n, false); i += n; }
  varld.publik = [];
  const grupper = Array.from({ length: 12 }, () => []);
  plats.forEach(([s, d]) => { punkt(s, d, pp); if (avstand(pp.x, pp.z) < 7.4) return; grupper[f() * 12 | 0].push([pp.x, pp.z, s, d]); });
  // Delas upp längs banan så att bara den publik som syns ritas
  grupper.forEach((g, gi) => { const geo = manniska(jackor[gi % jackor.length], hud[gi % hud.length], jackor[(gi * 4 + 2) % jackor.length]);
    for (let del = 0; del < 5; del++) { const l = g.filter(v => Math.min(4, Math.max(0, v[2]) / (LANGD / 5 + 8) | 0) === del); if (!l.length) continue;
      const m = new THREE.InstancedMesh(geo, mat, l.length); m.userData.folk = l.map(([x, z, s, d]) => { riktning(s, _a); const t = Math.atan2(d > 0 ? _a.z : -_a.z, d > 0 ? -_a.x : _a.x); return { x, z, y: Math.max(markhojd(x, z), hojd(s) - .15), v: t, k: .72 + f() * .4, fas: f() * 6.3, s }; });
      scen.add(m); varld.publik.push(m); } });
  uppdateraPublik(0, true);
  /* Flaggor i publiken */
  { const l = []; plats.filter((_, i) => i % 13 === 0).forEach(([s, d], i) => { punkt(s, d + Math.sign(d) * .5, pp); if (avstand(pp.x, pp.z) < 7.6) return; const y = markhojd(pp.x, pp.z), fl = i % 3; const bas = [lada(.05, 3, .05, 0xc9b28a, pp.x, y + 1.5, pp.z)];
      if (fl === 0) bas.push(lada(1.1, .7, .03, 0x1565ad, pp.x + .55, y + 2.65, pp.z), lada(.16, .7, .05, 0xffcd1f, pp.x + .4, y + 2.65, pp.z), lada(1.1, .15, .05, 0xffcd1f, pp.x + .55, y + 2.65, pp.z));
      else if (fl === 1) bas.push(lada(1.1, .7, .03, 0xc8202f, pp.x + .55, y + 2.65, pp.z), lada(.22, .7, .05, 0xffffff, pp.x + .4, y + 2.65, pp.z), lada(1.1, .2, .05, 0xffffff, pp.x + .55, y + 2.65, pp.z), lada(.1, .7, .07, 0x14264d, pp.x + .4, y + 2.65, pp.z), lada(1.1, .09, .07, 0x14264d, pp.x + .55, y + 2.65, pp.z));
      else bas.push(lada(1.1, .7, .03, 0xf7fafc, pp.x + .55, y + 2.65, pp.z), lada(.18, .7, .05, 0x1f5fb5, pp.x + .4, y + 2.65, pp.z), lada(1.1, .16, .05, 0x1f5fb5, pp.x + .55, y + 2.65, pp.z));
      l.push(...bas); });
    if (l.length) scen.add(new THREE.Mesh(slaIhop(l), mat)); }

  /* Skyltar och portaler */
  const skylttex = {}; const skylt = (t, bg, fg) => skylttex[t + bg] ||= ritduk(512, 96, (c, b, h) => { c.fillStyle = bg; c.fillRect(0, 0, b, h); c.fillStyle = fg; c.font = 'italic 800 66px "Avenir Next","Segoe UI",Roboto,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, b / 2, h / 2 + 4, b - 40); });
  const fargpar = [['#123f73', '#ffffff'], ['#ffffff', '#123f73'], ['#d9323f', '#ffffff'], ['#ffb545', '#0c2233']];
  const skyltgeo = slaIhop([0, Math.PI].map(v => { const g = new THREE.PlaneGeometry(5.2, .98); g.translate(0, 0, .02); g.rotateY(v); return g; })), skyltmat = {};
  const satt = (s, d, i) => { const t = REGLER.bana.skyltar[i % REGLER.bana.skyltar.length], [bg, fg] = fargpar[i % 4]; const m = skyltmat[t + bg] ||= new THREE.MeshLambertMaterial({ map: skylt(t, bg, fg), emissive: 0xffffff, emissiveMap: skylt(t, bg, fg), emissiveIntensity: .12 });
    const v = new THREE.Mesh(skyltgeo, m); punkt(s, d, v.position); v.position.y += .72; riktning(s, _a); v.rotation.y = Math.atan2(_a.x, _a.z) + (d > 0 ? Math.PI / 2 : -Math.PI / 2); scen.add(v); };
  varld.skyltmat = skyltmat;
  let si = 0; for (let s = 6; s < 62; s += 5.6) { satt(s, -7, si); satt(s, 7, si + 2); si++; }
  for (let s = LANGD - (egen ? 100 : 152); s < LANGD - 6; s += 5.6) { satt(s, -7, si); satt(s, 7, si + 2); si++; }
  (egen ? Array.from({ length: Math.floor((LANGD - 300) / 85) }, (_, i) => 118 + i * 85).filter(s => s < B.vatska.fran - 34 || s > B.vatska.till + 26) : [118, 300, 392, 404, 520, 700, 712, 800, 900, 1010, 1064, 1175]).forEach((s, i) => { satt(s, i % 2 ? 7 : -7, i); if (i % 3 === 0) satt(s + 8, i % 2 ? -7 : 7, i + 1); });
  const portal = (s, text, farg) => { const g = new THREE.Group(); g.add(new THREE.Mesh(slaIhop([lada(.7, 6.2, .7, farg, -6.6, 3.1, 0), lada(.7, 6.2, .7, farg, 6.6, 3.1, 0), lada(13.9, 2.5, .8, farg, 0, 6.4, 0)]), mat));
    const t = ritduk(1024, 184, (c, b, h) => { c.fillStyle = '#' + C(farg).getHexString(); c.fillRect(0, 0, b, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 800 104px "Avenir Next","Segoe UI",Roboto,sans-serif'; c.fillText(egen ? B.titel.toUpperCase() : 'SKID-VM 2027', b / 2, 64, b - 60); c.font = '800 54px "Avenir Next","Segoe UI",Roboto,sans-serif'; c.fillStyle = '#ffd98a'; c.fillText(egen ? text : text + '  ·  FALUN', b / 2, 146); });
    const m = new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 }); [1, -1].forEach(k => { const p = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 2.4), m); p.position.set(0, 6.4, k * .42); if (k < 0) p.rotation.y = Math.PI; g.add(p); });
    punkt(s, 0, g.position); riktning(s, _a); g.rotation.y = Math.atan2(_a.x, _a.z); scen.add(g); };
  portal(3, 'START', 0x123f73); portal(LANGD, 'MÅL', 0xb82330);
  { const l = [], p = new V3(); for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) { const q = lada(.6, .03, .6, (i + j) % 2 ? 0x1b2229 : 0xffffff); riktning(LANGD, _a); q.rotateY(Math.atan2(_a.x, _a.z)); punkt(LANGD + j * .6, -5.1 + i * .6, p); q.translate(p.x, p.y + .02, p.z); l.push(q); } scen.add(new THREE.Mesh(slaIhop(l), mat)); }

  /* Vätskekontroll */
  { const v = REGLER.bana.vatska, l = [], p = new V3(); riktning(v.mugg, _a); const r = Math.atan2(_a.x, _a.z);
    const del = [lada(.8, .08, 9, 0xf3f6f8, 0, .95, 0), lada(.75, .9, 8.8, 0x1f6fb8, 0, .47, 0)]; for (let i = 0; i < 14; i++) del.push(ror(.07, .05, .18, i % 2 ? 0xffb545 : 0xd9323f, (i % 3 - 1) * .2, 1.08, -4 + i * .6));
    const g = slaIhop(del); g.rotateY(r); punkt(v.mugg + 2, v.sidospar + 2.35, p); g.translate(p.x, p.y + .1, p.z); l.push(g);
    scen.add(new THREE.Mesh(slaIhop(l), mat));
    const t = ritduk(512, 160, (c, b, h) => { c.fillStyle = '#1f6fb8'; c.fillRect(0, 0, b, h); c.fillStyle = '#fff'; c.font = 'italic 800 100px "Avenir Next","Segoe UI",Roboto,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VÄTSKA →', b / 2, h / 2 + 4, b - 30); });
    const sk = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.4), new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .35, side: THREE.DoubleSide })); punkt(v.fran - 26, 8.6, sk.position); sk.position.y += 2.5; riktning(v.fran - 26, _a); sk.rotation.y = Math.atan2(_a.x, _a.z) + Math.PI; scen.add(sk);
    const mu = new THREE.Mesh(slaIhop([ror(.24, .17, .55, 0xffb545, 0, 0, 0, 10), ror(.25, .25, .08, 0xffffff, 0, .28, 0, 10)]), mat); punkt(v.mugg, v.sidospar, mu.position); mu.position.y += 1.1; varld.mugg = mu; scen.add(mu); }

  /* Hoppbackarna på Lugnet som landmärke */
  if (!egen) { const l = [], hopp = (x, z, h) => { const y = markhojd(x, z); l.push(lada(4, h, 4, 0xaebcc6, x, y + h / 2, z), lada(7, 4, 7, 0x7e909d, x, y + h, z)); const lp = h * 1.5, fall = h * .8, r = lada(4.4, 1, Math.hypot(lp, fall), 0xe6edf2); r.rotateX(Math.atan2(fall, lp)); r.translate(x, y + h - 2 - fall / 2, z + lp / 2); l.push(r); for (let i = 1; i < 4; i++) { const zz = z + lp * i / 4, t = y + h - 2 - fall * i / 4, m = markhojd(x, zz); if (t > m) l.push(lada(1.2, t - m, 1.2, 0x8fa0ad, x, (t + m) / 2, zz)); } };
    hopp(x1 + 95, z0 + 40, 52); hopp(x1 + 72, z0 + 78, 36); const m = new THREE.Mesh(slaIhop(l), mat); scen.add(m); varld.hopp = m; }

  /* Elljusspår */
  { const n = Math.floor(LANGD / 30) + 1, sg = slaIhop([ror(.09, .13, 7, 0x6d5a48, 0, 3.5, 0, 6), lada(.12, .12, 1.7, 0x6d5a48, 0, 6.9, .75)]), lg = farga(new THREE.BoxGeometry(.42, .2, .7), 0xffe2ab);
    const st = new THREE.InstancedMesh(sg, mat, n), lm = new THREE.MeshBasicMaterial({ color: 0xffe6b8 }), la = new THREE.InstancedMesh(lg, lm, n);
    const pt = ritduk(128, 128, (c, b) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,140,1)'); g.addColorStop(.45, 'rgba(255,190,100,.42)'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(0, 0, b, b); });
    const pg = new THREE.PlaneGeometry(26, 26); pg.rotateX(-Math.PI / 2);
    const po = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: pt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .3, fog: false }), n); const gl = [];
    varld.lampor = [];
    for (let i = 0; i < n; i++) { const s = i * 30 + 8, sida = i % 2 ? 1 : -1, e = sida > 0 ? sidobredd(s) : 0; punkt(s, sida * (7.4 + e), pp); riktning(s, _a); const v = Math.atan2(-_a.z * -sida, _a.x * -sida); Q.setFromEuler(E.set(0, v, 0)); M.compose(pp, Q, S.set(1, 1, 1)); st.setMatrixAt(i, M);
      const h = new V3(Math.sin(v) * 1.5, 6.78, Math.cos(v) * 1.5).add(pp); M.compose(h, Q, S); la.setMatrixAt(i, M); gl.push(h.x, h.y - .1, h.z); varld.lampor.push({ s, p: h.clone() });
      const g = punkt(s, sida * 2.6, new V3()); Q.setFromEuler(E.set(Math.asin(klam(-lutning(s), -1, 1)), Math.atan2(_a.x, _a.z), 0, 'YXZ')); M.compose(g.setY(g.y + .09), Q, S); po.setMatrixAt(i, M); }
    E.order = 'XYZ'; [st, la, po].forEach(m => { m.frustumCulled = false; scen.add(m); }); po.renderOrder = 1;
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3)); const sken = new THREE.Points(gg, new THREE.PointsMaterial({ map: pt, size: 5.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: .95 })); sken.frustumCulled = false; scen.add(sken);
    varld.natt = [po, sken]; varld.lampmat = lm;
    for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffcf8a, 0, 34, 1.3); scen.add(l); lamper.push(l); } }

  /* Himmel: stjärnor, måne, snöfall */
  { const p = []; for (let i = 0; i < 600; i++) { const a = f() * 6.283, h = .12 + f() * 1.3; p.push(Math.cos(a) * Math.cos(h) * 480, Math.sin(h) * 480, Math.sin(a) * Math.cos(h) * 480); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); varld.stjarnor = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfeaff, size: 1.9, sizeAttenuation: false, fog: false })); varld.stjarnor.frustumCulled = false; scen.add(varld.stjarnor);
    varld.mane = new THREE.Mesh(new THREE.CircleGeometry(15, 24), new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false })); scen.add(varld.mane); }
  { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = slump(-26, 26); p[i * 3 + 1] = slump(-3, 17); p[i * 3 + 2] = slump(-26, 26); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); varld.sno = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .11, transparent: true, opacity: .9 })); varld.sno.frustumCulled = false; scen.add(varld.sno); }

  /* Medaljer på banan */
  const mfarg = { guld: 0xf2b91d, silver: 0xc3ced6, brons: 0xc27a3a }; varld.mynt = {};
  Object.entries(mfarg).forEach(([k, c]) => { const a = farga(new THREE.CylinderGeometry(.42, .42, .1, 20), c); a.rotateX(Math.PI / 2); const r = farga(new THREE.TorusGeometry(.42, .065, 6, 20), 0xffffff); const b1 = lada(.15, .7, .04, 0x1f6fb8), b2 = lada(.15, .7, .04, 0xffcd1f); b1.rotateZ(.35); b1.translate(-.14, .72, 0); b2.rotateZ(-.35); b2.translate(.14, .72, 0); varld.mynt[k] = slaIhop([a, r, b1, b2]); });
  varld.myntmat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x554422 });
}
/** Träd i olika former. De bruna och vita delarna är lika, resten får banans färg. */
function tradgeometri(typ, farg) {
  const c = C(farg || '#285f49'), F = k => c.clone().multiplyScalar(k).getHex(), klot = (r, f, x, y, z, sy = 1) => { const g = new THREE.SphereGeometry(r, 8, 6); g.scale(1, sy, 1); return flytta(farga(g, f), x, y, z); }, stam = 0x5b4636, sno = 0xf4fafd;
  if (typ === 'lovtrad') return slaIhop([ror(.14, .24, 3, 0x8a7a68, 0, 1.5, 0, 5), klot(1.6, F(1), 0, 4.2, 0), klot(1.1, F(1.15), .9, 3.5, .3), klot(1.1, F(.85), -.8, 3.6, -.4), klot(1.05, sno, 0, 5.15, 0, .55)]);
  if (typ === 'palm') { const l = [ror(.13, .24, 4.6, 0x9a7a52, 0, 2.3, 0, 6)]; for (let i = 0; i < 7; i++) { const g = farga(new THREE.ConeGeometry(.34, 2.5, 4), F(i % 2 ? 1 : 1.2)); g.scale(1, 1, .3); g.rotateZ(-1.95); g.translate(1.15, 4.3, 0); g.rotateY(i * .9); l.push(g); } l.push(klot(.2, 0x7a5232, .18, 4.4, .1), klot(.2, 0x7a5232, -.15, 4.35, -.12)); return slaIhop(l); }
  if (typ === 'kristall') { const k = (r, h, x, z, lx, lz, f) => { const g = farga(new THREE.CylinderGeometry(0, r, h, 5), f); g.translate(0, h / 2, 0); g.rotateX(lx); g.rotateZ(lz); g.translate(x, 0, z); return g; }; return slaIhop([k(.8, 5.6, 0, 0, 0, 0, F(1)), k(.55, 3.6, .5, .2, .1, -.35, F(1.25)), k(.5, 3, -.5, .1, -.1, .4, F(.8)), k(.42, 2.4, 0, -.5, -.45, 0, F(1.1))]); }
  if (typ === 'klubba') return slaIhop([ror(.11, .11, 3.6, 0xffffff, 0, 1.8, 0, 6), (() => { const g = farga(new THREE.CylinderGeometry(1.35, 1.35, .45, 16), F(1)); g.rotateX(Math.PI / 2); g.translate(0, 4.5, 0); return g; })(), (() => { const g = farga(new THREE.TorusGeometry(.85, .14, 5, 18), 0xffffff); g.translate(0, 4.5, .2); return g; })(), (() => { const g = farga(new THREE.TorusGeometry(.85, .14, 5, 18), 0xffffff); g.translate(0, 4.5, -.2); return g; })()]);
  if (typ === 'svamp') return slaIhop([ror(.36, .5, 2.6, 0xf3e6d2, 0, 1.3, 0, 8), (() => { const g = farga(new THREE.SphereGeometry(1.7, 10, 6, 0, 6.283, 0, 1.57), F(1)); g.scale(1, .85, 1); g.translate(0, 2.4, 0); return g; })(), klot(.26, 0xffffff, .9, 3.35, .6), klot(.3, 0xffffff, -.7, 3.45, .7), klot(.26, 0xffffff, .1, 3.8, -.3), klot(.26, 0xffffff, -.6, 3.3, -1)]);
  if (typ === 'kaktus') return slaIhop([ror(.4, .46, 4, F(1), 0, 2, 0, 8), klot(.4, F(1), 0, 4, 0), ror(.22, .22, 1, F(.9), .75, 2.5, 0, 6), ror(.22, .22, 1.1, F(.9), -.75, 2.1, 0, 6), lada(.8, .3, .3, F(.9), .4, 2.05, 0), lada(.8, .3, .3, F(.9), -.4, 1.65, 0), klot(.3, sno, 0, 4.3, 0, .5)]);
  return slaIhop([ror(.16, .24, 1.6, stam, 0, .8, 0, 5), kon(1.9, 2.9, farg ? F(.85) : 0x21513f, 0, 2.6, 0), kon(1.5, 2.5, farg ? F(1) : 0x285f49, 0, 4.2, 0), kon(1.02, 2.2, farg ? F(1.15) : 0x2f6d54, 0, 5.8, 0), kon(1.45, 1.15, 0xeef6fb, 0, 3.55, 0), kon(1.1, 1.05, 0xf4fafd, 0, 5.03, 0), kon(.68, 1.35, 0xffffff, 0, 6.3, 0)]);
}
/** Byter bana: river den gamla världen och bygger en ny. */
function laddaBana(ny) {
  akare.forEach(a => a.figur && a.figur.bort()); if (coach) coach.bort(); akare = []; coach = spelare = lopp = null; $('namnlager').textContent = ''; namnrutor = [];
  scen.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { for (const k of ['map', 'emissiveMap']) if (o.material[k] && !Object.values(flaggtex).includes(o.material[k])) o.material[k].dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); });
  scen.clear(); scen.add(him, sol, sol.target); lamper = []; varld = {}; puff = null; REGLER.bana = ny; LANGD = ny.langd; bana = raknaBana(); NB = bana.length; byggVarld();
  if (kvalitet < 1) varld.skog.forEach(m => m.count = Math.ceil(m.userData.fullt * bland(.45, 1, kvalitet)));
}
const slumpaFore = () => REGLER.bana.fore || (Math.random() < .5 ? 'hart' : 'nysno');
/** Väljer bana i menyn. Id 'falun' är den vanliga. */
async function valjBana(id) {
  const ny = id !== 'falun' && sparat.banor?.[id] ? byggBana(sparat.banor[id], id) : null; sparat.bana = ny ? id : 'falun'; if (REGLER.bana.id === sparat.bana) return;
  $('laddar').hidden = false; await new Promise(k => setTimeout(k, 40)); try { laddaBana(ny || FALUN); } catch (e) { sparat.bana = 'falun'; laddaBana(FALUN); } $('laddar').hidden = true;
  if (ny && ny.ljus) sparat.ljus = ny.ljus; fore = slumpaFore(); sattLjus(sparat.ljus === 'kvall', fore === 'nysno'); if (lage === 'meny') kamera(0, true);
}
function uppdateraPublik(t, allt) {
  const M = uppdateraPublik.M ||= new THREE.Matrix4(), Q = uppdateraPublik.Q ||= new THREE.Quaternion(), S = new V3(), P = new V3(), Y = uppdateraPublik.Y ||= new V3(0, 1, 0), sp = spelare ? spelare.s : 0;
  for (const m of varld.publik) { const l = m.userData.folk; if (!allt && !l.some(o => Math.abs(o.s - sp) < 70)) continue;
    l.forEach((o, i) => { const nara = Math.abs(o.s - sp) < 60, h = nara ? Math.abs(Math.sin(t * 6 + o.fas)) * .26 : 0; Q.setFromAxisAngle(Y, o.v); M.compose(P.set(o.x, o.y + h, o.z), Q, S.setScalar(o.k)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; if (allt) m.computeBoundingSphere(); }
}
function sattLjus(natt, sno) {
  morkt = natt; const tf = REGLER.bana.varld ? C(REGLER.bana.varld.himmelfarg) : null, hf = tf ? natt ? tf.clone().multiplyScalar(.16) : tf : natt ? 0x101d33 : sno ? 0xc3d3df : 0xa9cde8;
  scen.background = C(hf); scen.fog = new THREE.Fog(tf ? natt ? tf.clone().multiplyScalar(.16) : tf.clone().lerp(C(0xffffff), .3) : natt ? 0x101d33 : sno ? 0xc9d8e3 : 0xbfd9ea, natt ? 22 : 45, natt ? 125 : sno ? 165 : 250);
  him.color.set(natt ? 0x5f7fae : 0xe4f1ff); him.groundColor.set(natt ? 0x27364f : 0x9db7ca); him.intensity = natt ? 1.15 : sno ? 2.1 : 1.75;
  sol.color.set(natt ? 0x93b4ea : 0xffe9c9); sol.intensity = natt ? .5 : sno ? .8 : 2.1;
  varld.natt.forEach(m => m.visible = natt); varld.lampmat.color.set(natt ? 0xffe6b8 : 0x9aa7b0); varld.stjarnor.visible = natt && !sno; varld.mane.visible = natt && !sno;
  Object.values(varld.skyltmat).forEach(m => m.emissiveIntensity = natt ? .4 : .1);
  varld.sno.geometry.setDrawRange(0, sno ? 900 : natt ? 90 : 0); 
}

/* ---------- Åkarfigurer ---------- */
const flaggtex = {};
function flagga(n) { return flaggtex[n] ||= ritduk(96, 60, (c, b, h) => { const r = (f, x, y, w, k) => { c.fillStyle = f; c.fillRect(x, y, w, k); };
  if (n === 'sverige') { r('#1565ad', 0, 0, b, h); r('#ffcd1f', 28, 0, 13, h); r('#ffcd1f', 0, 24, b, 12); }
  else if (n === 'norge') { r('#c8202f', 0, 0, b, h); r('#fff', 26, 0, 18, h); r('#fff', 0, 21, b, 18); r('#14264d', 30, 0, 10, h); r('#14264d', 0, 25, b, 10); }
  else if (n === 'finland') { r('#fff', 0, 0, b, h); r('#1f5fb5', 27, 0, 15, h); r('#1f5fb5', 0, 22, b, 15); }
  else { for (let i = 0; i < 13; i++) r(i % 2 ? '#fff' : '#c8303c', 0, i * h / 13, b, h / 13 + 1); r('#22376b', 0, 0, 42, 32); c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) c.fillRect(5 + i % 4 * 10, 5 + (i / 4 | 0) * 10, 3, 3); } }); }
const UPP = new V3(0, 1, 0), _d = new V3(), _q = new THREE.Quaternion();
/** Lägger ett ben eller en arm mellan två punkter. */
function mellan(m, a, b) { _d.copy(a).sub(b); const l = _d.length() || .001; m.position.copy(a); m.quaternion.setFromUnitVectors(UPP, _d.divideScalar(l)); m.scale.y = l; }
function led(a, b, l, bak, ut) { ut.copy(a).add(b).multiplyScalar(.5); const d = a.distanceTo(b), o = Math.sqrt(Math.max(0, l * l - d * d / 4)); ut.z += o * bak; ut.y += o * .12; return ut; }
class Figur {
  constructor(draktnamn, skidfarg, belag = 'grafit', tofs = false) {
    const d = REGLER.drakter[draktnamn], mat = varld.mat; this.g = new THREE.Group();
    const M = g => { const m = new THREE.Mesh(g, mat); this.g.add(m); return m; };
    const seg = (r1, r2, f) => { const g = farga(new THREE.CylinderGeometry(r1, r2, 1, 7), f); g.translate(0, -.5, 0); return g; };
    const bal = [ror(.215, .165, .5, d.troja, 0, .29, 0, 9), ror(.218, .2, .13, d.detalj, 0, .33, 0, 9), flytta(farga(new THREE.SphereGeometry(.205, 9, 6), d.troja), 0, .52, 0), ror(.17, .18, .16, d.byxa, 0, 0, 0, 9), ror(.06, .07, .12, 0xf0c6a2, 0, .72, .02, 6), flytta(farga(new THREE.SphereGeometry(.135, 10, 8), 0xf0c6a2), 0, .86, .04)];
    const mo = farga(new THREE.SphereGeometry(.148, 10, 6, 0, 6.283, 0, 1.75), d.mossa); mo.rotateX(-.25); mo.translate(0, .885, .025); bal.push(mo); const band = ror(.15, .15, .045, d.detalj, 0, .885, .02, 10); bal.push(band);
    bal.push(lada(.2, .055, .06, 0x1a2430, 0, .875, .15));
    this.bal = M(slaIhop(bal));
    if (d.flagga) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.25, .16), new THREE.MeshLambertMaterial({ map: flagga(d.flagga) })); p.rotation.y = Math.PI; p.position.set(0, .47, -.212); p.rotation.x = .05; this.bal.add(p); }
    if (tofs) { const h = REGLER.harfarg, sn = flytta(farga(new THREE.SphereGeometry(.05, 7, 5), d.detalj), 0, 0, 0), t = farga(new THREE.CylinderGeometry(.052, .07, .17, 7), h), t2 = farga(new THREE.ConeGeometry(.07, .26, 7), h); t.translate(0, -.1, 0); t2.rotateX(Math.PI); t2.translate(0, -.31, 0); this.tofs = new THREE.Mesh(slaIhop([sn, t, t2]), mat); this.tofs.position.set(0, .84, -.13); this.tofs.scale.setScalar(1.35); this.bal.add(this.tofs); this.svang = Math.random() * 6; }
    const under = [lada(.066, .008, 1.7, REGLER.belag[belag].farg, 0, .002, .05)]; if (belag === 'rafflor') for (let i = 0; i < 7; i++) under.push(lada(.07, .012, .025, 0x7a6a55, 0, -.001, -.2 + i * .07)); if (belag === 'stighud') under.push(lada(.05, .014, .5, 0xe8d3a4, 0, 0, 0));
    const skida = slaIhop([...under, lada(.075, .03, 1.75, skidfarg, 0, .02, .05), (() => { const g = lada(.075, .025, .26, skidfarg); g.rotateX(-.5); g.translate(0, .075, 1.02); return g; })(), lada(.1, .12, .29, 0xf2f5f7, 0, .1, 0)]);
    const stav = farga(new THREE.CylinderGeometry(.014, .011, 1, 5), 0x2a3238); stav.translate(0, -.5, 0);
    this.del = [1, -1].map(sida => ({ sida, lar: M(seg(.092, .075, d.byxa)), vad: M(seg(.075, .055, d.byxa)), over: M(seg(.066, .055, d.troja)), under: M(seg(.055, .045, d.detalj)), hand: M(farga(new THREE.SphereGeometry(.06, 6, 5), 0x1f262c)), skida: M(skida), stav: M(stav), fot: new V3(sida * .13, .13, 0), nav: new V3(sida * .25, 1, .3), vrid: 0 }));
    const sk = new THREE.Mesh(new THREE.CircleGeometry(.55, 16), new THREE.MeshBasicMaterial({ color: 0x23486a, transparent: true, opacity: .28, depthWrite: false })); sk.rotation.x = -Math.PI / 2; sk.position.y = .035; sk.scale.set(.75, 1.25, 1); this.g.add(sk);
    this.hoft = new V3(0, .92, 0); this.lut = .35; this.sidled = 0; scen.add(this.g);
  }
  /** sida: glidande fot (+1 vänster), p: hur långt in i steget (0–1) */
  stall(dt, teknik, sida, p, lage) {
    const k = 1 - Math.exp(-dt * 16), sm = p * p * (3 - 2 * p); let hy = .9, hx = 0, lut = .42;
    const mal = { f: {}, h: {} };
    if (lage === 'ramlat') { hy = .8; lut = .5; for (const s of [1, -1]) { mal.f[s] = [s * .3, .13 + (s > 0 ? .1 : 0), s * .22, s * .5]; mal.h[s] = [s * .5, 1.15, .3]; } }
    else if (lage === 'huk') { hy = .66; lut = 1.12; for (const s of [1, -1]) { mal.f[s] = [s * .14, .13, 0, 0]; mal.h[s] = [s * .16, .8, .42]; } }
    else if (lage === 'jubel') { hy = 1; lut = -.02; const b = Math.sin(p * 6.283) * .06; for (const s of [1, -1]) { mal.f[s] = [s * .16, .13, 0, 0]; mal.h[s] = [s * .42, 1.95 + b, .05]; } }
    else if (lage === 'pall') { hy = 1; lut = 0; for (const s of [1, -1]) { mal.f[s] = [s * .12, .13, 0, 0]; mal.h[s] = [s * .3, .86, .06]; } }
    else if (lage === 'sta') { hy = .99; lut = .2; for (const s of [1, -1]) { mal.f[s] = [s * .13, .13, 0, 0]; mal.h[s] = [s * .26, 1.02, .34]; } }
    else if (teknik === 'skate') {
      hx = bland(-sida * .13, sida * .17, sm); hy = .86 + Math.sin(p * 3.14) * .05; lut = .38 + Math.cos(p * 3.14) * .16;
      mal.f[sida] = [sida * bland(.1, .24, p), .13, bland(.12, .2, p), sida * .2];
      mal.f[-sida] = [-sida * bland(.42, .12, sm), .13 + Math.sin(p * 3.14) * .15, bland(-.42, .02, sm), -sida * .24];
      const tag = p < .5 ? p * 2 : 1 - (p - .5) * 2; for (const s of [1, -1]) mal.h[s] = [s * .27, bland(1.32, .82, tag), bland(.5, -.4, tag)];
    } else {
      hy = .88 + Math.sin(p * 3.14) * .03; lut = .44; const z = bland(-.42, .4, sm);
      mal.f[sida] = [sida * .12, .13 + Math.max(0, Math.sin(p * 3.14) - .5) * .06, z, 0]; mal.f[-sida] = [-sida * .12, .13 + Math.max(0, p - .55) * .28, -z * 1.05, 0];
      mal.h[sida] = [sida * .27, bland(1.22, .86, sm), -z * 1.15 + .06]; mal.h[-sida] = [-sida * .27, bland(.86, 1.22, sm), z * 1.15 + .06];
    }
    this.hoft.x += (hx - this.hoft.x) * k; this.hoft.y += (hy - this.hoft.y) * k; this.lut += (lut - this.lut) * k;
    const b = this.bal; b.position.copy(this.hoft); b.rotation.set(this.lut, 0, -this.hoft.x * .5);
    if (this.tofs) { const fart = lage === 'pall' || lage === 'sta' || lage === 'jubel' ? 0 : 1; this.svang += dt * (fart ? 7 : 1.5); this.tofs.rotation.set((fart ? .55 : .22) + Math.sin(this.svang * 1.7) * .08 * fart, 0, Math.sin(this.svang) * (fart ? .32 : .05)); }
    for (const e of this.del) { const f = mal.f[e.sida], h = mal.h[e.sida];
      e.fot.x += (f[0] - e.fot.x) * k; e.fot.y += (f[1] - e.fot.y) * k; e.fot.z += (f[2] - e.fot.z) * k; e.vrid += (f[3] - e.vrid) * k; e.nav.x += (h[0] + this.hoft.x * .6 - e.nav.x) * k; e.nav.y += (h[1] - e.nav.y) * k; e.nav.z += (h[2] - e.nav.z) * k;
      const H = _h.set(e.sida * .095, 0, 0).add(this.hoft); led(H, e.fot, .455, 1, _k); mellan(e.lar, H, _k); mellan(e.vad, _k, e.fot);
      _s.set(e.sida * .215, .53, 0).applyEuler(b.rotation).add(this.hoft); led(_s, e.nav, .33, -1, _k); _k.x += e.sida * .05; mellan(e.over, _s, _k); mellan(e.under, _k, e.nav); e.hand.position.copy(e.nav);
      e.skida.position.set(e.fot.x, e.fot.y - .13, e.fot.z); e.skida.rotation.set(Math.max(0, e.fot.y - .15) * .5, e.vrid, 0);
      const huk = lage === 'huk', ju = lage === 'jubel'; _t.set(e.nav.x + e.sida * .08, ju ? e.nav.y + 1.1 : huk ? .72 : .04, ju ? .1 : e.nav.z - (huk ? 1.15 : .62)); mellan(e.stav, e.nav, _t); e.stav.scale.y = 1.32; }
  }
  bort() { scen.remove(this.g); this.g.traverse(o => { if (o.geometry && o.geometry !== undefined) o.geometry.dispose(); }); }
}
const _h = new V3(), _k = new V3(), _s = new V3(), _t = new V3();

/* ---------- Loppet ---------- */
let lage = 'meny', lopp = null, spelare = null, akare = [], coach = null, coachsyns = null;
let fore = Math.random() < .5 ? 'hart' : 'nysno';
function valjStartfalt() {
  let val, n = 0; const F = REGLER.startfalt;
  do { val = []; for (const g in F) val.push(...blanda(REGLER.akare.filter(a => a.grupp === g)).slice(0, F[g])); } while (n++ < 30 && val.every(a => sparat.senaste.includes(a.namn)) && sparat.senaste.length);
  return val;
}
/** Hur bra utrustningen är, från 0 (träskidor med räflor) till 1 (det bästa i boden). */
const utrustningsgrad = () => ['material', 'belag'].reduce((n, slag) => { const k = Object.keys(REGLER[slag]); return n + Math.max(0, k.indexOf(sparat[slag])) / (k.length - 1) / 2; }, 0);
const handikapp = () => bland(REGLER.svarighet.utanUtrustning, REGLER.svarighet.fullUtrustning, utrustningsgrad());
const nivan = () => REGLER.svarighet.lastNiva ?? sparat.niva + handikapp();
const forlatelse = () => REGLER.rytm.forlatande * bland(1.3, .9, (REGLER.svarighet.lastNiva ?? sparat.niva) / REGLER.svarighet.max);

function nyttLopp() {
  akare.forEach(a => a.figur && a.figur.bort()); if (coach) coach.bort(); if (lopp) lopp.mynt.forEach(m => m.mesh && scen.remove(m.mesh));
  varld.yta.material = varld.ytmat[sparat.teknik]; sattLjus(sparat.ljus === 'kvall', fore === 'nysno');
  const falt = valjStartfalt(); sparat.senaste = falt.map(a => a.namn);
  const platser = [[0, 1], [0, 0], [0, 2], [0, 3], [-3.4, 0], [-3.4, 2], [-3.4, 3]];
  const ny = (data, i) => { const [s, sp] = platser[i]; return { data, s, spar: sp, d: REGLER.bana.spar[sp], v: 0, sida: i % 2 ? 1 : -1, sedan: 0, takt: .6, mal: null, bytt: 0, stum: 0, huk: false, dagsform: slump(...REGLER.tempo.dagsform), vag: [slump(...REGLER.tempo.langd), slump(0, 6.28), slump(0, 6.28)], tempo: 1, pass: [], figur: new Figur(data.drakt, data.skidfarg, data.belag, data.tofs) }; };
  spelare = ny({ namn: 'Du', drakt: sparat.drakt, skidfarg: REGLER.material[sparat.material].farg, belag: sparat.belag }, 0);
  const mt = REGLER.material[sparat.material], be = REGLER.belag[sparat.belag], va = REGLER.valla[sparat.valla]; spelare.skida = { kraft: mt.kraft, ork: mt.ork, faste: be.faste, glid: be.glid * (va[fore] || 1), nedfor: va.nedfor || 1 };
  if (sparat.burkar[sparat.valla] > 0) { sparat.burkar[sparat.valla]--; spara(); }
  Object.assign(spelare, { jag: true, ork: REGLER.ork.start, syra: 0, effekt: 0, rytmkval: 0, slag: 0, bra: 0, fel: 0, iSidospar: false, krockar: 0, krocktid: 0, vingel: 0, spurtar: 0, spurtkansla: 0, stumkansla: 0, ramlar: 0, skydd: 0, fall: 0, fallsida: 1 });
  akare = [spelare, ...falt.map((d, i) => ny(Object.assign({ skidfarg: 0x20262b }, d), i + 1))];
  coach = new Figur('coach', 0xffffff); coach.g.visible = false;
  // Medaljer: varannan plats byter spår så att man måste välja väg
  const mynt = [], typer = blanda(Object.entries(REGLER.bana.antalMedaljer).flatMap(([k, n]) => Array(n).fill(k))); let forra = 1;
  typer.forEach((typ, i) => { const s = bland(105, LANGD - 38, (i + .5) / typer.length) + slump(-14, 14), v = REGLER.bana.vatska; let sp; do sp = Math.random() * 4 | 0; while (sp === forra); forra = sp; if (s > v.fran - 10 && s < v.till + 5) sp = Math.min(sp, 1);
    const mesh = new THREE.Mesh(varld.mynt[typ], varld.myntmat); punkt(s, REGLER.bana.spar[sp], mesh.position); mesh.position.y += .95; scen.add(mesh); mynt.push({ typ, s, sp, mesh, tagen: false }); });
  varld.mugg.visible = true; coachsyns = null;
  lopp = { t: -3.6, mynt, tagna: { guld: 0, silver: 0, brons: 0 }, teknik: sparat.teknik, fore, niva: nivan(), handikapp: REGLER.svarighet.lastNiva == null ? handikapp() : 0, form: 1 + slump(-1, 1) * REGLER.svarighet.loppform, drack: false, tips: '', tipstid: 0, klar: false, efter: 0, sist: 9, visat: {}, ropTill: 0 }; $('coachbubbla').hidden = true;
  akare.forEach(placera); kamera(1, true); uppdateraNamn();
}
function idealTakt(a) { const l = klam((lutning(a.s) - .01) / .11, 0, 1), R = REGLER.rytm; return bland(R.platt, R.uppfor, l) * (lopp.teknik === 'skate' ? R.skateLangre : 1); }
const iVatska = s => s > REGLER.bana.vatska.fran && s < REGLER.bana.vatska.till;
const iCoach = s => s > REGLER.bana.coach.fran && s < REGLER.bana.coach.till;
const nedfor = s => lutning(s) < -.045;

/* ---------- Coachen ---------- */
/** Sekunder mellan två åkare, mätt där den som ligger efter var senast. */
function lucka(efter, fore) { for (let k = Math.max(0, efter.s) / 10 | 0; k >= 0; k--) if (efter.pass[k] !== undefined && fore.pass[k] !== undefined) return Math.max(0, efter.pass[k] - fore.pass[k]); return 0; }
const efternamn = b => b.data.namn.split(' ').pop(), sekunder = x => x.toFixed(1).replace('.', ',') + ' s';
/** Placering och avstånd till den närmaste, och till täten om den är en annan. */
function sekundering() {
  const o = ordning(), i = o.indexOf(spelare), nara = .15;
  if (i === 0) { const t = lucka(o[1], spelare); return t < nara ? `Du leder! ${efternamn(o[1])} är precis bakom.` : `Du leder! ${sekunder(t)} före ${efternamn(o[1])}.`; }
  const t = lucka(spelare, o[i - 1]); return `Du är ${ordningstal(i + 1)}` + (t < nara ? `, precis bakom ${efternamn(o[i - 1])}.` : `. ${sekunder(t)} upp till ${efternamn(o[i - 1])}.`) + (i > 1 ? ` ${sekunder(lucka(spelare, o[0]))} till täten.` : '');
}
/** Vilket spår som är fritt om någon ligger i vägen. */
function frittSpar() {
  const a = spelare, i_vagen = (n, bak, fram) => akare.some(b => b !== a && b.spar === n && b.s - a.s > bak && b.s - a.s < fram); if (a.spar > 3 || !i_vagen(a.spar, 0, 14)) return '';
  const h = a.spar < 3 && !i_vagen(a.spar + 1, -3, 14), v = a.spar > 0 && !i_vagen(a.spar - 1, -3, 14); return h || v ? `Spåret till ${h ? 'höger' : 'vänster'} är fritt.` : '';
}
/** Rådet efter tid och placering väljs efter läget i loppet. Det viktigaste kommer först. */
function coachrad(str) {
  const a = spelare, o = ordning(), i = o.indexOf(a), kvar = LANGD - a.s, V = REGLER.bana.vatska, f = i ? o[i - 1] : null, spar = frittSpar(), topp = REGLER.bana.toppar.find(t => t > a.s + 30 && t - a.s < 170);
  const tat = i ? lucka(a, o[0]) : 0, tar = i > 0 && lopp.tat !== undefined && lopp.tat - tat > .4; lopp.tat = tat;
  if (a.stum > 0 || a.syra > 65) return 'Ta det lugnt tills mjölksyran släpper.';
  if (kvar < 270) return a.ork > 12 ? 'Nu spurtar du ända in i mål!' : 'Håll takten hela vägen in!';
  if (str) return 'Följ min takt, så sparar du ork.';
  if (f && f.s - a.s < 16 && f.tempo < .93) return `${efternamn(f)} tröttnar. ${spar || 'Kör om!'}`;
  if (V.mugg > a.s && V.mugg - a.s < 330 && a.ork < 70 && !lopp.drack) return 'Drick snart. Vätskan står till höger.';
  if (spar) return spar + ' Kör om!';
  if (a.ork < 30) return 'Lägg dig bakom någon och spara ork.';
  if (topp) return 'Backe på gång. Korta stegen och öka takten.';
  if (tar) return 'Du tar in på täten!';
  if (i === 0 && lucka(o[1], a) > 3) return 'Fin lucka! Håll din takt.';
  if (a.syra < 30 && a.ork > 50) return 'Du är stark. Våga spurta!';
  return 'Bra takt. Fortsätt så!';
}
function coachsager(str, sek) { satt_('coachtid', sekundering()); satt_('coachrad', coachrad(str)); $('coachbubbla').hidden = false; lopp.ropTill = lopp.t + sek; }
/** Coachen pratar bara när hen är i bild. */
function coachkoll(nu) { if (!nu) $('coachbubbla').hidden = true; else if (lopp.t > lopp.ropTill) coachsager(nu, 4); }

function krock(sida) {
  const a = spelare, K = REGLER.krock; if (!K.pa || a.ramlar > 0 || a.skydd > 0 || a.mal !== null) return;
  a.krockar++; a.krocktid = K.glom; a.vingel = 1; ljud.duns();
  if (a.krockar < K.antal) { omdome(a.krockar === K.antal - 1 ? 'Krock! Du vinglar!' : 'Krock!', '#ffd0a0'); return; }
  a.krockar = 0; a.ramlar = K.ligger; a.fallsida = sida || (Math.random() < .5 ? 1 : -1); a.ork = Math.max(0, a.ork - K.ork); a.fall++; snopuff(a); stort('Du ramlade!', 1.5); ljud.fall();
}
function tryck(sida) { // sida: +1 vänster, -1 höger
  if (lage !== 'lopp' || !lopp || lopp.t < 0 || spelare.mal !== null || spelare.ramlar > 0) return;
  const a = spelare, T = idealTakt(a), kvot = a.sedan / T, f = forlatelse() * (iCoach(a.s) ? 1.35 : 1), e = Math.abs(Math.log(Math.max(.05, kvot)));
  if (nedfor(a.s) && !a.huk) { a.sida = sida; a.sedan = 0; a.effekt = .08; return; }
  let q, text = '', kl = '';
  if (a.slag === 0) { q = 1; }
  else if (sida === a.sida) { q = .35; a.syra += 2; text = 'Andra sidan!'; a.fel++; }
  else if (e < REGLER.rytm.perfekt * f) { q = 1.03; text = 'Perfekt!'; kl = '#bff5cf'; a.bra++; }
  else if (kvot < REGLER.spurt.fran && kvot >= REGLER.spurt.till && a.stum <= 0) { const S = REGLER.spurt, m = S.fran - kvot; q = S.bas + m * S.kraft; a.spurtar = .75; a.syra += S.syra + m * S.syraPerSteg; a.ork = Math.max(0, a.ork - S.ork); text = a.syra > 70 ? 'Mjölksyran kommer!' : 'Spurt!'; kl = a.syra > 70 ? '#ffc2c2' : '#ffe39a'; a.bra++; }
  else if (e < REGLER.rytm.bra * f) { q = .9; text = 'Bra'; a.bra++; }
  else if (kvot < 1) { q = kvot < .45 ? .92 : .98; a.syra += REGLER.ork.syraPerFelslag * klam(1.35 - kvot, .35, .8); text = 'För snabbt!'; kl = '#ffc2c2'; a.fel++; }
  else { q = kvot > 2.6 ? .7 : .72; text = 'Lite sent'; a.fel++; }
  a.kval = q; a.effekt = q; a.sida = sida; a.sedan = 0; a.slag++; a.rytmkval = bland(a.rytmkval, q >= .9 && kvot > .6 ? 1 : 0, .25);
  if (text) omdome(text, kl); ljud.tag(q);
}
function bytSpar(r) { // r: +1 höger
  const a = spelare; if (lage !== 'lopp' || !lopp || lopp.t < 0 || a.mal !== null || a.ramlar > 0) return;
  let n = a.spar + r; if (n === 4 && !(a.s > REGLER.bana.vatska.fran - 8 && a.s < REGLER.bana.vatska.till - 25)) return; if (n < 0 || n > 4) return;
  if (akare.some(b => b !== a && b.spar === n && Math.abs(b.s - a.s) < 1.7)) { omdome('Upptaget spår'); if (klocka - (a.sistknuff ?? -9) > .8) { a.sistknuff = klocka; krock(r); } return; }
  a.spar = n; ljud.svisch();
}
function steg(dt) {
  const L = lopp, F = REGLER.fysik, O = REGLER.ork, tek = REGLER.teknik[L.teknik], foref = tek[L.fore]; const innan = L.t; L.t += dt;
  if (innan < 0) { const n = Math.ceil(L.t); if (n !== L.sist && L.t > -3 && n <= 0) { L.sist = n; stort(n < 0 ? String(-n) : 'Kör!', n < 0 ? .9 : .8); ljud.pip(n < 0 ? 440 : 880); } if (L.t < 0) { akare.forEach(a => a.figur.stall(dt, L.teknik, a.sida, 0, 'sta')); return; } }
  // Taktiska spårval för motståndarna
  for (const a of akare) {
    a.sedan += dt; a.bytt -= dt; const lut = lutning(a.s), upp = klam(lut / .11, 0, 1), ned = lut < -.045; a.takt = idealTakt(a); const kvar = LANGD - a.s;
    let eff, luft = F.luft;
    if (a.jag) {
      a.huk = a.vill && a.mal === null && !(a.ramlar > 0); a.vingel = Math.max(0, a.vingel - dt * 1.3); a.skydd -= dt; if (a.krockar && (a.krocktid -= dt) <= 0) { a.krockar--; a.krocktid = REGLER.krock.glom; }
      if (a.ramlar > 0) { a.ramlar -= dt; a.v *= Math.exp(-dt * 3.2); if (a.ramlar <= 0) { a.ramlar = 0; a.skydd = REGLER.krock.skydd; a.slag = 0; a.effekt = 0; a.sedan = 0; a.v = Math.max(a.v, 1.5); omdome('Upp igen!', '#bff5cf'); } }
      if (a.stum > 0) a.stum -= dt; a.spurtar -= dt;
      { const k = 1 - Math.exp(-dt * 4), kor = a.mal === null && !(a.ramlar > 0); a.spurtkansla += ((kor && a.spurtar > 0 && !(a.stum > 0) ? 1 : 0) - a.spurtkansla) * k; a.stumkansla += ((kor && a.stum > 0 ? 1 : 0) - a.stumkansla) * k; }
      const sen = a.sedan / a.takt; eff = a.slag && !(a.ramlar > 0) ? a.effekt * (sen < 1.3 ? 1 : Math.max(0, 1 - (sen - 1.3) * 1.4)) : 0; if (a.huk) eff = 0;
      if (a.mal === null) {
        const drar = a.skida.ork * (O.platt + (O.uppfor - O.platt) * upp * (upp > .1 ? tek.orkUppfor : 1)) * bland(1.45, .85, a.rytmkval) * (iCoach(a.s) && a.rytmkval > .5 ? O.medCoach : 1);
        a.ork += (a.huk ? (ned ? O.vila : .3) : ned ? O.vila * .4 : -drar) * dt; a.ork = klam(a.ork, 0, 100); a.syra -= O.syraVila * (a.huk ? 1.8 : 1) * dt; a.syra = klam(a.syra, 0, 100);
        if (a.syra >= 99 && a.stum <= 0) { a.stum = O.stumTid; stort('Benen stumnar!', 1.4); tips('Ta det lugnt. Följ ringen.', 3); }
        if (a.stum > 0) { eff *= O.stumEffekt; a.syra = Math.min(a.syra, 45 + 54 * klam(a.stum / O.stumTid, 0, 1)); } if (a.ork < 1) eff *= O.tomEffekt;
      }
      eff *= a.skida.kraft * bland(1, a.skida.faste, upp); luft *= a.skida.glid * (ned ? a.skida.nedfor : 1);
    } else {
      const D = a.data, [vl, f1, f2] = a.vag; a.huk = ned; a.tempo = 1 + REGLER.tempo.vag * (.75 * Math.sin(a.s / vl * 6.283 + f1) + .25 * Math.sin(a.s / vl * 15 + f2)); a.takt /= bland(1, a.tempo, .7); if (a.sedan > a.takt) { a.sedan = 0; a.sida *= -1; }
      eff = ned ? 0 : (REGLER.svarighet.lagst + L.niva * REGLER.svarighet.perNiva) * bland(D.platt, D.uppfor, upp) * a.dagsform * a.tempo * L.form * (kvar < 330 ? D.slut || 1 : 1) * (a.s < 260 ? D.start || 1 : 1) * (a.s > (REGLER.bana.toppar[1] ?? -99) - 118 && a.s < (REGLER.bana.toppar[1] ?? -99) + 7 ? D.backe2 || 1 : 1) * (L.teknik === 'klassiskt' ? D.klassiskt || 1 : 1);
      if (ned) luft *= D.nedfor || 1;
    }
    eff *= bland(tek.platt, tek.uppfor, upp) * foref; if (a.huk) luft *= F.fartstallning;
    // Rygg och trängsel
    let fram = null; for (const b of akare) if (b !== a && b.spar === a.spar && b.s > a.s && b.s - a.s < 9 && (!fram || b.s < fram.s)) fram = b;
    if (fram && a.v > 4) luft *= F.ryggLuft;
    if (a.jag) { a.rygg = !!fram && a.v > 4; }
    else if (fram && fram.s - a.s < 5.5 && a.v > fram.v - .5 && a.bytt <= 0 && a.mal === null) { const val = blanda([a.spar - 1, a.spar + 1]).find(n => n >= 0 && n < 4 && !akare.some(b => b !== a && b.spar === n && b.s - a.s > -3 && b.s - a.s < 6)); if (val !== undefined) { a.spar = val; a.bytt = 1.4; } }
    if (a.mal !== null) { eff = a.jag ? 0 : 0; luft += .02; }
    const tyngd = -9.81 * lut * (lut > 0 ? F.uppforsFaktor : F.nedforsFaktor); let acc = eff * F.effekt / Math.max(a.v, 2.4) + tyngd - F.friktion - luft * a.v * a.v; if (a.mal !== null) acc -= .5; if (a.jag && a.stum > 0 && !ned && a.v > 3) acc -= O.stumBroms;
    a.v = klam(a.v + acc * dt, a.mal === null ? 0 : 0, 22); if (a.jag && a.mal === null && a.slag && !(a.ramlar > 0) && a.v < 1.2) a.v = 1.2;
    if (fram && !(fram.ramlar > 0) && !(a.ramlar > 0) && !(fram.skydd > 0) && fram.s - a.s < 2.5 && a.v > fram.v) { if (a.jag && a.v - fram.v > REGLER.krock.small) krock(0); a.v = Math.max(fram.v - .15, 0); if (a.jag && a.bytt <= 0 && a.mal === null) { a.bytt = 1.6; if (!(a.vingel > .4) && !(a.ramlar > 0)) omdome('Byt spår!'); } }
    if (a.s > LANGD + EFTER - 14 - akare.indexOf(a) * 4) a.v = 0;
    const s0 = a.s; a.s += a.v * dt; if (a.s > 0) a.pass[a.s / 10 | 0] ??= L.t;
    if (a.mal === null && a.s >= LANGD) { a.mal = L.t - (a.s - LANGD) / Math.max(a.v, .1); if (a.jag) imal(); }
    const dm = a.spar === 4 ? REGLER.bana.vatska.sidospar : REGLER.bana.spar[a.spar]; a.d += klam(dm - a.d, -dt * 5.2, dt * 5.2);
    if (a.jag) {
      if (a.spar === 4 && a.s > REGLER.bana.vatska.till - 8) a.spar = 3;
      if (a.spar === 4) a.v *= 1 - .055 * dt;
      if (!L.drack && a.spar === 4 && s0 < REGLER.bana.vatska.mugg && a.s >= REGLER.bana.vatska.mugg && Math.abs(a.d - REGLER.bana.vatska.sidospar) < 1.3) { L.drack = true; a.ork = Math.min(100, a.ork + REGLER.bana.vatska.ork); a.syra = Math.max(0, a.syra - 30); varld.mugg.visible = false; stort('Gott!', 1); omdome('+' + REGLER.bana.vatska.ork + ' ork', '#bff5cf'); ljud.mynt('silver'); }
      for (const m of L.mynt) if (!m.tagen && a.s > m.s - 1 && a.s < m.s + 1.2 && Math.abs(a.d - REGLER.bana.spar[m.sp]) < 1.05) { m.tagen = true; scen.remove(m.mesh); L.tagna[m.typ]++; omdome({ guld: 'Guld!', silver: 'Silver!', brons: 'Brons!' }[m.typ], '#ffe39a'); ljud.mynt(m.typ); }
    }
  }
  if (L.klar) { L.efter += dt; if (L.efter > 3.2 && lage === 'lopp') startaCeremoni(); }
}
function imal() { const L = lopp; L.klar = true; const pl = akare.filter(a => a.mal !== null && a.mal <= spelare.mal).length; L.plats = pl; stort(pl === 1 ? 'Du vann!' : 'I mål som ' + ordningstal(pl), 3); ljud.jubel(1); $('tips').textContent = ''; }
const ordning = () => akare.slice().sort((a, b) => (a.mal ?? 1e6 - a.s) - (b.mal ?? 1e6 - b.s));

/* ---------- Bild ---------- */
const _p = new V3(), _r = new V3(), _kmal = new V3(), _ktitt = new V3(), _km = new V3(), _kt = new V3();
function placera(a) { punkt(a.s, a.d, _p); a.figur.g.position.copy(_p); riktning(a.s, _r); a.figur.g.rotation.set(-Math.asin(klam(_r.y, -1, 1)), Math.atan2(_r.x, _r.z), 0, 'YXZ');
  if (a.jag && a.mal === null) { const L = REGLER.krock.ligger, u = a.ramlar > 0 ? mjuk(0, .35, L - a.ramlar) * mjuk(0, .6, a.ramlar) : 0; a.figur.g.rotation.z = a.fallsida * u * 1.38 + Math.sin(klocka * 17) * .16 * a.vingel; a.figur.g.position.y += u * .16; } }
/* Snö som yr när man ramlar */
let puff = null;
function snopuff(a) { if (!puff) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(180), 3)); puff = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .24, transparent: true })); puff.frustumCulled = false; puff.f = new Float32Array(180); scen.add(puff); }
  punkt(a.s + .8, a.d, _p); const p = puff.geometry.attributes.position.array; for (let i = 0; i < 180; i += 3) { p[i] = _p.x + slump(-.4, .4); p[i + 1] = _p.y + .15; p[i + 2] = _p.z + slump(-.4, .4); puff.f[i] = slump(-2.4, 2.4); puff.f[i + 1] = slump(1.2, 4.6); puff.f[i + 2] = slump(-2.4, 2.4); } puff.liv = 1.3; puff.visible = true; }
function puffa(dt) { if (!puff || !puff.visible) return; puff.liv -= dt; if (puff.liv <= 0) { puff.visible = false; return; } const p = puff.geometry.attributes.position.array; for (let i = 0; i < 180; i++) { if (i % 3 === 1) puff.f[i] -= 7 * dt; p[i] += puff.f[i] * dt; } puff.material.opacity = Math.min(1, puff.liv * 1.4); puff.geometry.attributes.position.needsUpdate = true; }
function figurer(dt) {
  for (const a of akare) { placera(a); const l = a.mal !== null ? (a.jag && lopp.plats <= 3 ? 'jubel' : 'sta') : lopp.t < 0 || (a.jag && !a.slag && !(a.ramlar > 0)) ? 'sta' : a.ramlar > 0 ? 'ramlat' : a.huk ? 'huk' : ''; const p = l === 'jubel' ? (lopp.t * .9) % 1 : Math.min(1, a.sedan / a.takt); a.figur.stall(dt, lopp.teknik, a.sida, p, l); }
  const nu = lopp.t > 0 && spelare.mal === null && iCoach(spelare.s) ? REGLER.bana.coach : null; if (nu !== coachsyns) { coachsyns = nu; coach.g.visible = !!nu; if (nu) { ljud.coach(); lopp.ropTill = 0; } }
  coachkoll(nu);
  if (nu) { const hog = innerHeight > innerWidth, fore_ = hog ? 9 : 3.2, c = nu, in_ = mjuk(c.fran, c.fran + 14, spelare.s) * (1 - mjuk(c.till - 14, c.till, spelare.s)); punkt(spelare.s + fore_, bland(-8.5, hog ? -4.9 : -5.6, in_), _p); coach.g.position.copy(_p); riktning(spelare.s + fore_, _r); coach.g.rotation.set(-Math.asin(_r.y), Math.atan2(_r.x, _r.z), 0, 'YXZ'); const T = idealTakt(spelare), fas = lopp.t / T; const taktar = spelare.sedan < T * 1.4; coach.stall(dt, lopp.teknik, taktar ? spelare.sida : (fas | 0) % 2 ? 1 : -1, taktar ? Math.min(1, spelare.sedan / T) : fas % 1, ''); }
  for (const m of lopp.mynt) if (!m.tagen) m.mesh.rotation.y = lopp.t * 2.4 + m.s;
  if (varld.mugg.visible) varld.mugg.rotation.y = lopp.t * 1.5;
}
let kamlage = 0, kamfov = 60; const lugnt = matchMedia('(prefers-reduced-motion:reduce)');
function kamera(dt, hopp) {
  if (lage === 'meny' || !spelare) { kamlage += dt * .05; const v = Math.sin(kamlage) * .5; const bred = innerWidth > 900 ? 4 : 0; punkt(-9 - Math.cos(kamlage) * 2, 5 * v - bred, _kmal); _kmal.y += 3.4; punkt(14, bred * -1.4, _ktitt); _ktitt.y += 3.6 - (innerWidth < 900 && innerHeight > innerWidth ? 7.5 : 0); }
  else if (cer) { const hog = innerHeight > innerWidth, d = hog ? 11 : 7.4; punkt(LANGD + 5 + d, Math.sin(cer.t * .12) * 1.1, _kmal); _kmal.y += 2.5; punkt(LANGD + 5, 0, _ktitt); _ktitt.y += hog ? 2.1 : 2.45; }
  else if (spelare.mal !== null) { const s = spelare.s; punkt(s + 6.2, spelare.d * .5 + 2.4, _kmal); _kmal.y += 2; punkt(s, spelare.d, _ktitt); _ktitt.y += 1.25; }
  else { const s = spelare.s, hog = innerHeight > innerWidth; punkt(s - (hog ? 7.2 : 6.4), spelare.d * .72, _kmal); _kmal.y = Math.max(_kmal.y, hojd(s) - .8) + (hog ? 3.7 : 3.05); punkt(s + 9, spelare.d * .5, _ktitt); _ktitt.y = bland(_ktitt.y, hojd(s), .3) + (hog ? .3 : 1.1); }
  if (hopp) { _km.copy(_kmal); _kt.copy(_ktitt); } else { const k = 1 - Math.exp(-dt * (spelare && spelare.mal !== null ? 2.2 : 9)); _km.lerp(_kmal, k); _kt.lerp(_ktitt, k); }
  { const kor = lage === 'lopp' && !cer && spelare && spelare.mal === null, sp = kor ? spelare.spurtkansla : 0, st = kor ? spelare.stumkansla : 0, f = kamfov + (lugnt.matches ? 0 : 11 * sp - 5 * st); if (Math.abs(f - kam.fov) > .05) { kam.fov = f; kam.updateProjectionMatrix(); } $('fartlinjer').style.opacity = lugnt.matches ? 0 : sp.toFixed(2); $('stumskugga').style.opacity = st.toFixed(2); }
  kam.position.copy(_km); kam.lookAt(_kt);
  sol.position.set(_km.x - 60, _km.y + (morkt ? 90 : 55), _km.z + 40); sol.target.position.copy(_km); sol.target.updateMatrixWorld();
  varld.stjarnor.position.copy(_km); varld.mane.position.set(_km.x - 230, _km.y + 190, _km.z - 330); varld.mane.lookAt(_km);
  if (morkt) { const s = spelare ? spelare.s : 0, i = klam(Math.round((s + 6 - 8) / 30) - 0, 0, varld.lampor.length - 1); for (let n = 0; n < 3; n++) { const l = varld.lampor[klam(i + n - (n === 0 ? 0 : 0) - 0, 0, varld.lampor.length - 1)]; lamper[n].position.copy(l.p); lamper[n].position.y -= .5; const av = Math.abs(l.s - s); lamper[n].intensity = 24 * (1 - mjuk(26, 62, av) * .6); } if (cer) { punkt(LANGD + 10, 0, lamper[2].position); lamper[2].position.y += 4.5; lamper[2].intensity = 42; } } else lamper.forEach(l => l.intensity = 0);
}
function snofall(dt) { const g = varld.sno.geometry, a = g.attributes.position.array, n = g.drawRange.count; if (!n) return; varld.sno.position.copy(_km); const ox = _km.x - (snofall.x ?? _km.x), oz = _km.z - (snofall.z ?? _km.z); snofall.x = _km.x; snofall.z = _km.z; for (let i = 0; i < n; i++) { const j = i * 3; a[j] -= ox - Math.sin(i + a[j + 1] * .4) * dt * .5; a[j + 1] -= dt * (1.5 + i % 5 * .28); a[j + 2] -= oz; if (a[j + 1] < -4) a[j + 1] += 20; if (Math.abs(a[j]) < 2.2 && Math.abs(a[j + 2]) < 2.2 && Math.abs(a[j + 1]) < 2.2) a[j + 1] += 9; if (a[j] < -26) a[j] += 52; else if (a[j] > 26) a[j] -= 52; if (a[j + 2] < -26) a[j + 2] += 52; else if (a[j + 2] > 26) a[j + 2] -= 52; } g.attributes.position.needsUpdate = true; }

/* ---------- Namn ovanför åkarna ---------- */
let namnrutor = [];
function uppdateraNamn() { $('namnlager').textContent = ''; namnrutor = akare.filter(a => !a.jag).map(a => { const e = document.createElement('div'); e.className = 'namn'; e.textContent = a.data.namn; const d = REGLER.drakter[a.data.drakt]; e.style.setProperty('--f', '#' + C(d.detalj).getHexString()); e.hidden = true; $('namnlager').append(e); return { a, e, b: 0 }; }); }
function ritaCoachbubbla() {
  const e = $('coachbubbla'); if (e.hidden) return; const hog = innerHeight > innerWidth, b = e.offsetWidth, h = e.offsetHeight, topp = $('matare').getBoundingClientRect().bottom + 6; let x = 12, y = topp;
  if (coach.g.visible) { _p.copy(coach.g.position); _p.y += 2.15; _p.project(kam); const cx = (_p.x + 1) / 2 * innerWidth, cy = (1 - _p.y) / 2 * innerHeight; x = klam(cx - 34, 8, innerWidth - b - 8); y = hog ? topp : Math.max(topp, cy - h - 14); e.style.setProperty('--x', klam(cx - x, 18, b - 18).toFixed(0) + 'px'); }
  e.style.opacity = klocka < stortTill ? 0 : 1; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
}
function ritaNamn() {
  if (lage === 'lopp' && spelare) ritaCoachbubbla();
  const l = [], sm = innerWidth < 600 ? 34 : 60;
  for (const n of namnrutor) { _p.copy(n.a.figur.g.position); _p.y += 2.35; const av = _p.distanceTo(kam.position); _p.project(kam); const syns = lage !== 'meny' && _p.z < 1 && Math.abs(_p.x) < 1.1 && Math.abs(_p.y) < 1 && av < sm + 18; if (n.e.hidden === syns) n.e.hidden = !syns; if (syns) { if (!n.b) n.b = n.e.offsetWidth; const k = klam(17 / av, .72, 1.12); l.push({ n, av, k, x: (_p.x + 1) / 2 * innerWidth, y: (1 - _p.y) / 2 * innerHeight, w: n.b * k / 2, h: 24 * k }); } }
  l.sort((a, b) => a.av - b.av); const satta = []; for (const o of l) { for (let v = 0; v < 6; v++) { const kr = satta.find(q => Math.abs(q.x - o.x) < q.w + o.w && Math.abs(q.y - o.y) < (q.h + o.h) / 2 + 1); if (!kr) break; o.y = kr.y - (kr.h + o.h) / 2 - 2; } satta.push(o); o.n.e.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,-50%) scale(${o.k.toFixed(2)})`; }
}

/* ---------- Mätare ---------- */
let stortTill = 0, omdTill = 0, klocka = 0;
function stort(t, s) { $('stort').textContent = t; stortTill = klocka + s; }
function omdome(t, f) { const e = $('omdome'); e.textContent = t; e.style.color = f || '#fff'; e.style.opacity = 1; omdTill = klocka + .7; }
function tips(t, s) { $('tips').textContent = t; lopp.tipstid = klocka + s; }
function ritaProfil() { const c = $('profilduk'), dpr = Math.min(2, devicePixelRatio || 1), b = c.clientWidth * dpr | 0, h = c.clientHeight * dpr | 0; if (!b) return; if (c.width !== b || c.height !== h) { c.width = b; c.height = h; } const g = c.getContext('2d'); g.clearRect(0, 0, b, h); const X = s => 6 * dpr + klam(s / LANGD, 0, 1) * (b - 12 * dpr), Y = s => h - 7 * dpr - (hojd(s) - hojdspann()[0]) / hojdspann()[1] * (h - 18 * dpr);
  g.beginPath(); g.moveTo(X(0), h); for (let s = 0; s <= LANGD; s += 16) g.lineTo(X(s), Y(s)); g.lineTo(X(LANGD), h); g.closePath(); g.fillStyle = 'rgba(12,34,51,.62)'; g.fill(); g.beginPath(); for (let s = 0; s <= LANGD; s += 16) g.lineTo(X(s), Y(s)); g.strokeStyle = '#fff'; g.lineWidth = 2 * dpr; g.stroke();
  const pr = (s, f, r) => { g.beginPath(); g.arc(X(s), Y(s) - 1, r * dpr, 0, 7); g.fillStyle = f; g.fill(); g.lineWidth = 1.3 * dpr; g.strokeStyle = '#0c2233'; g.stroke(); }; pr(REGLER.bana.vatska.mugg, '#59b8ff', 2.6); akare.forEach(a => a.jag || pr(a.s, '#ffcd1f', 3.2)); pr(spelare.s, '#ff4757', 5); }
let hudraknare = 0; const satt_ = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
function hud(dt) {
  if (klocka > stortTill) satt_('stort', ''); if (klocka > omdTill) $('omdome').style.opacity = 0;
  const a = spelare, ned = nedfor(a.s) && a.mal === null && lopp.t > 0, T = a.takt, kor = lopp.t >= 0 && a.mal === null && !(a.ramlar > 0); const nasta = a.slag ? -a.sida : -1, kv = a.slag ? a.sedan / T : 1;
  for (const [id, s] of [['vknapp', 1], ['hknapp', -1]]) { const e = $(id), n = kor && !ned && nasta === s; e.hidden = a.mal !== null; e.style.opacity = a.ramlar > 0 ? .35 : 1; e.classList.toggle('nasta', n); e.classList.toggle('hall', ned); const ig = n && a.slag > 0 && Math.abs(Math.log(Math.max(.05, kv))) < REGLER.rytm.bra * .8 * forlatelse(); e.classList.toggle('nu', n && (ig || !a.slag)); $('spar').hidden = a.mal !== null; if (n) e.querySelector('.ring').style.transform = `scale(${klam(2.05 - kv * 1.05, .75, 2.05).toFixed(3)})`; satt_2(e.lastElementChild, ned ? 'Håll in' : s > 0 ? 'Vänster' : 'Höger'); }
  if ((hudraknare += dt) < .08) return; hudraknare = 0;
  const o = ordning(); satt_('platsnr', String(o.indexOf(a) + 1)); satt_('platsav', 'av ' + akare.length); satt_('tid', tidtext(Math.max(0, a.mal ?? lopp.t))); satt_('fart', Math.round(a.v * 3.6) + ' km/h'); $('fart').className = a.stum > 0 ? 'stum' : a.spurtar > 0 ? 'spurt' : '';
  $('ork').style.transform = `scaleX(${a.ork / 100})`; $('syra').style.transform = `scaleX(${a.syra / 100})`; $('ork').parentNode.classList.toggle('lag', a.ork < 15); $('syra').parentNode.classList.toggle('lag', a.syra > 75);
  satt_('mg', String(lopp.tagna.guld)); satt_('ms', String(lopp.tagna.silver)); satt_('mb', String(lopp.tagna.brons)); ritaProfil();
  if (kor) { const V = lopp.visat, en = (n, t, s) => { if (!V[n]) { V[n] = 1; tips(t, s); return true; } }; const nyb = sparat.lopp < 3, dator = matchMedia('(hover:hover)').matches;
    if (!a.slag && lopp.t > .2) { if (!a.fall && (!V.st || klocka > lopp.tipstid)) { V.st = 1; tips(dator ? 'Tryck → och sedan ←, växelvis' : 'Tryck Höger och sedan Vänster', 2); } }
    else if (a.slag > 2 && nyb && !V.ring) en('ring', 'Tryck när ringen möter cirkeln', 5);
    else if (a.s > 60 && lutning(a.s) > .035 && nyb) en('upp', 'Uppför: följ den snabbare takten', 3);
    else if ((ned && a.s > 100) || (a.s > REGLER.bana.vatska.fran - 48 && a.s < REGLER.bana.vatska.fran + 32)) { if (ned && !a.huk && (nyb || !V.ner)) { if (klocka > lopp.tipstid) { V.ner = 1; tips(dator ? 'Nedför: håll mellanslag och vila' : 'Nedför: håll in båda och vila', 1.6); } } if (a.s > REGLER.bana.vatska.fran - 48 && a.s < REGLER.bana.vatska.fran + 32 && a.spar < 4) en('vat', dator ? 'Vätska till höger! Tryck D' : 'Vätska till höger! Svep eller tryck ▶', 4); }
    else if (a.ork < 25 && !V.ork) en('ork', 'Låg ork. Lägg dig bakom någon och håll takten.', 3); }
  if (klocka > lopp.tipstid) satt_('tips', '');
}
function satt_2(e, v) { if (e.textContent !== v) e.textContent = v; }

/* ---------- Ljud, helt skapat i koden ---------- */
const ljud = { c: null, start() { if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.c = new A(); } catch (e) { return; } const c = this.c, b = this.brus = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ut = c.createGain(); this.ut.gain.value = .8; this.ut.connect(c.destination);
      const slinga = (typ, f, q) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; const l = c.createBiquadFilter(); l.type = typ; l.frequency.value = f; l.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(l).connect(g).connect(this.ut); s.start(); return { l, g }; }; this.vind = slinga('lowpass', 500, .4); this.folk = slinga('bandpass', 900, .9); } if (this.c.state === 'suspended') this.c.resume(); },
  pa() { return this.c && sparat.ljud && this.c.state === 'running'; },
  ton(f, l, v = .12, typ = 'triangle', t = 0) { if (!this.pa()) return; const c = this.c, n = c.currentTime + t, o = c.createOscillator(), g = c.createGain(); o.type = typ; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .01); g.gain.exponentialRampToValueAtTime(.0001, n + l); o.connect(g).connect(this.ut); o.start(n); o.stop(n + l + .05); },
  sus(f, l, v) { if (!this.pa()) return; const c = this.c, n = c.currentTime, s = c.createBufferSource(); s.buffer = this.brus; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(f, n); b.frequency.linearRampToValueAtTime(f * .55, n + l); b.Q.value = .8; const g = c.createGain(); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + l * .25); g.gain.linearRampToValueAtTime(0, n + l); s.connect(b).connect(g).connect(this.ut); s.start(n, Math.random()); s.stop(n + l); },
  tag(q) { this.sus(q >= .9 ? 3300 : 1700, .26, q >= .9 ? .2 : .13); }, svisch() { this.sus(2300, .2, .12); }, duns() { this.ton(120, .16, .22, 'sine'); this.sus(700, .12, .16); }, fall() { this.ton(95, .3, .25, 'sine'); this.sus(1500, .7, .3); this.ton(420, .16, .07, 'triangle', .1); this.ton(300, .3, .07, 'triangle', .26); }, pip(f) { this.ton(f, f > 600 ? .6 : .18, .16, 'square'); },
  mynt(t) { const f = { guld: 988, silver: 784, brons: 659 }[t]; this.ton(f, .16, .13); this.ton(f * 1.5, .34, .13, 'triangle', .08); }, coach() { this.ton(523, .12, .1); this.ton(659, .16, .1, 'triangle', .1); }, skalla() { this.ton(slump(720, 900), .22, .035, 'square'); },
  jubel(v) { if (this.pa()) { this.jub = v; for (let i = 0; i < 4; i++) this.ton([523, 659, 784, 1047][i], .4, .1, 'triangle', i * .12); } },
  /** Spelar en melodi med blåsarklang och enkla ackord. */
  hymn(h) { this.tystHymn(); if (!this.pa()) return false; const c = this.c, g = this.hg = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900; g.gain.value = .5; lp.connect(g).connect(this.ut); const osc = this.ho = [], T = 60 / h.tempo, t0 = c.currentTime + 1.4;
    const spela = (m, b, l, v, typ, ur) => { const o = c.createOscillator(), a = c.createGain(), t = t0 + b * T, d = l * T; o.type = typ; o.frequency.value = 440 * 2 ** ((m - 69) / 12); o.detune.value = ur || 0; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .035); a.gain.setValueAtTime(v * .85, t + Math.max(.05, d - .07)); a.gain.linearRampToValueAtTime(0, t + d); o.connect(a).connect(lp); o.start(t); o.stop(t + d + .02); osc.push(o); };
    const n = h.noter.split(' ').map(Number), mel = []; let b = 0; for (let i = 0; i < n.length; i += 2) { if (n[i]) { mel.push([n[i], b, n[i + 1]]); spela(n[i], b, n[i + 1], .17, 'sawtooth', 4); spela(n[i], b, n[i + 1], .17, 'triangle', -4); spela(n[i] - 12, b, n[i + 1], .09, 'sawtooth'); } b += n[i + 1]; }
    // Ackord: välj den treklang (grund, kvart, kvint) som passar tonerna i takten bäst
    for (let s = h.upp; s < b - .1; s += h.steg) { const e = Math.min(b, s + h.steg); let bast = 0, bp = -1; for (const gr of [0, 7, 5]) { let p = gr === 0 ? .05 : 0; for (const [m, q, l] of mel) { const o = Math.min(e, q + l) - Math.max(s, q); if (o > 0 && [0, 4, 7].includes(((m - h.ton - gr) % 12 + 12) % 12)) p += o + (Math.abs(q - s) < .01 ? .6 : 0); } if (p > bp) { bp = p; bast = gr; } } if (e >= b - .1) bast = 0; const g0 = 36 + h.ton + bast - (bast > 4 ? 12 : 0); spela(g0, s, e - s, .15, 'triangle'); [12, 16, 19].forEach(i => spela(g0 + i, s, e - s, .05, 'triangle')); }
    return true; },
  tystHymn() { if (!this.hg) return; const g = this.hg, n = this.c.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .08); const o = this.ho; setTimeout(() => { o.forEach(x => { try { x.stop(); } catch (e) {} }); g.disconnect(); }, 500); this.hg = null; },
  jub: 0, lop(dt) { if (!this.c) return; const n = this.c.currentTime, aktiv = this.pa() && lage === 'lopp' && spelare; this.jub = Math.max(0, this.jub - dt * .22); const v = aktiv ? spelare.v : 0; this.vind.g.gain.setTargetAtTime(aktiv ? .02 + v * v * .0011 : 0, n, .15); this.vind.l.frequency.setTargetAtTime(300 + v * 55, n, .2); let nara = 0; if (aktiv) { const s = spelare.s; nara = Math.max(1 - mjuk(50, 100, s), ...REGLER.bana.toppar.map(t => mjuk(t - 85, t - 40, s) * (1 - mjuk(t + 17, t + 60, s))), mjuk(LANGD - 218, LANGD - 138, s)); if (nara > .4 && Math.random() < dt * 5) this.skalla(); } this.folk.g.gain.setTargetAtTime(aktiv ? nara * .085 + this.jub * .13 : cer && this.pa() ? this.jub * .1 + .012 : 0, n, .3); } };

/* ---------- Menyer ---------- */
const IKON = { ljud: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>', tyst: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/></svg>', paus: '<svg viewBox="0 0 24 24"><path d="M8.5 5v14M15.5 5v14"/></svg>' };
const skarmar = ['meny', 'hjalp', 'akare', 'paus', 'resultat', 'bod', 'bygg'];
function visa(id) { skarmar.forEach(s => $(s).hidden = s !== id); const iLopp = lage === 'lopp'; $('hud').hidden = !(iLopp || lage === 'paus'); $('pausknapp').hidden = !iLopp; if (id) $(id).scrollTop = 0; }
function alternativ(id, poster, nu, val) { const f = $(id); f.querySelectorAll('button').forEach(b => b.remove()); poster.forEach(p => { const b = document.createElement('button'); b.className = 'alt' + (p.farg !== undefined ? ' farg' : ''); b.type = 'button'; b.setAttribute('aria-pressed', String(p.id === nu)); if (p.farg !== undefined) { const i = document.createElement('i'); i.style.background = p.farg; b.append(i); } b.append(p.namn); if (p.text) { const s = document.createElement('small'); s.textContent = p.text; b.append(s); } if (p.last) b.disabled = true; b.onclick = () => { val(p.id); ritaMeny(); spara(); }; f.append(b); }); }
const hx = n => '#' + n.toString(16).padStart(6, '0');
function ritaMeny() {
  lasSparat(); const har = antalMedaljer();
  alternativ('valteknik', Object.entries(REGLER.teknik).map(([id, t]) => ({ id, namn: t.namn, text: t.text })), sparat.teknik, v => sparat.teknik = v);
  alternativ('valljus', [{ id: 'dag', namn: 'Dag', text: 'Dagsljus i skogen' }, { id: 'kvall', namn: 'Kväll', text: 'Elljusspår' }], sparat.ljus, v => { sparat.ljus = v; sattLjus(v === 'kvall', fore === 'nysno'); });
  $('fore').textContent = fore === 'hart' ? 'Dagens före: hårt spår. Det passar skate.' : 'Dagens före: nysnö. Det passar klassiskt.';
  const lista = o => Object.entries(o).filter(([, d]) => !d.dold).map(([id, d]) => { const last = (d.medaljer || 0) > har, a = hx(d.troja ?? d.farg), b = hx(d.byxa ?? d.farg); return { id, namn: d.namn, last, text: last ? d.medaljer + ' medaljer' : '', farg: `linear-gradient(${a} 58%,${b} 58%)` }; });
  alternativ('valdrakt', lista(REGLER.drakter), sparat.drakt, v => { sparat.drakt = v; const f = REGLER.drakter[v].flagga; if (f) sparat.land = f; });
  const egna = egnaBanor(); $('valbana').hidden = !egna.length; alternativ('valbana', [{ id: 'falun', namn: 'Lugnet i Falun' }, ...egna.map(([id, b]) => ({ id, namn: kortText(b.titel, 24) }))], sparat.bana, v => { valjBana(v).then(ritaMeny); });
  $('visabygg').hidden = !sparat.lopp;
  $('utrustning').textContent = REGLER.material[sparat.material].namn + ', ' + REGLER.belag[sparat.belag].namn.toLowerCase() + ', ' + (sparat.valla === 'ingen' ? 'ingen valla' : REGLER.valla[sparat.valla].namn.toLowerCase()); $('menypoang').textContent = poang() + ' p';
  const rk = k => REGLER.bana.egen ? sparat.banrekord?.[REGLER.bana.id + '.' + k] : sparat.basta[k], b = Object.entries(REGLER.teknik).filter(([k]) => rk(k)).map(([k, t]) => t.namn + ' ' + tidtext(rk(k))); $('rekord').textContent = (b.length ? 'Rekord: ' + b.join(' · ') + '. ' : '') + (har ? 'Du har samlat ' + har + ' medaljer.' : 'Samla medaljer och handla i skidboden.');
  $('ljudknapp').innerHTML = sparat.ljud ? IKON.ljud : IKON.tyst;
}
function ritaBod() {
  $('bodpoang').textContent = poang() + ' poäng'; $('bodfore').textContent = fore === 'hart' ? 'Dagens före: hårt spår.' : 'Dagens före: nysnö.';
  const rad = (d, status, last, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'vara' + (status === 'Används' ? ' vald' : ''); const i = document.createElement('i'); if (d.farg !== undefined) i.style.background = hx(d.farg); else i.style.background = 'none'; const t = document.createElement('span'); t.textContent = d.namn; const s = document.createElement('small'); s.textContent = d.text; t.append(s); const p = document.createElement('b'); p.textContent = status; b.append(i, t, p); b.disabled = last; b.setAttribute('aria-pressed', String(status === 'Används')); b.onclick = () => { fn(); spara(); ritaBod(); }; return b; };
  for (const slag of ['material', 'belag']) $('bod' + slag).replaceChildren(...Object.entries(REGLER[slag]).map(([id, d]) => { const har = sparat.ager.includes(id), an = sparat[slag] === id; return rad(d, an ? 'Används' : har ? 'Använd' : d.pris + ' p', !har && poang() < d.pris, () => { if (!har) { if (poang() < d.pris) return; sparat.spenderat += d.pris; sparat.ager.push(id); ljud.mynt('guld'); } sparat[slag] = id; }); }));
  $('bodvalla').replaceChildren(...Object.entries(REGLER.valla).filter(([, d]) => !d.hemlig || sparat.hemlig).map(([id, d]) => { const har = harValla(id), an = sparat.valla === id, kvar = sparat.burkar[id] || 0; const e = Object.assign({}, d, { text: d.text + (d.lopp ? kvar ? '. ' + kvar + ' lopp kvar' : '. Räcker ' + d.lopp + ' lopp' : '') }); return rad(e, an ? 'Används' : har ? 'Använd' : d.pris + ' p', !har && poang() < d.pris, () => { if (!har) { if (poang() < d.pris) return; sparat.spenderat += d.pris; sparat.burkar[id] = d.lopp; ljud.mynt('silver'); } sparat.valla = id; }); }));
  $('burk').hidden = !!sparat.hemlig; if (sparat.hemlig) $('kodruta').hidden = true;
}
function provaKod() { const f = $('kod'); if (kodsumma(f.value) === REGLER.hemligKod) { sparat.hemlig = true; sparat.valla = 'fluor'; spara(); ljud.jubel(.4); $('kodsvar').textContent = ''; ritaBod(); } else { $('kodsvar').textContent = 'Locket sitter fast.'; f.select(); } }
function kort(a) { const d = REGLER.drakter[a.drakt], e = document.createElement('div'); e.className = 'kort'; e.style.setProperty('--f', hx(d.troja === 0xf4f7fa ? d.byxa : d.troja)); const b = document.createElement('b'); b.textContent = a.namn; const s = document.createElement('small'); s.textContent = 'I spelet: ' + a.styrka; e.append(b, a.fakta, s); return e; }
function starta() { if (!harValla(sparat.valla)) sparat.valla = 'ingen'; lasSparat(); ljud.start(); lage = 'lopp'; klocka = 0; stortTill = omdTill = 0; $('stort').textContent = $('tips').textContent = ''; nyttLopp(); visa(null); hud(1); }
function tillMeny() { lage = 'meny'; $('namnlager').textContent = ''; namnrutor = []; akare.forEach(a => a.figur.g.visible = false); if (coach) coach.g.visible = false; spelare = null; fore = Math.random() < .5 ? 'hart' : 'nysno'; sattLjus(sparat.ljus === 'kvall', fore === 'nysno'); ritaMeny(); visa('meny'); kamera(0, true); }
function pausa() { if (lage !== 'lopp' || !lopp || lopp.klar) return; lage = 'paus'; slappAllt(); visa('paus'); $('pausknapp').hidden = true; }
/* ---------- Prisceremoni ---------- */
let cer = null;
const landFor = a => a.jag ? (REGLER.drakter[sparat.drakt].flagga || (sparat.drakt === 'neutral' ? 'neutral' : sparat.land)) : REGLER.drakter[a.data.drakt].flagga;
function startaCeremoni() {
  slappAllt(); lage = 'ceremoni';
  // Åkare som inte är i mål får en beräknad tid
  akare.forEach(a => { if (a.mal === null) a.mal = lopp.t + (LANGD - a.s) / klam(a.v, 5, 11); });
  const o = ordning().slice(0, 3), S = LANGD + 5, g = new THREE.Group(), mat = varld.mat, tal = [];
  akare.forEach(a => a.figur.g.visible = o.includes(a)); coach.g.visible = false;
  riktning(S, _a); const vrid = Math.atan2(_a.x, _a.z); punkt(S, 0, g.position); g.rotation.y = vrid; // lokalt: +z framåt mot kameran
  const X = [0, -1.75, 1.75], H = [1.0, .66, .42]; // guld i mitten, silver till vänster i bild
  g.add(new THREE.Mesh(slaIhop([...X.map((x, i) => lada(1.7, H[i], 1.5, i ? 0xf4f7fa : 0xffffff, x, H[i] / 2, 0)), ...X.map((x, i) => lada(1.72, .1, 1.52, [0xf2b91d, 0xc3ced6, 0xc27a3a][i], x, H[i], 0)), ...X.map(x => lada(.07, 5.1, .07, 0xc9d3da, x - .62, 2.55, -1.6))]), mat));
  X.forEach((x, i) => { const t = ritduk(64, 64, c => { c.fillStyle = '#f7fafc'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#123f73'; c.font = 'italic 800 52px "Segoe UI",Roboto,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, 32, 35); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(.38, .38), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, H[i] * .48, .765); g.add(m); });
  const flaggor = o.map((a, i) => { const land = landFor(a); if (!land || land === 'neutral') return null; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .82, 10, 1), new THREE.MeshLambertMaterial({ map: flagga(land), side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: flagga(land), emissiveIntensity: .22 })); m.position.set(X[i] + .06, 1.8, -1.6); g.add(m); return m; });
  o.forEach((a, i) => { const f = a.figur; f.del.forEach(e => { e.skida.visible = e.stav.visible = false; tal.push(e); }); f.g.position.set(X[i], H[i] - .03, 0).applyAxisAngle(UPP, vrid).add(g.position); f.g.rotation.set(0, vrid, 0);
    f.g.add(...f.skor || (f.skor = [1, -1].map(k => { const m = new THREE.Mesh(farga(new THREE.BoxGeometry(.11, .13, .29), 0x2a3238), mat); m.position.set(k * .12, .09, .04); return m; })));
    const md = new THREE.Mesh(varld.mynt[['guld', 'silver', 'brons'][i]], varld.myntmat); md.scale.setScalar(.27); md.position.set(0, .26, .235); f.bal.add(md); });
  scen.add(g); const v = o[0], land = landFor(v) || 'neutral', hy = REGLER.hymner[land];
  $('cernamn').textContent = REGLER.bana.egen ? (v.jag ? 'Du vann ' : v.data.namn + ' vann ') + REGLER.bana.titel + '!' : v.jag ? 'Du är världsmästare!' : v.data.namn + ' är världsmästare!'; $('cersang').textContent = hy.land ? hy.land + ': ' + hy.titel : hy.titel;
  cer = { g, o, flaggor, t: 0, langd: hymnlangd(hy) }; if (!ljud.hymn(hy)) cer.langd = 9; $('hud').hidden = $('pausknapp').hidden = true; $('namnlager').textContent = ''; namnrutor = []; $('ceremoni').hidden = false; ljud.jubel(.8); kamera(1, true);
}
const hymnlangd = h => h.noter.split(' ').reduce((n, v, i) => n + (i % 2 ? +v : 0), 0) * 60 / h.tempo + 2.4;
function ceremoni(dt) {
  cer.t += dt; const u = mjuk(.6, Math.max(6, cer.langd * .8), cer.t);
  cer.flaggor.forEach((m, i) => { if (!m) return; m.position.y = bland(1.8, [4.62, 4.2, 3.95][i], u); const a = m.geometry.attributes.position; for (let k = 0; k < a.count; k++) { const x = a.getX(k) + .65; a.setZ(k, Math.sin(x * 4.5 - cer.t * 4) * .07 * x); } a.needsUpdate = true; m.position.x = [0, -1.75, 1.75][i] + .06; });
  cer.o.forEach((a, i) => a.figur.stall(dt, lopp.teknik, 1, (cer.t * .9 + i * .3) % 1, i === 0 && (cer.t < 3 || cer.t > cer.langd - 2.6) ? 'jubel' : 'pall'));
  if (cer.t > cer.langd) slutaCeremoni();
}
function slutaCeremoni() { if (!cer) return; ljud.tystHymn(); scen.remove(cer.g); cer.g.traverse(o => o.geometry && o.geometry.dispose()); cer.o.forEach(a => a.figur.g.visible = false); cer = null; $('ceremoni').hidden = true; visaResultat(); }
/** Hoppa över. Den första sekunden räknas inte, så att ett sent stavtag inte råkar avbryta. */
function hoppaOver() { if (lage === 'ceremoni' && cer && cer.t > 1) slutaCeremoni(); }

/** Säger till när det finns något bättre att köpa. */
function utrustningstips() {
  const alla = ['material', 'belag'].flatMap(slag => { const k = Object.keys(REGLER[slag]), har = Math.max(...k.map((id, i) => sparat.ager.includes(id) ? i : 0)); return k.slice(har + 1).map(id => REGLER[slag][id]); }).sort((a, b) => a.pris - b.pris); if (!alla.length) return '';
  const rad = alla.filter(d => d.pris <= poang()).pop(); return rad ? ` Du har råd med ${rad.namn.toLowerCase()}, som gör dig snabbare!` : ` ${alla[0].namn} kostar ${alla[0].pris} och gör dig snabbare.`;
}
function visaResultat() {
  lage = 'resultat'; slappAllt(); const L = lopp;
  const o = ordning(), pl = o.indexOf(spelare) + 1, tid = spelare.mal, fore_ = antalMedaljer(), pf = poang(), S = REGLER.svarighet;
  const RB = REGLER.bana.egen ? sparat.banrekord ||= {} : sparat.basta, rn = REGLER.bana.egen ? REGLER.bana.id + '.' + L.teknik : L.teknik, forra = RB[rn], rekord = !forra || tid < forra; if (rekord) RB[rn] = Math.round(tid * 100) / 100;
  for (const k in L.tagna) sparat.medaljer[k] += L.tagna[k]; const pallmedalj = ['guld', 'silver', 'brons'][pl - 1]; if (pallmedalj) sparat.medaljer[pallmedalj]++;
  sparat.lopp++; if (pl === 1) sparat.segrar++;
  // Nivån följer hur bra spelaren åker, inte vilka skidor hen har: försprånget som motståndarna får av sämre utrustning räknas bort.
  // Med bra utrustning vinner spelaren därför drygt vartannat lopp, med träskidor bara ibland. Stegen är störst i de tre första loppen.
  const steget = sparat.lopp <= 3 ? S.storstaSteg : S.senareSteg, kliv = sek => klam(Math.round(sek * 1408 / LANGD / S.sekunderPerNiva * 2) / 2, S.minstaSteg, steget);
  const marginal = o.find(a => !a.jag).mal - tid + L.handikapp * S.sekunderPerNiva * LANGD / 1408; sparat.niva += marginal > 0 ? kliv(marginal) : -kliv(-marginal); sparat.forluster = pl === 1 ? 0 : sparat.forluster + 1;
  sparat.niva = klam(sparat.niva, S.min, S.max);
  const nu = antalMedaljer(), nya = Object.values(REGLER.drakter).filter(d => d.medaljer > fore_ && d.medaljer <= nu); spara();
  $('resrubrik').textContent = pl <= 3 ? (REGLER.bana.egen ? ['Guld!', 'Silver!', 'Brons!'] : ['VM-guld!', 'VM-silver!', 'VM-brons!'])[pl - 1] : 'Du kom ' + ordningstal(pl); $('resrad').textContent = tidtext(tid) + (rekord ? (forra ? ', nytt rekord! Förra: ' + tidtext(forra) : ', ditt första rekord') : '. Rekord: ' + tidtext(forra)) + '.';
  const ol = $('reslista'); ol.textContent = ''; o.forEach((a, i) => { const li = document.createElement('li'); if (a.jag) li.className = 'du'; [i + 1, a.data.namn, i ? '+' + (a.mal - o[0].mal).toFixed(1).replace('.', ',') : tidtext(a.mal)].forEach(t => { const s = document.createElement('span'); s.textContent = t; li.append(s); }); ol.append(li); });
  const rm = $('resmedaljer'); rm.textContent = 'Samlat i spåret: '; for (const k of ['guld', 'silver', 'brons']) { const s = document.createElement('span'); s.className = 'm ' + k; s.textContent = L.tagna[k]; rm.append(s); }
  $('resnytt').textContent = nya.length ? 'Upplåst: ' + nya.map(d => d.namn).join(', ') + ' (dräkt)' : ''; $('respoang').textContent = '+' + (poang() - pf) + ' poäng. Du har ' + poang() + ' att handla för i skidboden.' + utrustningstips(); $('faktakort').replaceChildren(kort(akare[1 + Math.random() * (akare.length - 1) | 0].data)); fore = Math.random() < .5 ? 'hart' : 'nysno'; $('resbygg').hidden = false; visa('resultat'); $('namnlager').textContent = ''; namnrutor = [];
}

/* ---------- Styrning ---------- */
const nere = { 1: false, '-1': false, huk: false }; let baNere = 0;
function slappAllt() { nere[1] = nere[-1] = nere.huk = false; $('vknapp').classList.remove('tryckt'); $('hknapp').classList.remove('tryckt'); }
function ner(s) { if (nere[s]) return; nere[s] = true; baNere = 0; $(s > 0 ? 'vknapp' : 'hknapp').classList.add('tryckt'); if (!(nere[1] && nere[-1] && nedfor(spelare ? spelare.s : 0))) tryck(s); }
function upp(s) { nere[s] = false; $(s > 0 ? 'vknapp' : 'hknapp').classList.remove('tryckt'); }
function kopplaStyrning() {
  for (const [id, s] of [['vknapp', 1], ['hknapp', -1]]) { const e = $(id); e.addEventListener('pointerdown', v => { v.preventDefault(); try { e.setPointerCapture(v.pointerId); } catch (x) {} ner(s); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => e.addEventListener(t, () => upp(s))); e.addEventListener('contextmenu', v => v.preventDefault()); }
  $('spv').addEventListener('pointerdown', e => { e.preventDefault(); bytSpar(-1); }); $('sph').addEventListener('pointerdown', e => { e.preventDefault(); bytSpar(1); });
  let sv = null; const d = $('duk'); d.addEventListener('pointerdown', e => { sv = { x: e.clientX, y: e.clientY, id: e.pointerId }; }); d.addEventListener('pointermove', e => { if (sv && e.pointerId === sv.id && Math.abs(e.clientX - sv.x) > 34 && Math.abs(e.clientX - sv.x) > Math.abs(e.clientY - sv.y)) { bytSpar(Math.sign(e.clientX - sv.x)); sv = null; } }); ['pointerup', 'pointercancel'].forEach(t => d.addEventListener(t, () => sv = null));
  addEventListener('keydown', e => { if (e.repeat) { if (lage === 'lopp') e.preventDefault(); return; } const k = e.key.toLowerCase(); if (k === 'p' || k === 'escape') { if (lage === 'lopp') pausa(); else if (lage === 'paus') fortsatt(); else if (k === 'escape') hoppaOver(); return; } if (lage === 'ceremoni') { if ((k === ' ' || k === 'enter') && document.activeElement !== $('ljudknapp')) { e.preventDefault(); hoppaOver(); } return; } if (lage !== 'lopp') return; let t = true; if (k === 'arrowleft') ner(1); else if (k === 'arrowright') ner(-1); else if (k === 'a') bytSpar(-1); else if (k === 'd') bytSpar(1); else if (k === ' ' || k === 'arrowdown' || k === 's') nere.huk = true; else t = false; if (t) e.preventDefault(); });
  addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k === 'arrowleft') upp(1); else if (k === 'arrowright') upp(-1); else if (k === ' ' || k === 'arrowdown' || k === 's') nere.huk = false; });
  addEventListener('blur', () => { slappAllt(); pausa(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(); hoppaOver(); } });
  $('ceremoni').addEventListener('click', hoppaOver); $('visabod').onclick = () => { ritaBod(); visa('bod'); }; $('resbod').onclick = () => { tillMeny(); ritaBod(); visa('bod'); };
  $('burk').onclick = () => { $('kodruta').hidden = !$('kodruta').hidden; if (!$('kodruta').hidden) $('kod').focus(); }; $('provakod').onclick = provaKod; // inget formulär: portalens sandlåda stoppar dem
  $('kod').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); provaKod(); } };
  $('start').onclick = starta; $('igen').onclick = starta; $('omstart').onclick = starta; $('tillmeny').onclick = $('avbryt').onclick = tillMeny; $('fortsatt').onclick = fortsatt; $('pausknapp').onclick = pausa; $('visahjalp').onclick = () => visa('hjalp'); $('visaakare').onclick = () => { $('akarlista').replaceChildren(...REGLER.akare.map(kort)); visa('akare'); }; document.querySelectorAll('.tillbaka').forEach(b => b.onclick = () => { ritaMeny(); visa('meny'); }); kopplaBygge();
  $('ljudknapp').onclick = () => { sparat.ljud = !sparat.ljud; ljud.start(); if (ljud.hg) ljud.hg.gain.value = sparat.ljud ? .5 : 0; $('ljudknapp').innerHTML = sparat.ljud ? IKON.ljud : IKON.tyst; spara(); if (document.activeElement) document.activeElement.blur(); };
}
function fortsatt() { lage = 'lopp'; senast = performance.now(); visa(null); if (document.activeElement) document.activeElement.blur(); }

/* ---------- Huvudslinga ---------- */
let senast = 0, matT = 0, matN = 0;
function uppdatera(dt) {
  klocka += dt; if (lage === 'lopp') { if (nere[1] && nere[-1]) baNere += dt; else baNere = 0; spelare.vill = nere.huk || baNere > .16; let k = dt; while (k > 0) { const d = Math.min(k, 1 / 60); steg(d); k -= d; if (lage !== 'lopp') break; } }
  if (cer) ceremoni(dt); else if (spelare && lage !== 'paus' && lage !== 'resultat') { figurer(dt); if (lage === 'lopp') hud(dt); } if (lage !== 'paus') { kamera(dt); snofall(dt); puffa(dt); uppdateraPublik(klocka); }
}
function bildruta(nu) {
  requestAnimationFrame(bildruta); const ra = (nu - senast) / 1000; senast = nu; const dt = klam(ra, 0, .1); uppdatera(dt); ljud.lop(dt); if (lage !== 'paus') { rit.render(scen, kam); ritaNamn(); }
  // Sänk upplösning och skog om enheten inte hinner med
  if (lage === 'lopp' && ra < .5) { matT += ra; if (++matN >= 90) { const fps = matN / matT; if (fps < 38 && kvalitet > .45) { kvalitet -= .18; storlek(); varld.skog.forEach(m => m.count = Math.ceil(m.userData.fullt * bland(.45, 1, kvalitet))); } matT = matN = 0; } }
}
function storlek() { rit.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * kvalitet); rit.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.fov = kamfov = kam.aspect < .8 ? 66 : 56; kam.updateProjectionMatrix(); namnrutor.forEach(n => n.b = 0); }
function borja() {
  try { rit = new THREE.WebGLRenderer({ canvas: $('duk'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('meny').hidden = true; $('fel').hidden = false; return; }
  scen = new THREE.Scene(); kam = new THREE.PerspectiveCamera(60, 1, .2, 700); him = new THREE.HemisphereLight(); sol = new THREE.DirectionalLight(); scen.add(him, sol, sol.target); byggVarld(); lasSparat(); $('pausknapp').innerHTML = IKON.paus; kopplaStyrning(); storlek(); addEventListener('resize', storlek); tillMeny(); if (sparat.bana !== 'falun') valjBana(sparat.bana).then(ritaMeny); senast = performance.now(); requestAnimationFrame(bildruta);
}
borja();
