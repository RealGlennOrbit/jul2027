'use strict';
/* Egna banor. En bana är bara en beskrivning (siffror, färger och korta texter), aldrig kod.
   Allt tvättas här innan det ritas, så att en konstig beskrivning ändå blir en bana som går att åka. */
const BANREGLER = { maxBanor: 8, delMin: 40, delMax: 260, langdMin: 500, langdMax: 2200, minRadie: 30, maxLutning: 0.16, start: 70, mal: 110 };
const TRADTYPER = ['gran', 'lovtrad', 'palm', 'kristall', 'klubba', 'svamp', 'kaktus'];
const hexfarg = (v, reserv) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? parseInt(v.slice(1), 16) : reserv;
const kortText = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const tal = (v, a, b, reserv) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : reserv;

/** Gör om en beskrivning till en säker sådan, eller null om det inte är en bana. */
function tvattaBana(b) {
  if (!b || typeof b !== 'object' || !Array.isArray(b.delar)) return null;
  const R = BANREGLER, delar = []; let sum = 0;
  for (const d of b.delar.slice(0, 24)) {
    if (!d || typeof d !== 'object') continue; const langd = Math.round(tal(d.langd, R.delMin, R.delMax, 0)); if (!langd) continue;
    if (sum + langd > R.langdMax - R.start - R.mal) break; sum += langd;
    const maxSvang = Math.floor(langd / R.minRadie * 57.3), maxHojd = langd * R.maxLutning;
    delar.push({ langd, svang: Math.round(tal(d.svang, -maxSvang, maxSvang, 0)), hojd: Math.round(tal(d.hojd, -maxHojd, maxHojd, 0) * 10) / 10 });
  }
  if (!delar.length) return null;
  for (let i = 0; sum < R.langdMin - R.start - R.mal; i++) { delar.push({ langd: 80, svang: 0, hojd: 0 }); sum += 80; }
  const v = b.varld && typeof b.varld === 'object' ? b.varld : {}, sk = (Array.isArray(b.skyltar) ? b.skyltar : []).map(t => kortText(t, 16).toUpperCase()).filter(Boolean).slice(0, 4), titel = kortText(b.titel, 24) || 'Min bana';
  return { titel, delar, skyltar: sk.length ? sk : [titel.toUpperCase().slice(0, 16)], fore: b.fore === 'hart' || b.fore === 'nysno' ? b.fore : '', ljus: b.ljus === 'dag' || b.ljus === 'kvall' ? b.ljus : '',
    varld: { trad: TRADTYPER.includes(v.trad) ? v.trad : 'gran', tradfarg: '#' + hexfarg(v.tradfarg, 0x285f49).toString(16).padStart(6, '0'), snofarg: '#' + hexfarg(v.snofarg, 0xffffff).toString(16).padStart(6, '0'), himmelfarg: '#' + hexfarg(v.himmelfarg, 0xa9cde8).toString(16).padStart(6, '0'), tathet: tal(v.tathet, 0, 1, .7) } };
}
/** Räknar fram sträckningen. En sväng som skulle korsa banan görs mindre, eller vänds åt andra hållet, bara just där. */
function rakna(b) {
  const R = BANREGLER, alla = [{ langd: R.start, svang: 0, hojd: 0 }, ...b.delar, { langd: R.mal, svang: 0, hojd: 0 }]; let L = 0; for (const d of alla) L += d.langd;
  const del = (d, k, r, x, z) => { const n = Math.round(d.langd / 5), st = d.langd / n, p = []; for (let i = 0; i < n; i++) { const u = (i + .5) / n; r += d.svang * k / 57.3 / n * (d.langd < 60 ? 1 : .5 + 3 * u * (1 - u)); x += Math.sin(r) * st; z -= Math.cos(r) * st; p.push([x, z]); } return { p, r }; };
  const fritt = (g, ny, extra) => { const q = [...ny]; if (extra) { const a = q[q.length - 1], c = q[q.length - 2] || g[g.length - 1]; for (let i = 1; i <= 19; i++) q.push([a[0] + (a[0] - c[0]) * i, a[1] + (a[1] - c[1]) * i]); } const alla2 = [...g, ...q]; for (let j = g.length; j < alla2.length; j++) for (let i = 0; i < j - 8; i++) if ((alla2[i][0] - alla2[j][0]) ** 2 + (alla2[i][1] - alla2[j][1]) ** 2 < 27 * 27) return false; return true; };
  const FORL = 13, rita = kmax => { const g = []; for (let i = FORL; i >= 0; i--) g.push([0, i * 5]); let r = 0; for (let n = 0; n < alla.length; n++) { const d = alla[n], [x, z] = g[g.length - 1], sist = n === alla.length - 1; let vald = null; for (const k of d.svang ? [1, .7, .4, -.6, -1, .15] : [1]) { const t = del(d, k * kmax, r, x, z); if (fritt(g, t.p, true)) { vald = t; break; } } if (!vald) return null; g.push(...vald.p); r = vald.r; } return g.slice(FORL); };
  let p = null; for (let k = 1; !p && k > .05; k *= .75) p = rita(k); if (!p) p = rita(0);
  const profil = [[-60, 0]]; let s = 0, h = 0; for (const d of alla) { profil.push([s, h]); s += d.langd; h += d.hojd; } profil.push([L, h], [L + 100, h]);
  return { langd: L, punkter: p.filter((_, i) => i % 2 === 0 || i === p.length - 1), profil };
}
/** Bygger det som spelmotorn behöver: vätska, coach, toppar, skyltar och medaljer får sina platser av banans form. */
function byggBana(ra, id) {
  const b = tvattaBana(ra); if (!b) return null; const g = rakna(b), L = g.langd, P = g.profil;
  const H = s => { for (let i = 1; i < P.length; i++) if (s <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (s - P[i - 1][0]) / ((P[i][0] - P[i - 1][0]) || 1); return P[P.length - 1][1]; };
  let bv = 1e9, v0 = L * .4; for (let s = Math.max(130, L * .22); s < L * .72 - 84; s += 10) { const k = Math.abs(H(s + 84) - H(s)) + Math.abs(H(s + 42) - H(s)) + Math.abs(s / L - .42) * 6; if (k < bv) { bv = k; v0 = s; } } v0 = Math.round(v0);
  let bc = -1e9, c0 = L * .7; for (let s = 110; s < L - 230; s += 10) { if (s + 100 > v0 - 30 && s < v0 + 114) continue; const k = H(s + 100) - H(s) + s / L * 2; if (k > bc) { bc = k; c0 = s; } } c0 = Math.round(c0);
  const toppar = []; for (let i = 2; i < P.length - 2; i++) { const s = P[i][0]; if (P[i][1] - P[i - 1][1] > 2 && P[i + 1][1] <= P[i][1] && s > 120 && s < L - 150) toppar.push(s); }
  const m = L / 1408;
  return { id, titel: b.titel, egen: true, beskrivning: b, langd: L, punkter: g.punkter, profil: P, spar: FALUN.spar, vatska: { fran: v0, till: v0 + 84, mugg: v0 + 44, sidospar: 6.8, ork: 28 }, coach: { fran: c0, till: c0 + 100 }, toppar: toppar.slice(0, 5),
    antalMedaljer: { brons: Math.round(9 * m), silver: Math.max(1, Math.round(5 * m)), guld: Math.max(1, Math.round(3 * m)) }, skyltar: b.skyltar, publik: { stadion: 170, backar: Math.min(200, 60 * toppar.length), langsSparet: Math.round(170 * m) }, fore: b.fore, ljus: b.ljus, varld: b.varld };
}
function slumpaBana() {
  const v = l => l[Math.random() * l.length | 0], t = v([['Granskogen', 'gran', '#285f49', '#ffffff', '#a9cde8'], ['Kristallberget', 'kristall', '#5fd4e8', '#dfeaff', '#7a86d8'], ['Godislandet', 'klubba', '#f06aa8', '#ffe6f2', '#ffc9de'], ['Svampdalen', 'svamp', '#d94a3f', '#f3fbef', '#b9e0c8'], ['Palmviken', 'palm', '#3aa655', '#fff6df', '#8fdcf0'], ['Björkåsen', 'lovtrad', '#d98a2b', '#fffaf2', '#f3cfa6']]);
  const delar = []; let h = 0, s = 0; while (s < 700 + Math.random() * 700) { const langd = 60 + Math.random() * 120, upp = h < 6 ? 1 : h > 34 ? -1 : v([1, -1, 0]), hojd = upp * langd * (.05 + Math.random() * .1); delar.push({ langd, svang: v([0, -1, 1, -1, 1]) * (25 + Math.random() * 110), hojd }); s += langd; h += hojd; }
  return tvattaBana({ titel: t[0], delar, skyltar: [t[0]], fore: v(['hart', 'nysno', '']), ljus: v(['dag', 'dag', 'kvall']), varld: { trad: t[1], tradfarg: t[2], snofarg: t[3], himmelfarg: t[4], tathet: .5 + Math.random() * .5 } });
}

/* ---------- Bygga i chatten ---------- */
let utkastBana = null, bygger = false; // banan som chatten handlar om just nu: { id, b }
const nyttBanid = () => 'b' + Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36);
const egnaBanor = () => Object.entries(sparat.banor || {}).filter(([, b]) => tvattaBana(b));
const kanChatta = () => { try { return typeof window.portal?.byggBana === 'function'; } catch (e) { return false; } };
function pratbubbla(vem, text) { const p = document.createElement('p'); p.className = 'prat ' + vem; p.textContent = text; $('banlogg').append(p); p.scrollIntoView({ block: 'end' }); return p; }
/** Liten karta och höjdkurva, så att man ser banan innan man åker. */
function ritaKarta(b) {
  const g = rakna(b), c = document.createElement('canvas'); c.width = 560; c.height = 300; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Karta över ${b.titel}, ${g.langd} meter`); const k = c.getContext('2d'); k.fillStyle = b.varld.himmelfarg; k.fillRect(0, 0, 560, 300); k.fillStyle = b.varld.snofarg; k.fillRect(0, 0, 560, 200);
  const xs = g.punkter.map(p => p[0]), zs = g.punkter.map(p => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), m = Math.min(510 / (Math.max(...xs) - x0 || 1), 156 / (Math.max(...zs) - z0 || 1)), ox = (560 - (Math.max(...xs) - x0) * m) / 2, oz = (200 - (Math.max(...zs) - z0) * m) / 2;
  k.lineJoin = k.lineCap = 'round'; const linje = (f, w) => { k.beginPath(); g.punkter.forEach((p, i) => k[i ? 'lineTo' : 'moveTo'](ox + (p[0] - x0) * m, oz + (p[1] - z0) * m)); k.strokeStyle = f; k.lineWidth = w; k.stroke(); }; linje('#0c2233', 11); linje('#ffb545', 6);
  [[0, '#3fae6a'], [g.punkter.length - 1, '#d9323f']].forEach(([i, f]) => { k.beginPath(); k.arc(ox + (xs[i] - x0) * m, oz + (zs[i] - z0) * m, 9, 0, 7); k.fillStyle = f; k.fill(); k.lineWidth = 3; k.strokeStyle = '#fff'; k.stroke(); });
  const hs = g.profil.map(p => p[1]), lo = Math.min(...hs), hi = Math.max(...hs, lo + 12); k.beginPath(); k.moveTo(0, 300); g.profil.forEach(([s, h]) => k.lineTo(Math.max(0, Math.min(1, s / g.langd)) * 560, 288 - (h - lo) / (hi - lo) * 70)); k.lineTo(560, 300); k.fillStyle = 'rgba(12,34,51,.78)'; k.fill(); return c;
}
function visaBankort() {
  const r = $('bankort'); r.replaceChildren(); if (!utkastBana) return; const b = utkastBana.b, g = rakna(b); let klatt = 0; b.delar.forEach(d => klatt += Math.max(0, d.hojd));
  const t = document.createElement('p'); const f = document.createElement('b'); f.textContent = b.titel; t.append(f, ` ${g.langd} meter, ${Math.round(klatt)} meter uppför`); const a = document.createElement('button'); a.type = 'button'; a.className = 'stor'; a.textContent = 'Åk banan'; a.onclick = () => { const id = utkastBana.id; valjBana(id).then(starta); }; r.append(ritaKarta(b), t, a);
}
/** Sparar en färdig bana. Ändrar man en bana ersätts den gamla. */
function sparaBana(b) { const gammal = utkastBana?.id, id = nyttBanid(); sparat.banor = Object.assign({}, sparat.banor); if (gammal) delete sparat.banor[gammal]; const ids = Object.keys(sparat.banor); while (ids.length >= BANREGLER.maxBanor) delete sparat.banor[ids.shift()]; sparat.banor[id] = b; utkastBana = { id, b }; if (sparat.bana === gammal) sparat.bana = id; spara(); }
function ritaBanlista() {
  const l = $('banlista'), e = egnaBanor(); $('banrubrik').hidden = !e.length; l.replaceChildren(...e.map(([id, b]) => { const d = document.createElement('div'); d.className = 'banrad'; const t = document.createElement('span'); t.textContent = b.titel; const k = (txt, namn, fn) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = txt; x.setAttribute('aria-label', `${txt} ${b.titel}`); x.onclick = fn; x.disabled = bygger; return x; };
    let saker = false; const bort = k('Ta bort', '', () => { if (!saker) { saker = true; bort.textContent = 'Säkert?'; return; } sparat.banor = Object.assign({}, sparat.banor); delete sparat.banor[id]; if (utkastBana?.id === id) { utkastBana = null; visaBankort(); } if (sparat.bana === id) valjBana('falun'); spara(); ritaBanlista(); });
    d.append(t, k('Ändra', '', () => { utkastBana = { id, b: tvattaBana(b) }; $('banlogg').replaceChildren(); pratbubbla('claude', kanChatta() ? `Vad vill du ändra på ${b.titel}?` : `Här är ${b.titel}.`); visaBankort(); ritaBanlista(); $('bygg').scrollTop = 0; }), bort); return d; }));
}
function oppnaBygge() {
  const kan = kanChatta(); if (!$('banlogg').childElementCount) pratbubbla('claude', kan ? 'Hej! Jag är Banbyggaren, en AI. Beskriv en bana, så ritar jag den. Hur ser världen ut? Är det långa backar, tvära kurvor eller raketfart?' : 'Banbyggaren är inte kopplad just nu. Du kan slumpa en bana så länge.');
  $('banform').hidden = $('banfinstilt').hidden = $('banforslag').hidden = !kan; visaBankort(); ritaBanlista(); visa('bygg');
}
async function onskaBana(text) {
  if (bygger || !(text = text.trim())) return; bygger = true; $('banknapp').disabled = $('slumpbana').disabled = true; ritaBanlista(); pratbubbla('barn', text); const v = pratbubbla('claude jobbar', 'Ritar banan …');
  let svar; try { svar = await window.portal.byggBana(text, utkastBana ? utkastBana.b : null); } catch (e) { svar = { fel: e && e.message || 'Det gick inte att bygga just nu. Försök igen om en stund.' }; }
  bygger = false; $('banknapp').disabled = $('slumpbana').disabled = false; v.remove(); const b = svar && svar.bana ? tvattaBana(svar.bana) : null;
  pratbubbla('claude', kortText(svar?.fel || svar?.svar, 600) || (b ? 'Klart! Prova banan.' : 'Berätta lite mer om banan.')); if (svar?.fel && !$('banonskan').value) $('banonskan').value = text;
  if (b) { sparaBana(b); visaBankort(); $('bankort').scrollIntoView({ block: 'end' }); } ritaBanlista();
}
function kopplaBygge() {
  const skicka = $('banknapp').onclick = () => { const t = $('banonskan').value; if (!t.trim() || bygger) return; $('banonskan').value = ''; onskaBana(t); };
  $('banonskan').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey && matchMedia('(hover:hover)').matches) { e.preventDefault(); skicka(); } };
  $('banforslag').querySelectorAll('button').forEach(k => k.onclick = () => onskaBana(k.textContent));
  $('slumpbana').onclick = () => { if (bygger) return; utkastBana = null; sparaBana(slumpaBana()); pratbubbla('claude', `Jag slumpade fram ${utkastBana.b.titel}.`); visaBankort(); ritaBanlista(); };
  $('nybana').onclick = () => { if (bygger) return; utkastBana = null; $('banlogg').replaceChildren(); oppnaBygge(); };
  $('visabygg').onclick = $('resbygg').onclick = () => { if (lage !== 'meny') tillMeny(); oppnaBygge(); };
}
