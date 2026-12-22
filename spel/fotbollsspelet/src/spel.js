const $ = (s, r = document) => r.querySelector(s);
/** Skapar ett element. Text blir alltid text, aldrig HTML. */
function el(t, a = {}, ...barn) { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...barn.flat(9).filter(b => b != null && b !== false)); return e; }
const tal = (n, d = 0) => Number(n).toLocaleString('sv-SE', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
const V = () => S?.valuta || 'M€', M = n => tal(n / 10, Math.abs(n) < 1000 && n % 10 ? 1 : 0) + ' ' + V(), Mk = n => tal(n / 10, Math.abs(n) < 1000 && n % 10 ? 1 : 0);
const stil = matchMedia('(prefers-reduced-motion: reduce)');
const GNAMN = { MV: 'Målvakt', B: 'Back', M: 'Mittfältare', A: 'Anfallare' }, GFLER = { MV: 'Målvakter', B: 'Backar', M: 'Mittfältare', A: 'Anfallare' };
const PNAMN = { MV: 'målvakt', MB: 'mittback', VB: 'vänsterback', HB: 'högerback', DM: 'defensiv mittfältare', CM: 'central mittfältare', OM: 'offensiv mittfältare', VM: 'vänstermittfältare', HM: 'högermittfältare', SS: 'släpande anfallare', CF: 'centeranfallare', VY: 'vänsterytter', HY: 'högerytter', BA: 'back', MF: 'mittfältare', AN: 'anfallare' };
const FARGER = [['#b01e33', '#fff', 'Röd'], ['#1d4fa3', '#fff', 'Blå'], ['#f2c230', '#1c1b30', 'Gul'], ['#f6f4ee', '#1c1b30', 'Vit'], ['#5b2a86', '#fff', 'Lila'], ['#0c7c86', '#fff', 'Turkos']];
const UTM = [
  ['guld', 'Mästare', 'Vinn serien på valfri svårighet.', x => x.plats === 1],
  ['expert', 'Expertmästare', 'Vinn serien på Expert.', x => x.plats === 1 && x.g.niva === 'expert'],
  ['hemlig', 'Bara siffror', 'Vinn serien med hemliga namn.', x => x.plats === 1 && x.g.hemlig],
  ['halv', 'Halva kassan', 'Kom bland de tre bästa med halva budgeten.', x => x.plats <= 3 && x.g.halv],
  ['unga', 'Ungdomslaget', 'Kom bland de tre bästa utan att någon gång köpa en spelare över 21 år.', x => x.plats <= 3 && x.agda.every(p => p.alder != null && p.alder <= 21)],
  ['stjarnfritt', 'Inga stjärnor', 'Vinn serien utan att någon gång betala mer än en tiondel av budgeten för en spelare.', x => x.plats === 1 && x.kop.every(k => k <= x.S.budget / 10)],
  ['landslag', 'Landslaget', 'Kom bland de tre bästa med minst åtta startspelare från samma land i varje etapp.', x => x.plats <= 3 && x.g.hist.every(h => { const l = {}; h.xi.forEach(id => { const n = x.S.perId.get(id).land; l[n] = (l[n] || 0) + 1; }); return Math.max(...Object.values(l)) >= 8; })],
  ['obesegrad', 'Obesegrad', 'Gå igenom en hel säsong utan att förlora.', x => x.rad.f === 0],
  ['klipp', 'Klippet', 'Sälj en spelare för minst dubbelt så mycket som du betalade, med minst 5 miljoner i vinst.', x => x.g.sald.some(([, k, s]) => s >= 2 * k && s - k >= 50)],
  ['facit', 'Nära facit', 'Samla minst 80 procent av facitlagets poäng.', x => x.andel >= .8],
  ['alla5', 'Europaturné', 'Spela klart en säsong i fem olika ligor.', x => new Set(Object.keys(D.rekord).map(k => k.split('-')[0])).size >= 5],
];
const SAS = [...(window.portal?.speldata?.extra || []), ...(window.portal?.speldata?.sasonger || DATA)], EXTRA = SAS.filter(s => s.rader);
const FT = t => S?.djup ? t.replace(/förra säsongen/, 'omgång 1–3').replace(/Förra säsongen/, 'Omgång 1–3') : t;
/** Hur många etapper som går att spela. Säsonger som fylls på får fler efter hand. */
const oppna9 = s => s.rader ? Math.min(9, Math.floor((s.klara - s.fore) / 3)) : 9;
const D = Object.assign({ v: 1, spel: null, rekord: {}, bast: {}, utm: [], lagnamn: '', farg: 0 }, (window.portal ? window.portal.data : hamtaLokalt())?.v === 1 ? (window.portal ? window.portal.data : hamtaLokalt()) : {});
const spara = () => { try { window.portal ? window.portal.spara(D) : localStorage.setItem('fotbollsspelet', JSON.stringify(D)); } catch {} };
/** Utanför portalen sparas spelet i webbläsaren, om det går. */
function hamtaLokalt() { try { return JSON.parse(localStorage.getItem('fotbollsspelet')); } catch { return null; } }
let S = null, G = D.spel, flik = 'lag', vy = null, sort = null, filt = {}, visaAntal = 40, jmf = null, spelarNu = false;
const P = id => S.perId.get(id);
const klarS = () => G.e >= S.E;
let ntid; function notis(t) { const n = $('#notis'); n.textContent = t; n.hidden = false; clearTimeout(ntid); ntid = setTimeout(() => { n.hidden = true; }, 2600); }

// ---------- Namn, även när de är hemliga ----------
const dolt = () => G.hemlig && !klarS();
const kod = id => { const r = slump(G.fro + 'n' + id); return String(Math.floor(r() * 9000) + 1000); };
const namn = p => dolt() ? 'Spelare ' + kod(p.id) : p.namn;
const kort = p => { if (dolt()) return kod(p.id); const d = p.namn.split(' '); if (d.length < 2) return p.namn; const i = d.findIndex((x, n) => n && /^(van|von|de|da|di|del|der|den|dos|el|al|le|la|ter|ten|mac|mc|ben|st\.?)$/i.test(x)); return i > 0 ? d.slice(i).join(' ') : /^(jr\.?|júnior|junior|neto|filho)$/i.test(d.at(-1)) ? d.slice(-2).join(' ') : d.at(-1); };
const klubb = (p, e = G.e) => { if (dolt()) return 'Hemlig klubb'; return S.klubbar[p.klubbVid(S.start[Math.min(e, S.E - 1)])]; };
const lagnamn = i => i ? LAG[i - 1].namn : D.lagnamn || 'Ditt lag';

// ---------- Startsidan ----------
const nytt = { liga: null, sas: null, niva: 'lagom', hemlig: false, halv: false };
function chip(text, pa, f, liten) { return el('button', { class: 'chip', type: 'button', 'aria-pressed': String(!!pa), onclick: f }, text, liten && el('small', {}, liten)); }
function ritaStart() {
  if (!SAS.length) return $('#start').replaceChildren(el('header', { class: 'huvud' }, el('h1', {}, 'Fotbolls\u00adspelet'), el('p', {}, 'Spelets statistik kom inte fram. Gå tillbaka och öppna spelet igen. Hjälper det inte, säg till en förälder.')));
  $('#spel').hidden = true; $('#start').hidden = false; tema();
  const ligor = [...new Set(SAS.map(s => s.liga))]; nytt.liga ||= 'Premier League'; if (!ligor.includes(nytt.liga)) nytt.liga = ligor[0]; const ar = SAS.filter(s => s.liga === nytt.liga); if (!ar.some(s => s.id === nytt.sas)) nytt.sas = ar[0].id;
  const rad = SAS.find(s => s.id === nytt.sas), R = lasSasong(rad), bud = R.budget / 10, om = f => () => { f(); ritaStart(); };
  let pag = null; if (G) { const s = SAS.find(x => x.id === G.sid); if (s) pag = el('section', { class: 'fort' }, el('h2', {}, D.lagnamn || 'Ditt lag'), el('p', {}, `${s.liga} ${s.ar}. ${G.e >= 9 ? 'Säsongen är färdigspelad.' : G.e >= oppna9(s) ? `Etapp ${G.e + 1} är inte klar än.` : G.e ? `Etapp ${G.e + 1} av 9 väntar.` : 'Laget är inte klart än.'}`), el('button', { class: 'k', type: 'button', onclick: () => oppna() }, G.e >= 9 ? 'Se resultatet' : 'Fortsätt säsongen')); }
  $('#start').replaceChildren(
    el('header', { class: 'huvud' }, el('h1', {}, 'Fotbolls\u00adspelet'), el('p', {}, 'Bygg ett lag av riktiga spelare. Deras riktiga matcher avgör hur det går.')), pag || '',
    el('section', { class: 'val' }, el('h2', {}, 'Lagets namn och tröja'), el('input', { type: 'text', maxlength: 22, value: D.lagnamn, placeholder: 'Skriv ett lagnamn', 'aria-label': 'Lagets namn', oninput: e => { D.lagnamn = e.target.value.trim(); }, onchange: spara }), el('div', { class: 'chips', style: 'margin-top:12px' }, FARGER.map(([f, , n], i) => el('button', { class: 'farg', type: 'button', style: `background:${f}`, 'aria-label': n, 'aria-pressed': String(D.farg === i), onclick: om(() => { D.farg = i; spara(); }) })))),
    el('section', { class: 'val' }, el('h2', {}, 'Liga'), el('div', { class: 'chips' }, ligor.map(l => chip(l, l === nytt.liga, om(() => { nytt.liga = l; }))))),
    el('section', { class: 'val' }, el('h2', {}, 'Säsong'), el('div', { class: 'chips' }, ar.map(s => chip(s.ar, s.id === nytt.sas, om(() => { nytt.sas = s.id; }), D.rekord[s.id] ? `Rekord ${tal(D.rekord[s.id])}` : oppna9(s) < 9 ? `${oppna9(s)} av 9 etapper än så länge` : null))), el('p', { style: 'margin-top:8px' }, `Budget ${tal(bud)} miljoner ${R.djup ? 'kronor' : 'euro'}${nytt.halv ? ', halverad till ' + tal(bud / 2, bud % 2 ? 1 : 0) : ''}.${R.djup ? ' Med betyg, nyckelpassningar, tacklingar och dueller. Omgång 1–3 sätter priserna.' : ''}`)),
    el('section', { class: 'val' }, el('h2', {}, 'Motstånd'), el('div', { class: 'chips' }, Object.entries(REGLER.svarighet).map(([k, v]) => chip(v.namn, k === nytt.niva, om(() => { nytt.niva = k; }), { lagom: '80 % av budgeten, byter sällan', tuff: '92 % av budgeten, bra koll', expert: 'Hela budgeten, läser all statistik' }[k])))),
    el('section', { class: 'val' }, el('h2', {}, 'Gör det svårare'),
      el('label', { class: 'kryss' }, el('input', { type: 'checkbox', checked: nytt.hemlig, onchange: e => { nytt.hemlig = e.target.checked; } }), el('span', {}, 'Hemliga namn', el('small', {}, 'Namn och klubbar visas först när säsongen är slut. Du ser bara siffrorna.'))),
      el('label', { class: 'kryss' }, el('input', { type: 'checkbox', checked: nytt.halv, onchange: e => { nytt.halv = e.target.checked; ritaStart(); } }), el('span', {}, 'Halva budgeten', el('small', {}, 'Motståndarna har kvar sin.')))),
    el('div', { style: 'margin-top:20px' }, el('button', { class: 'k stor rod', type: 'button', onclick: () => { if (G && G.e < 9 && (G.e > 0 || G.trupp.length)) bekrafta('Börja om?', 'Säsongen du håller på med försvinner. Rekord och utmaningar finns kvar.', 'Börja ny säsong', nySasong); else nySasong(); } }, 'Börja ny säsong')),
    el('section', { class: 'val' }, el('h2', {}, `Utmaningar, ${D.utm.length} av ${UTM.length} klarade`), el('ul', { class: 'meriter' }, UTM.map(([id, n, t]) => el('li', { class: D.utm.includes(id) ? 'klar' : '' }, el('span', { class: 'm', 'aria-hidden': 'true' }, D.utm.includes(id) ? '✓' : '–'), el('span', {}, el('b', {}, n, D.utm.includes(id) && el('span', { class: 'gomd' }, ' (klarad)')), t))))),
    el('p', { style: 'margin-top:20px;font-size:.88rem;color:var(--dov)' }, 'Statistik och marknadsvärden för de fem stora ligorna kommer från datasetet transfermarkt-datasets och slutar sommaren 2026. Enstaka spelare utan marknadsvärde saknas.' + (EXTRA.length ? ' Allsvenskan och Eliteserien kommer från en annan statistikkälla, och spelarnas värden där är uträknade av spelet.' : '') + ' Motståndarlagen är påhittade.'));
}
function tema() { const [f, t] = FARGER[D.farg] || FARGER[0]; document.documentElement.style.setProperty('--lag', f); document.documentElement.style.setProperty('--lagtext', t); }
function nySasong() {
  S = lasSasong(SAS.find(s => s.id === nytt.sas)); const fro = Math.random().toString(36).slice(2, 8);
  G = D.spel = { sid: S.id, niva: nytt.niva, hemlig: nytt.hemlig, halv: nytt.halv, fro, e: 0, kassa: Math.round(S.budget * (nytt.halv ? .5 : 1)), trupp: [], agda: [], kop: [], sald: [], form: '4-3-3', xi: Array(11).fill(null), lag: datorlag(S, nytt.niva, fro), res: [], hist: [], klar: false };
  vy = null; sort = null; filt = {}; jmf = null; spara(); oppna();
}
function oppna() { S = lasSasong(SAS.find(s => s.id === G.sid)); $('#start').hidden = true; $('#spel').hidden = false; tema(); flik = klarS() ? 'rapport' : 'lag'; vy = null; rita(); $('#sidoyta').scrollTop = 0; }

// ---------- Laget ----------
const platser = () => { const [b, m, a] = REGLER.formationer[G.form]; return ['MV', ...Array(b).fill('B'), ...Array(m).fill('M'), ...Array(a).fill('A')]; };
const bankId = () => G.trupp.map(t => t.id).filter(id => !G.xi.includes(id));
const agd = id => G.trupp.find(t => t.id === id);
function bytForm(f) {
  const gamla = G.xi.filter(Boolean); G.form = f; const pl = platser(), kvar = [...gamla, ...bankId().filter(id => !gamla.includes(id))];
  G.xi = pl.map(g => { const i = kvar.findIndex(id => P(id).g === g); return i < 0 ? null : kvar.splice(i, 1)[0]; });
}
function varfor(p) {
  if (agd(p.id)) return 'Du äger redan spelaren.'; if (klarS()) return 'Säsongen är slut.'; if (G.e < p.fran) return 'Kommer till ligan senare.'; if (!tillganglig(p, G.e)) return 'Har lämnat ligan.';
  if (G.trupp.length >= REGLER.trupp) return `Truppen är full. Sälj någon först, du kan ha ${REGLER.trupp} spelare.`; if (pris(p, G.e) > G.kassa) return `Du saknar ${M(pris(p, G.e) - G.kassa)}.`; return '';
}
function kop(p) { const f = varfor(p); if (f) return notis(f); const k = pris(p, G.e); G.kassa -= k; G.trupp.push({ id: p.id, k }); if (!G.agda.includes(p.id)) G.agda.push(p.id); G.kop.push(k); const i = platser().findIndex((g, n) => g === p.g && !G.xi[n]); if (i >= 0) G.xi[i] = p.id; spara(); stang(); rita(); notis(`${namn(p)} är köpt${i >= 0 ? '' : ' och sitter på bänken'}.`); }
/** Ångrar man ett köp före nästa etapp får man tillbaka hela priset. */
const nyss = t => t && t.e === undefined ? !G.hist.length || !G.hist.at(-1).alla.includes(t.id) : false;
const farFor = p => nyss(agd(p.id)) ? agd(p.id).k : saljpris(p, G.e);
function salj(p) {
  const t = agd(p.id), s = farFor(p); if (nyss(t)) { G.kop.splice(G.kop.lastIndexOf(t.k), 1); if (!G.hist.some(h => h.alla.includes(p.id))) G.agda = G.agda.filter(x => x !== p.id); } else G.sald.push([p.id, t.k, s, G.e]);
  G.kassa += s; G.trupp = G.trupp.filter(x => x !== t); const i = G.xi.indexOf(p.id); if (i >= 0) { const b = bankId().map(P).filter(x => x.g === p.g && tillganglig(x, G.e))[0]; G.xi[i] = b ? b.id : null; } spara(); stang(); rita(); notis(`${namn(p)} är såld för ${M(s)}.`);
}
function assistent() {
  const behov = platser(), kvar = REGLER.trupp - G.trupp.length, r = slump(G.fro + G.e + G.trupp.length);
  // Fyller tomma platser med rimliga spelare för pengarna, men letar inte efter de bästa fynden.
  let tomma = behov.map((g, i) => [g, i]).filter(([, i]) => !G.xi[i]); if (tomma.length > kvar) return notis('Truppen är full. Sälj någon på bänken först.');
  let kopta = 0; if (!G.trupp.length) { const k = S.spelare.filter(p => tillganglig(p, G.e)).map(p => ({ p, pris: pris(p, G.e), v: vantat(S, p, G.e) * (.55 + r() * .9) })), b = basta(k, G.kassa, [G.form]); if (b) { G.xi = [...b.xi]; for (const id of [...b.xi, ...b.bank]) { const c = pris(P(id), G.e); G.kassa -= c; G.trupp.push({ id, k: c }); if (!G.agda.includes(id)) G.agda.push(id); G.kop.push(c); kopta++; } tomma = []; } }
  while (tomma.length) {
    const tak = G.kassa * (tomma.length === 1 ? 1 : 1.5 / tomma.length); const [g, i] = tomma.shift(); const k = S.spelare.filter(p => p.g === g && tillganglig(p, G.e) && !agd(p.id) && pris(p, G.e) <= Math.max(tak, 1) && pris(p, G.e) <= G.kassa - tomma.length).map(p => [vantat(S, p, G.e) * (.7 + r() * .6), p]).sort((a, b) => b[0] - a[0])[0];
    if (!k) continue; const p = k[1], c = pris(p, G.e); G.kassa -= c; G.trupp.push({ id: p.id, k: c }); if (!G.agda.includes(p.id)) G.agda.push(p.id); G.kop.push(c); G.xi[i] = p.id; kopta++;
  }
  spara(); rita(); notis(kopta ? `Assistenten köpte ${kopta} spelare.` : 'Pengarna räcker inte till fler spelare.');
}
function pjas(id, g, i, km) {
  if (!id) return el('button', { class: 'sp tom', type: 'button', onclick: () => tomPlats(g, i) }, el('span', { class: 'troja', 'aria-hidden': 'true' }, '+'), el('span', { class: 'namn' }, GNAMN[g]), el('span', { class: 'und' }, 'Välj'));
  const p = P(id), borta = !klarS() && !tillganglig(p, G.e), h = G.e ? tal(hittills(S, p, G.e).p) + ' p' : M(pris(p, G.e));
  return el('button', { class: `sp ${p.g === 'MV' ? 'mv' : ''} ${km.includes(id) ? 'kemi' : ''} ${borta ? 'borta' : ''}`, type: 'button', onclick: () => visaSpelare(p) }, el('span', { class: 'troja', 'aria-hidden': 'true' }, p.pos), el('span', { class: 'namn' }, kort(p)), el('span', { class: 'und' }, borta ? 'Har flyttat' : h));
}
function ritaLag() {
  const pl = platser(), km = kemi(S, G.xi, Math.min(G.e, S.E - 1)), [b, m, a] = REGLER.formationer[G.form], rader = [[0, 1], [1, b], [1 + b, m], [1 + b + m, a]].reverse(), full = G.xi.every(Boolean), bk = bankId(), y = $('#lagyta');
  const mot = klarS() ? null : matcher(G.e)[0][1], slutR = klarS() ? S.n : S.slut(G.e);
  y.replaceChildren(
    el('div', { class: 'formrad' }, el('select', { 'aria-label': 'Formation', disabled: klarS(), onchange: e => { bytForm(e.target.value); spara(); rita(); } }, formid.map(f => el('option', { value: f, selected: f === G.form }, f))), el('p', {}, `Kemi: ${km.length} poäng extra per etapp. `, el('button', { class: 'lank', type: 'button', style: 'padding:4px 0', onclick: reglerna }, 'Så räknas poängen'))),
    el('div', { class: 'plan' }, rader.map(([f, n]) => el('div', { class: 'linje' }, G.xi.slice(f, f + n).map((id, i) => pjas(id, pl[f], f + i, km))))),
    el('div', { class: 'bank', 'aria-label': 'Bänken' }, bk.map(id => pjas(id, P(id).g, -1, [])), Array.from({ length: Math.max(0, 4 - bk.length) }, () => el('button', { class: 'sp tom', type: 'button', disabled: klarS(), onclick: () => { filt.g = ''; tillMarknad(); } }, el('span', { class: 'troja', 'aria-hidden': 'true' }, '+'), el('span', { class: 'namn' }, 'Reserv'), el('span', { class: 'und' }, 'Välj')))),
    klarS() ? '' : el('div', { class: 'spela' },
      el('div', { class: 'motl' }, el('span', {}, 'Mot ', el('b', {}, lagnamn(mot))), el('button', { class: 'lank', type: 'button', style: 'padding:4px 0', onclick: () => visaLag(mot) }, 'Se deras lag')),
      full ? '' : el('p', {}, `${G.xi.filter(x => !x).length} platser är tomma. Tryck på en tom tröja för att välja spelare.`),
      full && !bk.length ? el('p', {}, 'Ingen sitter på bänken. En reserv hoppar in om någon missar en omgång.') : '',
      full && G.xi.some(id => !tillganglig(P(id), G.e)) ? el('p', { class: 'ner' }, 'En startspelare har lämnat ligan och ger inga fler poäng.') : '',
      S.slut(G.e) > S.klara ? el('p', { class: 'vantar' }, el('b', {}, `Etapp ${G.e + 1} är inte klar än.`), ' Fler omgångar fylls på efter hand, så öppna spelet igen lite senare. Så länge kan du förbereda laget eller spela en annan liga.') : full ? el('button', { class: 'k stor rod', type: 'button', onclick: spelaNu }, `Spela etapp ${G.e + 1}: omgång ${S.start[G.e] + 1}–${slutR}`) : el('button', { class: 'k stor svag', type: 'button', onclick: assistent }, 'Låt assistenten fylla laget')));
}
function tomPlats(g, i) { const b = bankId().map(P).filter(p => p.g === g); if (klarS()) return; if (!b.length) { filt.g = g; return tillMarknad(); } ruta(GNAMN[g], 'Välj från bänken eller köp någon ny.', el('div', { class: 'knappar' }, b.map(p => el('button', { class: 'k svag', type: 'button', onclick: () => { G.xi[i] = p.id; spara(); stang(); rita(); } }, kort(p))), el('button', { class: 'k', type: 'button', onclick: () => { stang(); filt.g = g; tillMarknad(); } }, 'Till marknaden'))); }
function tillMarknad() { flik = 'marknad'; visaAntal = 40; rita(); $('#sidoyta').scrollTop = 0; }

// ---------- Marknaden ----------
const per90 = (v, min) => min >= 90 ? v / (min / 90) : null, h = p => hittills(S, p, G.e), sn = p => senaste(S, p, G.e, 1);
const KOL = {
  pris: ['M€', p => pris(p, G.e), v => Mk(v), 'Pris i miljoner'], alder: ['Ålder', p => p.alder, v => v, 'Ålder vid säsongsstart'],
  bet: ['Betyg', p => dj(p).bet, v => tal(v, 2), 'Snittbetyg'], nyck: ['Nyckelp.', p => per90(dj(p).nyck, dj(p).min), v => tal(v, 1), 'Nyckelpassningar per 90 minuter'], skott: ['Skott', p => per90(dj(p).skott, dj(p).min), v => tal(v, 1), 'Skott per 90 minuter'], bryt: ['Bryt', p => per90(dj(p).bryt, dj(p).min), v => tal(v, 1), 'Tacklingar och brytningar per 90 minuter'], duell: ['Duell', p => dj(p).duell >= 5 ? dj(p).duellV / dj(p).duell * 100 : null, v => tal(v) + ' %', 'Vunna dueller i procent'], drib: ['Dribbl', p => per90(dj(p).drib, dj(p).min), v => tal(v, 1), 'Lyckade dribblingar per 90 minuter'], radd: ['Rädd', p => p.g === 'MV' ? per90(dj(p).radd, dj(p).min) : null, v => tal(v, 1), 'Räddningar per 90 minuter'],
  fmatch: ['Match', p => p.forr.match, v => v, 'Matcher förra säsongen'], fmin: ['Min', p => p.forr.min, v => tal(v), 'Minuter förra säsongen'], fmal: ['Mål', p => p.forr.mal, v => v, 'Mål förra säsongen'], fass: ['Assist', p => p.forr.ass, v => v, 'Assist förra säsongen'],
  fm90: ['Mål/90', p => per90(p.forr.mal, p.forr.min), v => tal(v, 2), 'Mål per 90 minuter förra säsongen'], fa90: ['Ass/90', p => per90(p.forr.ass, p.forr.min), v => tal(v, 2), 'Assist per 90 minuter förra säsongen'],
  p: ['Poäng', p => h(p).p, v => tal(v), 'Poäng hittills'], sen: ['Senast', p => sn(p).p, v => tal(v), 'Poäng i senaste etappen'], min: ['Min', p => h(p).min, v => tal(v), 'Minuter hittills'], mal: ['Mål', p => h(p).mal, v => v, 'Mål hittills'], ass: ['Assist', p => h(p).ass, v => v, 'Assist hittills'], noll: ['Nollor', p => p.g === 'A' ? null : h(p).noll, v => v, 'Hållna nollor med minst 60 minuters spel'], kort: ['Kort', p => h(p).gult + h(p).rott, v => v, 'Gula och röda kort'],
  p90: ['P/90', p => per90(h(p).p, h(p).min), v => tal(v, 1), 'Poäng per 90 minuter'], m90: ['Mål/90', p => per90(h(p).mal, h(p).min), v => tal(v, 2), 'Mål per 90 minuter'], a90: ['Ass/90', p => per90(h(p).ass, h(p).min), v => tal(v, 2), 'Assist per 90 minuter'],
  pm: ['P/M€', p => h(p).p / Math.max(5, pris(p, G.e)) * 10, v => tal(v, 1), 'Poäng per miljon'], andr: ['Värde', p => pris(p, G.e) - pris(p, 0), v => (v > 0 ? '+' : '') + Mk(v), 'Värdets ändring sedan start, miljoner'],
};
/** Djup statistik: säsongen hittills, eller försäsongen innan första etappen. */
const dj = p => G.e ? h(p) : p.forr;
const VYER = { skapa: ['Offensiv', ['bet', 'nyck', 'skott', 'pris']], forsv: ['Defensiv', ['bet', 'bryt', 'duell', 'pris']], mal: ['Mer', ['drib', 'radd', 'alder', 'pris']], form: ['Form', ['p', 'sen', 'min', 'pris']], sasong: ['Säsongen', ['mal', 'ass', 'noll', 'pris']], per90: ['Per 90', ['p90', 'm90', 'a90', 'pris']], varde: ['Fynd', ['pm', 'andr', 'alder', 'pris']], forra: ['Förra året', ['fmin', 'fmal', 'fass', 'pris']], fper: ['Förra/90', ['fm90', 'fa90', 'alder', 'pris']] };
const bredd = matchMedia('(min-width:980px)');
function ritaMarknad() {
  const y = $('#sidoyta'), start = !G.e; if (!vy || !S.djup && ['skapa', 'forsv', 'mal'].includes(vy) || start && !['forra', 'fper', 'skapa', 'forsv', 'mal'].includes(vy)) vy = start ? 'forra' : 'form'; if (!sort) sort = start ? ['pris', -1] : ['p', -1];
  const djupa = ['skapa', 'forsv', 'mal'], vyer = Object.entries(VYER).filter(([k]) => djupa.includes(k) ? S.djup : !start || k === 'forra' || k === 'fper').sort((a, b) => djupa.includes(a[0]) - djupa.includes(b[0])).map(([k, [n, l]]) => [k, [S.djup ? n.replace('Förra året', 'Omg 1–3').replace('Förra/90', '1–3 per 90') : n, l]]), kols = bredd.matches ? S.djup ? (start ? ['alder', 'fmin', 'fmal', 'fass', 'bet', 'nyck', 'skott', 'bryt', 'duell', 'drib', 'radd', 'pris'] : ['alder', 'p', 'sen', 'min', 'mal', 'ass', 'noll', 'bet', 'nyck', 'skott', 'bryt', 'duell', 'radd', 'pm', 'pris']) : (start ? ['alder', 'fmatch', 'fmin', 'fmal', 'fass', 'fm90', 'fa90', 'pris'] : ['alder', 'p', 'sen', 'p90', 'min', 'mal', 'ass', 'noll', 'kort', 'm90', 'a90', 'pm', 'andr', 'pris']) : VYER[vy][1];
  if (!KOL[sort[0]] && sort[0] !== 'namn') sort = ['pris', -1];
  const om = () => { visaAntal = 40; ritaMarknad(); }, val = (n, alt, etikett) => el('select', { 'aria-label': etikett, onchange: e => { filt[n] = e.target.value; om(); } }, alt.map(([v, t]) => el('option', { value: v, selected: String(filt[n] || '') === String(v) }, t)));
  const tak = [5, 10, 20, 30, 50, 80], lander = filt.land ? 1 : 0;
  y.replaceChildren(
    jmf ? el('div', { class: 'jmfrad' }, el('span', {}, `Jämför ${namn(P(jmf))} med: tryck på en spelare.`), el('button', { class: 'lank', type: 'button', onclick: () => { jmf = null; ritaMarknad(); } }, 'Avbryt')) : '',
    el('div', { class: 'filt' }, el('input', { type: 'search', class: 'bred', placeholder: dolt() ? 'Sök nummer eller land' : 'Sök spelare, klubb eller land', 'aria-label': 'Sök', value: filt.sok || '', oninput: e => { filt.sok = e.target.value; visaAntal = 40; ritaRader(kols); } }),
      val('g', [['', 'Alla positioner'], ...GORDNING.map(g => [g, GFLER[g]])], 'Position'), val('alder', [['', 'Alla åldrar'], ['19', 'Högst 19 år'], ['21', 'Högst 21 år'], ['23', 'Högst 23 år'], ['30+', 'Minst 30 år']], 'Ålder'),
      val('tak', [['', 'Alla priser'], ['kassa', 'Har råd med'], ...tak.map(t => [t, `Högst ${t} ${V()}`])], 'Högsta pris'), start ? val('minst', S.djup ? [['', 'Alla speltider'], ['90', 'Minst 90 min i omg 1–3'], ['225', 'Minst 225 min i omg 1–3']] : [['', 'Alla speltider'], ['900', 'Minst 900 min förra året'], ['1800', 'Minst 1 800 min förra året']], 'Speltid') : val('minst', [['', 'Alla speltider'], ['30', 'Spelat minst 30 %'], ['60', 'Spelat minst 60 %'], ['85', 'Spelat minst 85 %']], 'Speltid')),
    el('div', { class: 'vyval smal' }, vyer.map(([k, [n]]) => el('button', { type: 'button', 'aria-pressed': String(k === vy), onclick: () => { vy = k; if (!VYER[k][1].includes(sort[0])) sort = [VYER[k][1][k === 'forra' ? 1 : 0], -1]; ritaMarknad(); } }, n))),
    el('table', { class: 'mark' }, el('thead', {}, el('tr', {}, el('th', { 'aria-sort': sort[0] === 'namn' ? 'ascending' : null }, el('button', { type: 'button', onclick: () => { sort = ['namn', 1]; ritaMarknad(); } }, 'Spelare')), kols.map(k => el('th', { 'aria-sort': sort[0] === k ? sort[1] < 0 ? 'descending' : 'ascending' : null, title: FT(KOL[k][3]) }, el('button', { type: 'button', 'aria-label': `Sortera på ${FT(KOL[k][3]).toLowerCase()}`, onclick: () => { sort = [k, sort[0] === k ? -sort[1] : -1]; ritaMarknad(); } }, KOL[k][0].replace('M€', V())))))), el('tbody', { id: 'mrader' })),
    el('div', { id: 'mfot' }));
  ritaRader(kols);
}
function ritaRader(kols) {
  const q = (filt.sok || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), rensa = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), omg = S.start[Math.min(G.e, 8)] - S.start[0];
  let l = S.spelare.filter(p => (tillganglig(p, G.e) || agd(p.id)) && (!filt.g || p.g === filt.g) && (!filt.alder || p.alder != null && (filt.alder === '30+' ? p.alder >= 30 : p.alder <= +filt.alder)) && (!filt.tak || pris(p, G.e) <= (filt.tak === 'kassa' ? G.kassa : +filt.tak * 10)) && (!filt.minst || (G.e ? h(p).min >= omg * 90 * +filt.minst / 100 : p.forr.min >= +filt.minst)) && (!q || rensa(`${namn(p)} ${klubb(p)} ${p.land} ${dolt() ? '' : p.pos}`).includes(q)));
  const f = sort[0] === 'namn' ? p => namn(p) : KOL[sort[0]][1]; l = l.map(p => [f(p), p]).sort((a, b) => sort[0] === 'namn' ? a[0].localeCompare(b[0], 'sv') : (a[0] == null) - (b[0] == null) || (a[0] - b[0]) * sort[1] || pris(b[1], G.e) - pris(a[1], G.e)).map(x => x[1]);
  $('#mrader').replaceChildren(...l.slice(0, visaAntal).map(p => el('tr', { class: `rad ${agd(p.id) ? 'min' : ''}`, onclick: () => valjRad(p) }, el('td', {}, el('button', { class: 'nk', type: 'button' }, namn(p), el('small', {}, `${p.pos}, ${dolt() ? p.land : klubb(p)}${agd(p.id) ? ', i ditt lag' : p.fran === G.e && G.e ? ', ny i ligan' : ''}`))), kols.map(k => { const v = KOL[k][1](p); return el('td', { class: k === 'andr' && v ? v > 0 ? 'upp' : 'ner' : null }, v == null ? '–' : KOL[k][2](v)); }))));
  $('#mfot').replaceChildren(!l.length ? el('p', { class: 'tomt' }, 'Ingen spelare passar. Ändra filtren eller sökningen.') : l.length > visaAntal ? el('button', { class: 'k svag', type: 'button', style: 'width:100%;margin-top:12px', onclick: () => { visaAntal += 60; ritaRader(kols); } }, `Visa fler (${l.length - visaAntal} till)`) : '');
}
function valjRad(p) { if (jmf && jmf !== p.id) { const a = P(jmf); jmf = null; ritaMarknad(); return jamfor(a, p); } visaSpelare(p); }

