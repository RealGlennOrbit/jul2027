// Allt som går att skruva på i spelet ligger här.
const REGLER = {
  poang: { spelat60: 2, spelat: 1, mal: { MV: 6, B: 6, M: 5, A: 4 }, assist: 3, nolla: { MV: 4, B: 4, M: 1, A: 0 }, gult: -1, rott: -3 },
  djup: { nyckelpass: 2, brytningar: 3, raddningar: 3, betyg: 8, betygP: 2 }, // säsonger med djup statistik: ett poäng per så många, och bonus för högt betyg
  avgift: 0.05,          // andel av priset som försvinner vid försäljning
  trupp: 15,             // högsta antal spelare
  oavgjort: 2,           // så få poängs skillnad räknas som oavgjort
  kemi: 1,               // poäng per etapp för varje startspelare med minst två lagkamrater från samma klubb eller land
  svarighet: {           // blick: hur säkert motståndarna bedömer spelare, byten: byten per etapp
    lagom: { namn: 'Lagom', blick: 0.45, byten: 0, budget: 0.8 },
    tuff: { namn: 'Tuff', blick: 0.75, byten: 1, budget: 0.92 },
    expert: { namn: 'Expert', blick: 1, byten: 2, budget: 1 },
  },
  formationer: { '4-3-3': [4, 3, 3], '4-4-2': [4, 4, 2], '3-5-2': [3, 5, 2], '3-4-3': [3, 4, 3], '5-3-2': [5, 3, 2], '4-5-1': [4, 5, 1], '5-4-1': [5, 4, 1] },
};
const GRUPP = { MV: 'MV', MB: 'B', VB: 'B', HB: 'B', DM: 'M', CM: 'M', OM: 'M', VM: 'M', HM: 'M', SS: 'A', CF: 'A', VY: 'A', HY: 'A', BA: 'B', MF: 'M', AN: 'A' };
const GORDNING = ['MV', 'B', 'M', 'A'];
const LAG = [
  { namn: 'Stjärnjägarna', stil: 'Köper de dyraste stjärnorna och fyller på med billiga spelare.', vikt: (p, v) => v * (1 + Math.min(1, p.pris[0] / 600) * .35) },
  { namn: 'Talangfabriken', stil: 'Satsar på spelare som är högst 23 år.', vikt: (p, v) => v * ((p.alder ?? 26) <= 23 ? 1.35 : .85) },
  { namn: 'Gamla Gardet', stil: 'Litar på rutin. Nästan alla har fyllt 29.', vikt: (p, v) => v * ((p.alder ?? 26) >= 29 ? 1.35 : .88) },
  { namn: 'Betongmuren', stil: 'Bygger bakifrån och vill hålla nollan.', vikt: (p, v) => v * (p.g === 'B' || p.g === 'MV' ? 1.3 : .9), form: '5-3-2' },
  { namn: 'Målkalaset', stil: 'Anfaller med tre och räknar bara mål.', vikt: (p, v) => v * (p.g === 'A' ? 1.35 : .92), form: '3-4-3' },
  { namn: 'Kalkylatorerna', stil: 'Köper mest poäng för pengarna, utan att bry sig om namnet.', vikt: (p, v) => v * 1.05 },
  { namn: 'Mittfältsklubben', stil: 'Vill äga mitten med fem mittfältare.', vikt: (p, v) => v * (p.g === 'M' ? 1.3 : .92), form: '3-5-2' },
  { namn: 'Fyndhörnan', stil: 'Köper aldrig någon som kostar mer än en tiondel av budgeten.', vikt: (p, v, b) => p.pris[0] > b * 1 ? 0 : v * 1.05 },
  { namn: 'Känslolaget', stil: 'Köper på magkänsla och byter ofta.', vikt: (p, v, b, r) => v * (.75 + r() * .55) },
];