// ---------- Rutor ----------
const dlg = $('#ruta');
function ruta(titel, under, ...inneh) { dlg.replaceChildren(el('header', {}, el('div', {}, el('h2', { id: 'rutatitel' }, titel), under && el('p', {}, under)), el('button', { class: 'stang', type: 'button', 'aria-label': 'Stäng', onclick: stang }, '✕')), ...inneh.flat(9).filter(Boolean)); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
function stang() { if (dlg.open) dlg.close(); }
dlg.addEventListener('click', e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) stang(); } });
function bekrafta(t, u, ja, f) { ruta(t, u, el('div', { class: 'knappar' }, el('button', { class: 'k rod', type: 'button', onclick: () => { stang(); f(); } }, ja), el('button', { class: 'k svag', type: 'button', onclick: stang }, 'Avbryt'))); }
function staplar(varden, texter, etikett, nu) { const mx = Math.max(1, ...varden); return [el('div', { class: 'stap', role: 'img', 'aria-label': `${etikett}: ${texter.map((t, i) => `${t} ${varden[i]}`).join(', ')}` }, varden.map((v, i) => el('div', { class: i === nu ? 'nu' : '' }, tal(v, etikett.startsWith('Pris') && v % 1 ? 1 : 0), el('i', { style: `height:${Math.max(0, v) / mx * 74}%` })))), el('div', { class: 'stapt', 'aria-hidden': 'true' }, texter.map(t => el('span', {}, t)))]; }
function visaSpelare(p) {
  const e = Math.min(G.e, S.E), u = h(p), ag = agd(p.id), f = varfor(p), ix = G.xi.indexOf(p.id), et = Array.from({ length: e }, (_, i) => { let s = 0; for (let r = S.start[i]; r < S.slut(i); r++) s += p.omg[r]?.p || 0; return s; });
  const byt = ag && !klarS() ? (ix >= 0 ? bankId().map(P).filter(x => x.g === p.g).map(b => [b, ix]) : G.xi.map((id, i) => [id && P(id), i]).filter(([x, i]) => platser()[i] === p.g).map(([x, i]) => [x, i])) : [];
  const rad = (t, a, b) => el('tr', {}, el('td', {}, t), el('td', {}, a), e ? el('td', {}, b) : null), n = v => v == null ? '–' : tal(v, 2);
  ruta(namn(p), `${PNAMN[p.pos][0].toUpperCase() + PNAMN[p.pos].slice(1)}, ${p.alder == null ? '' : p.alder + ' år, '}${p.land}. ${dolt() ? '' : klubb(p) + '.'}`,
    el('div', { class: 'siffror' }, el('div', {}, el('b', {}, Mk(pris(p, G.e))), 'pris, ' + V()), el('div', {}, el('b', {}, e ? tal(u.p) : '–'), 'poäng hittills'), el('div', {}, el('b', {}, e && u.min >= 90 ? tal(per90(u.p, u.min), 1) : '–'), 'poäng per 90'),),
    ag && el('p', { style: 'margin-top:12px' }, `Du betalade ${M(ag.k)}.`),
    el('div', { class: 'sek' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, el('span', {}, 'Statistik')), el('th', {}, el('span', {}, S.djup ? 'Omg\u00a01\u2060–\u20603' : 'Förra säsongen')), e ? el('th', {}, el('span', {}, 'Den här')) : null)), el('tbody', {}, rad('Matcher', p.forr.match || '–', u.match), rad('Minuter', p.forr.min ? tal(p.forr.min) : '–', tal(u.min)), rad('Mål', p.forr.mal, u.mal), rad('Assist', p.forr.ass, u.ass), rad('Mål per 90', n(per90(p.forr.mal, p.forr.min)), n(per90(u.mal, u.min))), rad('Assist per 90', n(per90(p.forr.ass, p.forr.min)), n(per90(u.ass, u.min))), p.g !== 'A' && e ? rad('Hållna nollor', '–', u.noll) : null, e ? rad('Gula och röda kort', '–', `${u.gult}\u00a0och\u00a0${u.rott}`) : null, S.djup ? ['bet', 'nyck', 'skott', 'bryt', 'duell', 'drib', 'radd'].map(k => { const v = x => { const y = KOL[k][1]({ g: p.g, hit: Array(10).fill(x), forr: x }); return y == null ? '–' : KOL[k][2](y); }; return rad(KOL[k][3].replace(' minuter', ''), v(p.forr), v(u)); }) : null, S.djup && e ? rad('Extra poäng', p.forr.extra, u.extra) : null)), !p.forr.match && !S.djup && el('p', { style: 'margin-top:8px' }, 'Spelade inte i någon av de högstaligor som finns med förra säsongen.')),
    e ? el('div', { class: 'sek' }, el('h3', {}, 'Poäng per etapp'), staplar(et, et.map((_, i) => 'E' + (i + 1)), 'Poäng', e - 1)) : null,
    e ? el('div', { class: 'sek' }, el('h3', {}, 'Pris, ' + V()), staplar(p.pris.slice(0, Math.min(e + 1, 9)).map(x => x / 10), p.pris.slice(0, Math.min(e + 1, 9)).map((_, i) => 'E' + (i + 1)), 'Pris', Math.min(e, 8))) : null,
    byt.length ? el('div', { class: 'sek' }, el('h3', {}, ix >= 0 ? 'Byt mot reserv' : 'Sätt in i startelvan'), el('div', { class: 'knappar', style: 'margin-top:4px' }, byt.map(([x, i]) => el('button', { class: 'k svag', type: 'button', onclick: () => { G.xi[i] = ix >= 0 ? x.id : p.id; spara(); stang(); rita(); } }, ix >= 0 ? kort(x) : x ? `För ${kort(x)}` : 'Tom plats')))) : null,
    klarS() ? null : el('div', { class: 'knappar' }, ag ? el('button', { class: 'k rod', type: 'button', onclick: () => salj(p) }, nyss(ag) ? `Ångra köpet, ${M(ag.k)}` : `Sälj för ${M(farFor(p))}`) : el('button', { class: 'k rod', type: 'button', disabled: !!f, onclick: () => kop(p) }, `Köp för ${M(pris(p, G.e))}`), el('button', { class: 'k svag', type: 'button', onclick: () => { jmf = p.id; stang(); filt.g = p.g; tillMarknad(); } }, 'Jämför')),
    !ag && f ? el('p', { class: 'fel' }, f) : null);
}
function jamfor(a, b) {
  const start = !G.e, ks = start ? ['pris', 'alder', 'fmatch', 'fmin', 'fmal', 'fass', 'fm90', 'fa90'] : ['pris', 'alder', 'p', 'sen', 'p90', 'min', 'mal', 'ass', 'm90', 'a90', 'noll', 'pm', 'andr', 'fmin', 'fmal', 'fass'].filter(k => k), lagre = ['pris']; if (S.djup) ks.push('bet', 'nyck', 'skott', 'bryt', 'duell', 'drib', 'radd');
  ruta('Jämförelse', 'Det bästa värdet är markerat.', el('table', {}, el('thead', {}, el('tr', {}, el('th', {}), [a, b].map(p => el('th', {}, el('span', {}, kort(p)))))), el('tbody', {}, ks.map(k => { const [x, y] = [a, b].map(KOL[k][1]), bast = k === 'alder' || x == null || y == null || x === y ? -1 : (x > y) !== lagre.includes(k) ? 0 : 1; return el('tr', {}, el('td', {}, FT(KOL[k][3])), [x, y].map((v, i) => el('td', { class: bast === i ? 'bast' : null }, v == null ? '–' : KOL[k][2](v)))); }))), el('div', { class: 'knappar' }, [a, b].map(p => el('button', { class: 'k svag', type: 'button', onclick: () => visaSpelare(p) }, `Visa ${kort(p)}`))));
}
function visaLag(i) { if (!i) return; const l = G.lag[i - 1], e = Math.min(G.e, 8); ruta(lagnamn(i), LAG[i - 1].stil, el('p', {}, `Formation ${l.form}.`), el('ul', { class: 'lista2' }, l.xi.map(P).sort((a, b) => GORDNING.indexOf(a.g) - GORDNING.indexOf(b.g)).map(p => el('li', {}, el('span', {}, namn(p), el('span', { class: 'hur' }, `${p.pos}${p.alder == null ? '' : `, ${p.alder} år`}${dolt() ? '' : ', ' + klubb(p)}`)), el('span', {}, G.e ? `${h(p).p} p` : M(pris(p, e))))))); }
function reglerna() {
  const R = REGLER.poang, r = (t, ...v) => el('tr', {}, el('td', {}, t), v.map(x => el('td', {}, String(x).replace('-', '−'))));
  ruta('Så räknas poängen', 'Bara det som hände i de riktiga matcherna räknas.', el('table', {}, el('thead', {}, el('tr', {}, ['Händelse', 'MV, back', 'Mittfält', 'Anfall'].map(t => el('th', {}, el('span', {}, t))))), el('tbody', {}, r('Spelat minst 60 minuter', 2, 2, 2), r('Spelat 1–59 minuter', 1, 1, 1), r('Mål', R.mal.B, R.mal.M, R.mal.A), r('Assist', 3, 3, 3), r('Lagets nolla, minst 60 min', R.nolla.B, R.nolla.M, 0), r('Gult kort', R.gult, R.gult, R.gult), r('Rött kort', R.rott, R.rott, R.rott), S.djup ? [r('Varannan nyckelpassning', 1, 1, 1), r('Var tredje tackling eller brytning', 1, 1, 1), r('Var tredje räddning', 1, 1, 1), r('Betyg 8,0 eller mer', 2, 2, 2)] : null)),
    el('div', { class: 'sek' }, el('h3', {}, 'Kemi'), el('p', { style: 'color:inherit' }, 'Varje startspelare som har minst två lagkamrater från samma klubb eller land ger 1 poäng extra per etapp. De har en gul linje under sig.')),
    el('div', { class: 'sek' }, el('h3', {}, 'Bänken'), el('p', { style: 'color:inherit' }, 'Spelar en startspelare inte alls i en omgång får en reserv med samma sorts position hans plats i den omgången.')),
    el('div', { class: 'sek' }, el('h3', {}, 'Köp och sälj'), el('p', { style: 'color:inherit' }, (S.djup ? 'Priset räknas ut från speltid, betyg, mål, assist och ålder fram till etappen. ' : 'Priset är spelarens marknadsvärde just då. ') + 'När du säljer får du 95 procent av priset. Ett köp kan ångras gratis fram till nästa etapp.')),
    el('div', { class: 'sek' }, el('h3', {}, 'Matcher'), el('p', { style: 'color:inherit' }, `Flest poäng vinner etappen. Skiljer det högst ${REGLER.oavgjort} poäng blir det oavgjort. Vinst ger 3 poäng i tabellen och oavgjort 1.`)));
}