/** Packar upp en säsong. Priser är i tiondels miljoner euro. */
function lasSasong(rad) {
  if (rad.klar) return rad.klar; if (rad.rader) return rad.klar = lasDjup(rad);
  const n = rad.n, start = rad.start, E = start.length, ALF = {};
  let k = 0; for (let i = 33; i < 127; i++) { const c = String.fromCharCode(i); if (!'"\\<.'.includes(c)) ALF[c] = ++k; }
  const spelare = rad.sp.split('\n').map(r => {
    const [id, namn, fod, pos, land, seg, fran, till, pr, fj, min, hand] = r.split('\t'), g = GRUPP[pos];
    const segm = seg.split(',').map(s => s.split('@').map(Number)), pris = []; let sist = 0; const andr = {};
    pr.split(' ').forEach((x, i) => { if (!i) sist = +x; else { const [e, v] = x.split(':'); andr[e] = +v; } });
    for (let e = 0; e < E; e++) { if (e in andr) sist = andr[e]; pris.push(sist); }
    const ar = +rad.ar.slice(0, 4), alder = ar - +fod.slice(0, 4) - (+fod.slice(4) > 8 ? 1 : 0);
    const minut = [...min].map(c => ALF[c] || 0), h = {}; if (hand) for (const x of hand.split(' ')) { const m = x.match(/^(\d+)(.*)$/); h[m[1]] = (h[m[1]] || '') + m[2]; }
    const [fmin, fmal, fass, fmatch] = fj.split(',').map(Number);
    const p = { id: +id, namn, pos, g, land, alder, seg: segm, fran: +fran, till: +till, pris, minut, h, forr: { min: fmin, mal: fmal, ass: fass, match: fmatch } };
    p.klubbVid = r => { let ut = segm[0][0]; for (const [k, f] of segm) if (f <= r) ut = k; return ut; };
    p.omg = minut.map((m, r) => rakna(p, r, m, h[r] || '', rad.ins[p.klubbVid(r)][r]));
    return p;
  });
  const S = { id: rad.id, liga: rad.liga, ar: rad.ar, n, E, start, klara: n, fore: 34, valuta: 'M€', budget: rad.budget * 10, klubbar: rad.klubbar, spelare, perId: new Map(spelare.map(p => [p.id, p])) };
  S.slut = e => e + 1 < E ? start[e + 1] : n;
  return rad.klar = S;
}
/** En säsong med djup statistik. De första omgångarna är försäsong: de sätter priserna men spelas inte. Säsongen kan fyllas på efter hand. */
function lasDjup(rad) {
  const { n, klara, fore } = rad, E = Math.floor((n - fore) / 3), start = Array.from({ length: E }, (_, i) => fore + i * 3), kl = Object.keys(rad.lag), ki = Object.fromEntries(kl.map((k, i) => [k, i])), per = new Map();
  rad.matcher.forEach(([omg, , h, b, hm, bm], i) => { const r = omg - 1; for (const x of rad.rader[i]) {
    const [lag, id] = x; let p = per.get(id); if (!p) { const [namn, fod, land, pos] = rad.spelare[id]; per.set(id, p = { id, namn, pos, g: GRUPP[pos], land, alder: fod ? +rad.ar - +fod.slice(0, 4) - (+fod.slice(4) > 3 ? 1 : 0) : null, seg: [], fran: 0, till: 99, minut: Array(n).fill(0), omg: Array(n).fill(null), sedd: r }); }
    if (!p.seg.length || p.seg.at(-1)[0] !== ki[lag]) p.seg.push([ki[lag], r]); if (x.length < 5) continue;
    const [, , min, bet, mal, ass, gult, rott, skott, , pass, nyck, tack, bryt, duell, duellV, drib, radd] = x, R = REGLER.djup, o = rakna(p, r, min, 'g'.repeat(mal) + 'a'.repeat(ass) + (gult ? 'y' : '') + (rott ? 'r' : ''), String(lag == h ? bm : hm));
    Object.assign(o, { bet: bet / 10, skott, pass, nyck, bryt: tack + bryt, duell, duellV, drib, radd }); o.extra = Math.floor(nyck / R.nyckelpass) + Math.floor(o.bryt / R.brytningar) + Math.floor(radd / R.raddningar) + (o.bet >= R.betyg ? R.betygP : 0); o.p += o.extra; p.omg[r] = o; p.minut[r] = min;
  } });
  const S = { id: rad.id, liga: rad.liga, ar: rad.ar, n, E, start, klara, fore, djup: true, valuta: rad.valuta, klubbar: kl.map(k => rad.lag[k]) };
  const spelare = [...per.values()].map(p => {
    p.klubbVid = r => { let ut = p.seg[0][0]; for (const [k, f] of p.seg) if (f <= r) ut = k; return ut; };
    const forst = start.findIndex(s => s > p.sedd); p.fran = forst < 0 ? 99 : forst;
    p.forr = summera(p, 0, fore); p.pris = start.map(s => s <= klara ? varde(p, s) : 0); for (let e = 1; e < E; e++) p.pris[e] ||= p.pris[e - 1]; return p;
  }).filter(p => p.fran < E && p.g).sort((a, b) => b.pris[0] - a.pris[0] || a.id - b.id);
  const ord = spelare.filter(p => p.fran === 0 && p.forr.min >= fore * 45).map(p => p.pris[0]); S.budget = Math.round(ord.reduce((s, x) => s + x, 0) / Math.max(1, ord.length) * 15 * .85 / 50) * 50;
  Object.assign(S, { spelare, perId: new Map(spelare.map(p => [p.id, p])), slut: e => e + 1 < E ? start[e + 1] : n }); return S;
}
/** Beräknat värde i tiondels miljoner kronor, efter speltid, betyg, mål, assist och ålder fram till omgång s. */
function varde(p, s) {
  let min = 0, bs = 0, bn = 0, off = 0, sen = 0; for (let r = 0; r < s; r++) { const o = p.omg[r]; if (!o) continue; min += o.min; if (o.bet) { bs += o.bet * o.min; bn += o.min; } off += o.mal * (p.g === 'A' ? .8 : 1) + o.ass * .6; if (r >= s - 6) sen += o.min; }
  const andel = min / (s * 90) * .5 + sen / (Math.min(6, s) * 90) * .5, bet = (bs + 6.75 * 270) / (bn + 270), a = p.alder ?? 26, alder = a <= 20 ? 1.5 : a <= 23 ? 1.3 : a <= 27 ? 1.05 : a <= 30 ? .8 : .5;
  return Math.max(5, Math.round(130 * Math.exp((bet - 6.9) * 1.6 + Math.min(1.1, off / (s + 3) * 1.3)) * (.12 + .88 * andel) * alder / 5) * 5);
}
/** Lägger ihop omgångarna från och med fr till men inte med till. */
function summera(p, fr, till) {
  const u = { match: 0, min: 0, mal: 0, ass: 0, noll: 0, gult: 0, rott: 0, p: 0, extra: 0, skott: 0, pass: 0, nyck: 0, bryt: 0, duell: 0, duellV: 0, drib: 0, radd: 0, betS: 0, betN: 0, omg: till - fr };
  for (let r = fr; r < till; r++) { const o = p.omg[r]; if (!o) continue; u.match++; u.noll += o.noll ? 1 : 0; for (const k of ['min', 'mal', 'ass', 'gult', 'rott', 'p']) u[k] += o[k]; if (o.bet !== undefined) { for (const k of ['extra', 'skott', 'pass', 'nyck', 'bryt', 'duell', 'duellV', 'drib', 'radd']) u[k] += o[k]; if (o.bet) { u.betS += o.bet; u.betN++; } } }
  u.bet = u.betN ? u.betS / u.betN : null; return u;
}
/** Poängen för en spelare i en omgång, med varje del för sig. */
function rakna(p, r, m, h, ins) {
  if (!m) return null; const R = REGLER.poang, antal = c => h.split(c).length - 1;
  const d = { r, min: m, mal: antal('g'), ass: antal('a'), gult: antal('y') ? 1 : 0, rott: antal('r') ? 1 : 0, noll: m >= 60 && ins === '0' && R.nolla[p.g] > 0 };
  d.p = (m >= 60 ? R.spelat60 : R.spelat) + d.mal * R.mal[p.g] + d.ass * R.assist + (d.noll ? R.nolla[p.g] : 0) + d.gult * R.gult + d.rott * R.rott;
  return d;
}
/** Säsongen hittills, före etapp e. Bara sådant som redan har hänt. */
function hittills(S, p, e) {
  p.hit ||= []; if (p.hit[e]) return p.hit[e];
  return p.hit[e] = summera(p, S.start[0], e >= S.E ? S.n : S.start[e]);
}
const tillganglig = (p, e) => e >= p.fran && e < p.till;
const pris = (p, e) => p.pris[Math.min(e, p.pris.length - 1)];
const saljpris = (p, e) => Math.max(1, Math.round(pris(p, e) * (1 - REGLER.avgift)));