// ---------- Spela en etapp ----------
function spelaNu() {
  if (spelarNu || !G.xi.every(Boolean) || S.slut(G.e) > S.klara) return; const e = G.e; $('#notis').hidden = true;
  if (e) G.lag = G.lag.map((l, i) => datorbyten(S, l, i, e, G.niva, G.fro));
  const mitt = { xi: [...G.xi], bank: bankId() }, jag = spelaEtapp(S, mitt, e), andra = G.lag.map(l => spelaEtapp(S, l, e)), mot = matcher(e)[0][1], han = andra[mot - 1];
  G.hist.push({ xi: mitt.xi, bank: mitt.bank, alla: G.trupp.map(t => t.id), form: G.form, mot: G.lag.map(l => l.xi) }); G.hist.forEach((x, i) => { if (i < G.hist.length - 1) delete x.mot; }); G.res.push([jag.p, ...andra.map(a => a.p)]); G.e++; if (!e) vy = sort = null; if (klarS()) avgor(); spara();
  spelarNu = true; flik = 'rapport'; rita(); const y = $('#sidoyta'); y.scrollTop = 0; let i = 0, a = 0, b = 0, t;
  const sA = el('strong', { 'aria-live': 'off' }, '0–0'), fl = el('ol', { class: 'flode' }), hopp = el('button', { class: 'k svag', type: 'button', style: 'width:100%;margin-top:10px', onclick: () => { clearTimeout(t); slut(); } }, 'Hoppa till resultatet');
  y.replaceChildren(el('div', { class: 'resultat' }, el('b', {}, lagnamn(0)), sA, el('b', {}, lagnamn(mot))), hopp, fl);
  const slut = () => { spelarNu = false; rita(); y.scrollTop = 0; };
  const steg = () => { if (i >= jag.omg.length) { t = setTimeout(slut, 900); return; } const o = jag.omg[i], x = han.omg[i++]; a += o.p; b += x.p; sA.textContent = `${a}–${b}`; fl.prepend(el('li', {}, el('div', { class: 'rub' }, `Omgång ${o.r + 1}`, el('span', {}, `${o.p}–${x.p}`)), el('p', {}, handelser(o)))); t = setTimeout(steg, 1250); };
  if (stil.matches) slut(); else steg();
}
function handelser(o) { const l = o.hand.map(({ id, inh, o: d }) => { const b = [d.mal && (d.mal > 1 ? `${d.mal} mål` : 'mål'), d.ass && (d.ass > 1 ? `${d.ass} assist` : 'assist'), d.noll && P(id).g !== 'M' && 'höll nollan', d.rott && 'rött kort'].filter(Boolean); return `${kort(P(id))}: ${[inh && 'hoppade in', ...b].filter(Boolean).join(', ')}`; }); return l.length ? l.join('. ') + '.' : 'Inga mål, assist eller nollor.'; }
function avgor() {
  const x = slutdata(); D.rekord[G.sid] = Math.max(D.rekord[G.sid] || 0, x.tot); const k = `${G.sid}:${G.niva}`; D.bast[k] = Math.min(D.bast[k] || 99, x.plats);
  G.nya = UTM.filter(([id, , , f]) => !D.utm.includes(id) && f(x)).map(u => u[0]); D.utm.push(...G.nya); G.klar = true;
}
function slutdata() { const t = tabell(G.res), plats = t.findIndex(r => r.i === 0) + 1, rad = t[plats - 1], fa = facit(S, G.halv ? S.budget / 2 : S.budget); return { G, g: G, S, plats, rad, tot: rad.tot, fa, andel: rad.tot / fa.v, agda: G.agda.map(P), kop: G.kop }; }