function slump(fro) { let a = 0; for (const c of String(fro)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** Vad en spelare väntas ge per omgång, räknat på förra säsongen, priset och säsongen hittills. */
function vantat(S, p, e) {
  const f = p.forr, R = REGLER.poang;
  const hel = S.fore * 90, andel = Math.min(1, f.min / hel), per = f.min > hel * .13 ? (f.mal * R.mal[p.g] + f.ass * R.assist) / (f.min / 90) : 0;
  const prisdel = Math.min(1, Math.log10(1 + pris(p, 0)) / Math.log10(1 + S.budget / 6));
  const bas = f.min > hel * .29 ? andel * (2 + per + R.nolla[p.g] * .28) : prisdel * 2.3, fore = S.djup ? f.p / S.fore * .45 + prisdel * 3 * .55 : bas * .7 + prisdel * 2.6 * .3;
  const h = hittills(S, p, e); if (!h.omg) return fore;
  const sen = e > 0 ? senaste(S, p, e, 2) : null, nu = h.p / h.omg, w = Math.min(.85, h.omg / 14);
  return fore * (1 - w) + (nu * .55 + (sen ? sen.p / sen.omg : nu) * .45) * w;
}
function senaste(S, p, e, antal = 1) {
  return summera(p, S.start[Math.max(0, e - antal)], e >= S.E ? S.n : S.start[e]);
}
/** Bästa laget för en budget. Hittar rätt avvägning mellan värde och pris för varje formation. */
function basta(kandidater, budget, former, bank = true) {
  let topp = null; const perG = { MV: [], B: [], M: [], A: [] }; for (const k of kandidater) if (k.v > 0) perG[k.p.g].push(k);
  for (const f of former) {
    const [b, m, a] = REGLER.formationer[f], behov = { MV: 1, B: b, M: m, A: a }; let lo = 0, hi = 1, ut = null;
    const valj = l => { const xi = []; for (const g of GORDNING) { const s = perG[g].map(k => [k.v - l * k.pris, k]).sort((x, y) => y[0] - x[0]); if (s.length < behov[g]) return null; xi.push(...s.slice(0, behov[g]).map(x => x[1])); } return xi; };
    const kost = xi => xi.reduce((s, k) => s + k.pris, 0), tak = bank ? budget * .93 : budget;
    for (let i = 0; i < 22; i++) { const l = (lo + hi) / 2, xi = valj(l); if (!xi) break; if (kost(xi) > tak) lo = l; else { hi = l; ut = xi; } }
    if (!ut) continue;
    // Använd det som blev över: byt upp en plats i taget så länge det lönar sig.
    let kvar = tak - kost(ut); for (let varv = 0; varv < 8; varv++) { let bast = null; for (let i = 0; i < ut.length; i++) for (const k of perG[ut[i].p.g]) if (k.v > ut[i].v && k.pris - ut[i].pris <= kvar && !ut.includes(k) && (!bast || k.v - ut[i].v > bast[2])) bast = [i, k, k.v - ut[i].v]; if (!bast) break; kvar -= bast[1].pris - ut[bast[0]].pris; ut[bast[0]] = bast[1]; }
    const v = ut.reduce((s, k) => s + k.v, 0); if (!topp || v > topp.v) topp = { v, form: f, xi: ut, kost: kost(ut) };
  }
  if (!topp) return null; const bankl = [];
  if (bank) { let kvar = budget - topp.kost; for (const g of ['MV', 'B', 'M', 'A']) { const t = perG[g].filter(k => !topp.xi.includes(k) && k.pris <= kvar / (4 - bankl.length)).sort((x, y) => y.v - x.v)[0]; if (t) { bankl.push(t); kvar -= t.pris; } } }
  return { form: topp.form, xi: topp.xi.map(k => k.p.id), bank: bankl.map(k => k.p.id), v: topp.v };
}
const formid = Object.keys(REGLER.formationer);
/** Datorlagen bedömer bara det som är känt när etappen börjar. */
function datorval(S, i, e, niva, fro, budget) {
  const N = REGLER.svarighet[niva], L = LAG[i], r = slump(`${fro}-${i}-${L.namn === 'Känslolaget' ? e : 0}`);
  const k = []; for (const p of S.spelare) { const brus = r(), extra = r(); if (!tillganglig(p, e)) continue; const v = vantat(S, p, e) * (1 + (1 - N.blick) * (brus * 1.6 - .8)); k.push({ p, pris: pris(p, e), v: L.vikt(p, v, S.budget / 10, () => extra) }); }
  return basta(k, budget, L.form ? [L.form] : ['4-3-3', '4-4-2', '3-5-2', '3-4-3']);
}
function datorlag(S, niva, fro) { return LAG.map((L, i) => { const b = Math.round(S.budget * REGLER.svarighet[niva].budget), v = datorval(S, i, 0, niva, fro, b); return { form: v.form, xi: v.xi, bank: v.bank, kassa: b - [...v.xi, ...v.bank].reduce((s, id) => s + pris(S.perId.get(id), 0), 0) }; }); }
function datorbyten(S, lag, i, e, niva, fro) {
  const N = REGLER.svarighet[niva], L = LAG[i], r = slump(`${fro}-${i}-b${e}`), varde = p => L.vikt(p, vantat(S, p, e) * (1 + (1 - N.blick) * (r() * 1 - .5)), S.budget / 10, r);
  let { xi, bank, kassa } = lag; xi = [...xi]; bank = [...bank]; const P = id => S.perId.get(id);
  // Sätt in en bättre reserv, sälj sedan den svagaste.
  for (let j = 0; j < bank.length; j++) { const b = P(bank[j]), sv = xi.map((id, n) => [vantat(S, P(id), e) * (tillganglig(P(id), e) ? 1 : 0), n]).filter(x => P(xi[x[1]]).g === b.g).sort((x, y) => x[0] - y[0])[0]; if (sv && tillganglig(b, e) && vantat(S, b, e) > sv[0] * 1.1) { [xi[sv[1]], bank[j]] = [bank[j], xi[sv[1]]]; } }
  const antal = N.byten + (xi.some(id => !tillganglig(P(id), e)) ? 1 : 0) + (L.namn === 'Känslolaget' && N.byten ? 1 : 0);
  for (let b = 0; b < antal; b++) {
    let bast = null; for (let n = 0; n < xi.length; n++) { const ut = P(xi[n]), uv = tillganglig(ut, e) ? varde(ut) : 0, tak = kassa + saljpris(ut, e);
      for (const p of S.spelare) if (p.g === ut.g && tillganglig(p, e) && pris(p, e) <= tak && !xi.includes(p.id) && !bank.includes(p.id)) { const d = varde(p) - uv; if (d > .35 && (!bast || d > bast[0])) bast = [d, n, p]; } }
    if (!bast) break; kassa += saljpris(P(xi[bast[1]]), e) - pris(bast[2], e); xi[bast[1]] = bast[2].id;
  }
  return { form: lag.form, xi, bank, kassa };
}
function kemi(S, xi, e) {
  const r = S.start[e], P = xi.filter(Boolean).map(id => S.perId.get(id)), kl = {}, la = {};
  for (const p of P) { const k = p.klubbVid(r); kl[k] = (kl[k] || 0) + 1; la[p.land] = (la[p.land] || 0) + 1; }
  return P.filter(p => kl[p.klubbVid(r)] >= 3 || la[p.land] >= 3).map(p => p.id);
}
/** Spelar en etapp för ett lag. Spelar en startspelare inte en omgång hoppar en reserv på samma plats in. */
function spelaEtapp(S, lag, e) {
  const rader = new Map(), omg = []; let summa = 0; const rad = id => { if (!rader.has(id)) rader.set(id, { id, p: 0, min: 0, mal: 0, ass: 0, noll: 0, gult: 0, rott: 0, extra: 0, omg: [], start: lag.xi.includes(id) }); return rader.get(id); };
  lag.xi.concat(lag.bank).filter(Boolean).forEach(rad);
  for (let r = S.start[e]; r < S.slut(e); r++) {
    const anv = new Set(), rec = { r, p: 0, hand: [] };
    const ta = (id, inh) => { const o = S.perId.get(id).omg[r], x = rad(id); x.p += o.p; x.min += o.min; x.mal += o.mal; x.ass += o.ass; x.noll += o.noll ? 1 : 0; x.gult += o.gult; x.rott += o.rott; x.extra += o.extra || 0; x.omg.push(o); rec.p += o.p; if (inh || o.mal || o.ass || o.noll && S.perId.get(id).g !== 'M' || o.rott) rec.hand.push({ id, inh, o }); };
    for (const id of lag.xi) { if (!id) continue; const p = S.perId.get(id); if (p.omg[r]) { ta(id); continue; } const b = lag.bank.find(x => x && !anv.has(x) && S.perId.get(x).g === p.g && S.perId.get(x).omg[r]); if (b) { anv.add(b); ta(b, true); } }
    summa += rec.p; omg.push(rec);
  }
  const km = kemi(S, lag.xi, e); return { p: summa + km.length * REGLER.kemi, kemi: km.length * REGLER.kemi, kemiId: km, omg, rader: [...rader.values()] };
}
/** Vilka som möts i etapp e. Lag 0 är spelaren. */
function matcher(e, antal = 10) { const l = [...Array(antal - 1).keys()].map(i => i + 1), v = l.slice(e % l.length).concat(l.slice(0, e % l.length)), alla = [0, ...v], ut = []; for (let i = 0; i < antal / 2; i++) ut.push([alla[i], alla[antal - 1 - i]]); return ut; }
function tabell(res, antal = 10) {
  const t = [...Array(antal)].map((_, i) => ({ i, s: 0, v: 0, o: 0, f: 0, p: 0, tot: 0 }));
  res.forEach((r, e) => { r.forEach((p, i) => { t[i].tot += p; }); for (const [a, b] of matcher(e, antal)) { const d = r[a] - r[b]; t[a].s++; t[b].s++; if (Math.abs(d) <= REGLER.oavgjort) { t[a].o++; t[b].o++; t[a].p++; t[b].p++; } else { const [x, y] = d > 0 ? [a, b] : [b, a]; t[x].v++; t[x].p += 3; t[y].f++; } } });
  return t.sort((x, y) => y.p - x.p || y.tot - x.tot || x.i - y.i);
}
/** Efteråt: ett av de bästa lagen som gick att köpa från start för samma pengar. */
function facit(S, budget) { return basta(S.spelare.filter(p => tillganglig(p, 0)).map(p => ({ p, pris: p.pris[0], v: hittills(S, p, S.E).p })), budget, formid, false); }