// ---------- Rapporten ----------
function hurRad(x) { const b = []; if (x.min) b.push(`${tal(x.min)} min`); if (x.mal) b.push(`${x.mal} mål`); if (x.ass) b.push(`${x.ass} assist`); if (x.noll) b.push(x.noll === 1 ? '1 nolla' : `${x.noll} nollor`); if (x.gult) b.push(x.gult === 1 ? '1 gult' : `${x.gult} gula`); if (x.rott) b.push('rött kort'); if (x.extra) b.push(`${x.extra} extrapoäng`); return b.join(', ') || 'Spelade inte'; }
function ritaRapport() {
  const y = $('#sidoyta'); if (spelarNu) return; if (!G.res.length) return y.replaceChildren(el('p', { class: 'tomt' }, 'Här kommer matchrapporten när du har spelat första etappen.'));
  const e = G.res.length - 1, hi = G.hist[e], r = G.res[e], mot = matcher(e)[0][1], j = spelaEtapp(S, hi, e), d = r[0] - r[mot], ut = Math.abs(d) <= REGLER.oavgjort ? ['', 'Oavgjort'] : d > 0 ? ['vinst', 'Vinst'] : ['forlust', 'Förlust'];
  const rader = j.rader.sort((a, b) => b.start - a.start || b.p - a.p), hl = hi.mot ? spelaEtapp(S, { xi: hi.mot[mot - 1], bank: [] }, e).rader.sort((a, b) => b.p - a.p).slice(0, 3) : [];
  const andr = klarS() ? [] : G.trupp.map(t => P(t.id)).map(p => [p, pris(p, G.e) - pris(p, G.e - 1)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  y.replaceChildren(klarS() ? slutvy() : '',
    el('section', { class: klarS() ? 'sek' : '' }, klarS() && el('h2', {}, 'Sista etappen'), el('div', { class: 'resultat' }, el('b', {}, lagnamn(0)), el('strong', {}, `${r[0]}–${r[mot]}`), el('b', {}, lagnamn(mot))), el('p', { class: 'utfall ' + ut[0] }, `${ut[1]} i etapp ${e + 1}`)),
    klarS() ? '' : el('div', { style: 'margin-top:12px' }, el('button', { class: 'k stor', type: 'button', onclick: () => { flik = 'marknad'; if (bredd.matches) flik = 'marknad'; tillMarknad(); } }, `Köp och sälj inför etapp ${G.e + 1}`)),
    el('section', { class: 'sek' }, el('h2', {}, 'Dina spelare'), el('table', {}, el('tbody', {}, rader.map(x => { const p = P(x.id); return el('tr', { class: 'rad', onclick: () => visaSpelare(p) }, el('td', {}, el('button', { class: 'nk', type: 'button' }, namn(p), el('small', {}, `${x.start ? '' : 'Bänk. '}${hurRad(x)}`))), el('td', {}, el('b', {}, tal(x.p)))); }), el('tr', {}, el('td', {}, 'Kemi'), el('td', {}, el('b', {}, j.kemi)))))),
    hl.length ? el('section', { class: 'sek' }, el('h2', {}, `Bäst hos ${lagnamn(mot)}`), el('ul', { class: 'lista2' }, hl.map(x => el('li', {}, el('span', {}, namn(P(x.id)), el('span', { class: 'hur' }, hurRad(x))), el('span', {}, `${x.p} p`))))) : '',
    andr.length ? el('section', { class: 'sek' }, el('h2', {}, 'Nya värden i ditt lag'), el('ul', { class: 'lista2' }, andr.map(([p, v]) => el('li', {}, el('span', {}, namn(p)), el('span', { class: v > 0 ? 'upp' : 'ner' }, `${v > 0 ? '+' : ''}${M(v)}`))))) : '',
    el('section', { class: 'sek' }, el('h2', {}, 'Omgång för omgång'), el('ol', { class: 'flode' }, j.omg.map(o => el('li', {}, el('div', { class: 'rub' }, `Omgång ${o.r + 1}`, el('span', {}, `${o.p} p`)), el('p', {}, handelser(o)))))),
    el('section', { class: 'sek' }, el('h2', {}, 'Övriga resultat'), el('ul', { class: 'lista2' }, matcher(e).slice(1).map(([a, b]) => el('li', {}, el('span', {}, `${lagnamn(a)} – ${lagnamn(b)}`), el('span', {}, `${r[a]}–${r[b]}`))))));
}
function slutvy() {
  const x = slutdata(), sp = D.rekord[G.sid] === x.tot, miss = S.spelare.filter(p => tillganglig(p, 0) && !G.agda.includes(p.id) && hittills(S, p, S.E).p >= 70).map(p => [hittills(S, p, S.E).p / Math.max(10, p.pris[0]), p]).sort((a, b) => b[0] - a[0]).slice(0, 5).map(z => z[1]);
  const bast = G.sald.map(([id, k, s]) => [P(id), s - k]).concat(G.trupp.map(t => [P(t.id), pris(P(t.id), 8) - t.k])).sort((a, b) => b[1] - a[1])[0];
  return el('section', {}, el('p', { class: 'utfall ' + (x.plats === 1 ? 'vinst' : '') , style: 'font-size:1.7rem;padding:14px 8px' }, x.plats === 1 ? 'Mästare!' : `Säsongen är slut. Plats ${x.plats} av 10.`),
    el('div', { class: 'siffror' }, el('div', {}, el('b', {}, tal(x.tot)), sp ? 'poäng, ditt rekord' : `poäng, rekord ${tal(D.rekord[G.sid])}`), el('div', {}, el('b', {}, `${x.rad.v}-${x.rad.o}-${x.rad.f}`), 'vinst, oavgjort, förlust'), el('div', {}, el('b', {}, `${tal(x.andel * 100)} %`), 'av facit')),
    (G.nya || []).map(id => { const u = UTM.find(z => z[0] === id); return el('p', { class: 'utfall', style: 'margin-top:8px;background:var(--gul)' }, `Utmaning klarad: ${u[1]}`); }),
    bast && bast[1] > 0 ? el('p', { style: 'margin-top:12px' }, `Bästa affären: ${namn(bast[0])}, ${M(bast[1])} i vinst.`) : null,
    el('div', { style: 'margin-top:12px' }, el('button', { class: 'k stor', type: 'button', onclick: ritaStart }, 'Välj en ny säsong')),
    el('div', { class: 'sek' }, el('h2', {}, 'Facit'), el('p', {}, `Ett av de bästa lagen du kunde ha köpt från start. Utan ett enda byte hade det tagit ${tal(x.fa.v)} poäng.`), el('ul', { class: 'lista2' }, x.fa.xi.map(P).map(p => el('li', {}, el('span', {}, p.namn, G.agda.includes(p.id) ? ' (hade du)' : '', el('span', { class: 'hur' }, `${p.pos}, ${klubb(p, 0)}, ${M(p.pris[0])}`)), el('span', {}, `${hittills(S, p, S.E).p} p`))))),
    el('div', { class: 'sek' }, el('h2', {}, 'Fynden du missade'), el('ul', { class: 'lista2' }, miss.map(p => el('li', {}, el('span', {}, p.namn, el('span', { class: 'hur' }, `${p.pos}, ${klubb(p, 0)}, kostade ${M(p.pris[0])}`)), el('span', {}, `${hittills(S, p, S.E).p} p`))))));
}
function ritaTabell() {
  const t = tabell(G.res); $('#sidoyta').replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, ['Lag', 'S', 'V', 'O', 'F', 'Poäng', 'Lagpoäng'].map(x => el('th', {}, el('span', {}, x))))), el('tbody', {}, t.map((r, n) => el('tr', { class: `${r.i ? 'rad' : 'min'}`, onclick: () => visaLag(r.i) }, el('td', {}, r.i ? el('button', { class: 'nk', type: 'button' }, `${n + 1}. ${lagnamn(r.i)}`) : el('b', {}, `${n + 1}. ${lagnamn(0)}`)), [r.s, r.v, r.o, r.f].map(v => el('td', {}, v)), el('td', {}, el('b', {}, r.p)), el('td', {}, tal(r.tot)))))),
    el('p', { style: 'margin-top:12px;color:var(--dov)' }, 'Vid lika poäng avgör lagpoängen. Tryck på ett lag för att se spelarna.'),
    klarS() ? '' : el('section', { class: 'sek' }, el('h2', {}, 'Ditt spelschema'), el('ul', { class: 'lista2' }, Array.from({ length: S.E }, (_, e) => { const m = matcher(e)[0][1], r = G.res[e]; return el('li', {}, el('span', {}, `Etapp ${e + 1}: ${lagnamn(m)}`), el('span', {}, r ? `${r[0]}–${r[m]}` : `omgång ${S.start[e] + 1}–${S.slut(e)}`)); }))));
}
function rita() {
  const t = tabell(G.res), pl = t.findIndex(r => r.i === 0) + 1; if (bredd.matches && flik === 'lag') flik = G.res.length && klarS() ? 'rapport' : 'marknad';
  $('#topp').replaceChildren(el('button', { class: 'hem', type: 'button', 'aria-label': 'Till startsidan', onclick: () => { if (!spelarNu) ritaStart(); } }, '☰'), el('div', { class: 't' }, el('b', {}, lagnamn(0)), el('span', {}, `${klarS() ? 'Slutspelad' : `Etapp ${G.e + 1} av 9`}, ${S.liga} ${S.ar}`)), G.res.length ? el('div', { class: 'n' }, el('b', {}, pl + ':a'), 'plats') : '', el('div', { class: 'n' }, el('b', {}, Mk(G.kassa)), V() + ' kvar'));
  if (pl < 3 && G.res.length) { /* 1:a och 2:a */ } else if (G.res.length) $('#topp .n b').textContent = pl + ':e';
  $('#lagyta').hidden = !bredd.matches && flik !== 'lag'; $('#sidoyta').hidden = !bredd.matches && flik === 'lag'; ritaLag();
  if (flik === 'marknad') ritaMarknad(); if (flik === 'tabell') ritaTabell(); if (flik === 'rapport') ritaRapport();
  document.querySelectorAll('.flikar button').forEach(b => { b.setAttribute('aria-selected', String(b.dataset.f === flik)); b.disabled = spelarNu; });
}
document.querySelectorAll('.flikar button').forEach(b => { b.onclick = () => { flik = b.dataset.f; rita(); $('#sidoyta').scrollTop = 0; }; });
bredd.addEventListener('change', () => { if (G && !$('#spel').hidden) rita(); });
ritaStart();
