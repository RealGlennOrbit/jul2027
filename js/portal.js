// Barnets portal: huset med spelfönster, kopplingen till servern, speltiden och spelvyn.
let token = '', lage = null, startspel = [], pagar = null;
const testlage = !PORTALEN.api;
const vyer = ['portal', 'koppling', 'verkstad', 'vem', 'figur'];
function visa(id) { for (const v of vyer) $('#' + v).hidden = v !== id; scrollTo(0, 0); }
const agare = n => /[sxz]$/i.test(n) ? n : n + 's';
const tidtext = s => s >= 3600 ? `${Math.floor(s / 3600)} tim ${Math.floor(s % 3600 / 60)} min` : s >= 60 ? `${Math.ceil(s / 60)} min` : `${Math.max(0, Math.ceil(s))} sek`;
const slutskal = t => t.skal === 'paus' ? ['Portalen vilar', 'En förälder har pausat portalen.'] : t.skal === 'klockan' ? ['Spelhuset har stängt', `Du kan spela mellan ${t.fran} och ${t.till}.`] : ['Speltiden är slut för i dag', 'Bra spelat! I morgon kan du spela igen.'];
function notis(t) { const n = $('#notis'); n.textContent = t || ''; n.hidden = !t; }
function ruta(titel, text) { $('#sluttitel').textContent = titel; $('#sluttext').textContent = text; const d = $('#slut'); if (!d.open) d.showModal(); }
$('#slutok').onclick = () => $('#slut').close();
const visaFel = e => ruta('Hoppsan!', e.message);

// ---------- Läget från servern ----------
async function hamtaLage() {
  if (testlage) { lage = { namn: '', tema: 'stuga', tid: { kvar: Infinity }, startspel: null, dolda: [], spel: [], mina: [], verkstad: false }; return; }
  try { lage = await anrop('lage', {}, token); lage.dag = new Date().toDateString(); lager.spara(lagenyckel(), lage); notis(''); }
  catch (e) {
    if (e.typ === 'token') { glomSpelare(); throw e; }
    const s = lage || lager.las(lagenyckel()); if (!s || s.dag !== new Date().toDateString()) throw e;
    lage = s; notis('Ingen kontakt med servern. Startspelen fungerar ändå, och dina framsteg sparas när nätet är tillbaka.');
  }
}
function egnaStartspel() { return startspel.filter(s => (!lage.startspel || lage.startspel.includes(s.id)) && !lage.dolda.includes(s.id)); }
function rita() {
  document.body.dataset.tema = lage.tema; $('#husnamn').textContent = lage.namn ? `${agare(lage.namn)} spelhus` : 'Spelportalen';
  document.title = $('#husnamn').textContent;
  const t = lage.tid; $('#tidskylt').textContent = testlage ? 'Testläge: inte kopplad till webbhotellet' : t.kvar ? `${tidtext(t.kvar)} speltid kvar` : slutskal(t)[0];
  const alla = [...egnaStartspel().map(s => ({ ...s, start: true })), ...lage.spel];
  const lista = alla.map(s => el('li', {}, el('button', { className: 'ruta', onclick: () => spela(s).catch(visaFel) },
    el('span', { className: 'glas', 'aria-hidden': 'true' }, s.bild ? el('img', { src: `spel/${s.id}/${s.bild}`, alt: '' }) : el('span', { className: 'motiv' }, s.emoji || '🎮')),
    el('span', { className: 'skylt' }, s.titel), s.start || s.mitt ? null : el('span', { className: 'av' }, `Från ${s.av}`))));
  for (let i = alla.length; i < 4 || i % 2; i++) lista.push(el('li', { className: 'slackt', 'aria-hidden': 'true' }, el('span', { className: 'glas' }), el('span', { className: 'skylt' }, '\u00a0')));
  $('#fonster').replaceChildren(...lista);
  $('#verkstadsdorr').hidden = !lage.verkstad;
  const v = lage.mina.filter(m => m.status === 'vantar').length;
  $('#porttext').textContent = lage.byggstenar < 1 ? 'Byggstenarna är slut den här månaden' : v ? `${v} spel väntar på en förälder` : 'Bygg egna spel';
}
async function uppdatera() { await hamtaLage(); if (!pagar) rita(); }

// ---------- Spela ----------
async function spela(s, utkast = false) {
  if (pagar) return; const lada = {}; pagar = lada;
  try {
    if (!testlage) { const p = await anrop('puls', { slut: true }, token).catch(e => { if (e.typ !== 'nat') throw e; }); if (p) lage.tid = p.tid; }
    if (!lage.tid.kvar) { ruta(...slutskal(lage.tid)); pagar = null; rita(); return; }
    const framsteg = new Framsteg(s.id, s.slaihop, testlage ? '' : token);
    const [html, data, speldata, sparrade] = await Promise.all([s.start ? hamtaSpelfil(s.id) : anrop('spela', { spel: s.id, utkast }, token).then(r => r.html), utkast ? null : framsteg.oppna(), s.start && s.speldata && !testlage ? hamtaSpeldata(s.id, token) : null, s.start && s.musikalbygge && !testlage ? hamtaSparrade(token) : null]);
    Object.assign(lada, { framsteg, utkast, spel: s, fel: '', sist: performance.now(), puls: 0, varnat: 0 });
    $('#spelnamn').textContent = s.titel; $('#spelvy').hidden = false; document.body.classList.add('spelar'); $('#varning').hidden = true;
    lada.ruta = skapaSpelruta($('#spelplats'), { html, titel: s.titel, data, speldata, sparrade, rorelse: !!(s.start && s.rorelse), tavla: s.start && s.tavling && !testlage ? f => tavlingen({ ...f, spel: s.id }, token) : null, spara: d => { if (!utkast) framsteg.spara(d); }, fel: t => { lada.fel ||= t; }, byggBana: s.start && s.banbygge && !testlage && lage.verkstad ? (text, bana) => bestallBana(text, bana, token) : null, byggRum: s.start && s.rumsbygge && !testlage && lage.verkstad ? f => bestallRum(f, token) : null, musikal: s.start && s.musikalbygge && !testlage && lage.verkstad ? f => bestallMusikal(f, token) : null });
    lada.tick = setInterval(tick, 1000); tick(); puls();
  } catch (e) { pagar = null; if (e.typ === 'token') return starta(); throw e; }
}
function tick() {
  const nu = performance.now(), gick = (nu - pagar.sist) / 1000; pagar.sist = nu;
  if (document.hidden || testlage) { if (testlage) $('#klocka').textContent = ''; return; }
  lage.tid.kvar = Math.max(0, lage.tid.kvar - Math.min(gick, 5)); const k = lage.tid.kvar; $('#klocka').textContent = `${tidtext(k)} kvar`;
  for (const [g, t] of [[300, '5 minuter kvar'], [60, 'En minut kvar. Dags att avsluta!']]) if (k <= g && k > g - 10 && pagar.varnat !== g) { pagar.varnat = g; $('#varning').textContent = t; $('#varning').hidden = false; setTimeout(() => { $('#varning').hidden = true; }, 6000); }
  if (!k) { const t = { ...lage.tid, skal: lage.tid.skal || 'slut' }; return avsluta().then(() => ruta(...slutskal(t))); }
  if (++pagar.puls >= 30) puls();
}
async function puls(slut = false) {
  if (testlage || !pagar && !slut) return; if (pagar) pagar.puls = 0;
  try { const r = await anrop('puls', { slut }, token); lage.tid = r.tid; lager.spara(lagenyckel(), lage); } catch (e) { if (e.typ === 'token') { if (pagar) await avsluta(); starta(); } }
}
async function avsluta() {
  const p = pagar; if (!p?.ruta) return; clearInterval(p.tick); p.ruta.stang(); pagar = null;
  $('#spelvy').hidden = true; document.body.classList.remove('spelar');
  await Promise.all([p.utkast ? null : p.framsteg.skicka(), puls(true)]);
  if (p.utkast) window.Verkstad.efterProv(p.fel); else await uppdatera().catch(() => rita());
}
$('#hem').onclick = () => avsluta();
document.addEventListener('visibilitychange', () => {
  if (pagar?.ruta) { pagar.sist = performance.now(); puls(document.hidden); if (document.hidden) pagar.framsteg.skicka(); }
  else if (!document.hidden && lage && !$('#portal').hidden) uppdatera().catch(() => {});
});
setInterval(() => { if (!pagar && lage && !testlage && !document.hidden && !$('#portal').hidden) uppdatera().catch(() => {}); }, 60000);

let fyllt = 0;
setInterval(() => { if (!testlage && token && lage && !document.hidden && Date.now() - fyllt > 60000 && egnaStartspel().some(s => s.speldata)) { fyllt = Date.now(); fyllSpeldata(token); } }, 15000);

// ---------- Vem spelar? ----------
// Varje spelare på enheten har en post i 'spelare'. Den innehåller bara ett lås. Nyckeln till barnets portal
// kommer från servern när figurkoden stämmer, och ligger bara kvar så länge fliken är öppen.
// Koden är tre av nio figurer. En äldre api.php vill ha fyra av tolv och svarar utan 'antal'.
const GAMLA = ['groda', 'skoldpadda', 'hatt'], ANTAL = { 3: 'tre', 4: 'fyra' };
const FIGURER = { rav: ['🦊', 'Räv'], groda: ['🐸', 'Groda'], uggla: ['🦉', 'Uggla'], blackfisk: ['🐙', 'Bläckfisk'], raket: ['🚀', 'Raket'], boll: ['⚽', 'Boll'], regnbage: ['🌈', 'Regnbåge'], jordgubbe: ['🍓', 'Jordgubbe'], gitarr: ['🎸', 'Gitarr'], stjarna: ['⭐', 'Stjärna'], skoldpadda: ['🐢', 'Sköldpadda'], hatt: ['🎩', 'Hatt'] };
let spelare = lager.las('spelare') || [], aktiv = null, figur = null;
const spelarId = t => t.split('.').slice(0, 2).join('.');
const lagenyckel = () => 'lage.' + (token ? spelarId(token) : 'ingen');
const sparaSpelare = () => lager.spara('spelare', spelare);
function minns(t) { try { t ? sessionStorage.setItem('spelportal.aktiv', t) : sessionStorage.removeItem('spelportal.aktiv'); } catch {} }
function oppnaFor(t) { token = t; aktiv = spelarId(t); minns(t); lage = null; }
function glomSpelare() { lager.spara(lagenyckel(), null); spelare = spelare.filter(s => s.id !== aktiv); sparaSpelare(); token = ''; aktiv = null; minns(''); }
/** Ny koppling, eller en från innan figurkoderna fanns: byt nyckeln mot ett lås. Klarar inte servern det används nyckeln direkt. */
async function laggTill(t) {
  const id = spelarId(t), post = { id, namn: '', tema: 'stuga' };
  try { post.las = (await anrop('gorLas', {}, t)).las; } catch (e) { if (e.typ === 'token') throw e; post.token = t; }
  spelare = [...spelare.filter(s => s.id !== id), post]; sparaSpelare(); return post;
}
async function visaVem(fel = '') {
  token = ''; aktiv = null; lage = null; minns(''); document.body.dataset.tema = 'stuga'; document.title = 'Spelportalen'; $('#vemfel').textContent = fel; ritaVem(); visa('vem');
  const svar = await Promise.all(spelare.map(async s => {
    try {
      if (s.token) { const n = await laggTill(s.token); if (n.token) { const l = await anrop('lage', {}, n.token); return { ...n, namn: l.namn, tema: l.tema }; } s = n; }
      return { ...s, ...await anrop('vem', { las: s.las }) };
    } catch (e) { return e.typ === 'token' ? null : s; }
  }));
  spelare = svar.filter(Boolean); sparaSpelare(); if (!spelare.length) return visaKoppling(); if (!$('#vem').hidden) ritaVem();
}
function ritaVem() {
  $('#spelare').replaceChildren(...spelare.map(s => el('li', {}, el('button', { className: 'spelarknapp', 'data-tema': s.tema, onclick: () => valj(s) }, el('span', { className: 'minihus', 'aria-hidden': 'true' }), el('span', {}, s.namn || 'Spelare')))));
}
async function valj(s) {
  if (s.token) { oppnaFor(s.token); return starta(); } // servern saknar stöd för figurkoder
  let v; try { v = await anrop('vem', { las: s.las }); } catch (e) { return visaVem(e.typ === 'token' ? 'Den spelaren är inte kopplad längre. Be en förälder om en ny kod.' : e.message); }
  Object.assign(s, v); sparaSpelare(); document.body.dataset.tema = s.tema; figur = { s, ny: !v.harKod, antal: v.antal || 4, forsta: null, val: [], jobbar: false }; $('#figurer').replaceChildren(); $('#figurfel').textContent = ''; ritaFigur(); visa('figur');
}
function ritaFigur() {
  const { s, ny, forsta, val, antal } = figur; $('#figurnamn').textContent = `Hej ${s.namn}!`;
  $('#figurtext').textContent = !ny ? `Tryck på dina ${ANTAL[antal]} figurer i rätt ordning.` : forsta ? 'Tryck samma figurer en gång till.' : `Välj ${ANTAL[antal]} figurer som blir din hemliga kod. Ordningen är viktig, och samma figur får användas flera gånger.`;
  $('#platser').replaceChildren(...Array.from({ length: antal }, (_, i) => el('span', { className: val[i] ? 'fylld' : '' }, val[i] ? (ny ? FIGURER[val[i]][0] : '●') : '')));
  if (!$('#figurer').childElementCount) $('#figurer').className = antal > 3 ? 'figurer fyra' : 'figurer', $('#figurer').replaceChildren(...Object.entries(FIGURER).filter(([k]) => antal > 3 || !GAMLA.includes(k)).map(([k, [bild, namn]]) => el('button', { type: 'button', 'aria-label': namn, onclick: () => tryck(k) }, bild)));
}
async function tryck(k) {
  const f = figur; if (!f || f.jobbar || f.val.length >= f.antal) return; $('#figurfel').textContent = ''; f.val.push(k); ritaFigur(); if (f.val.length < f.antal) return;
  f.jobbar = true; await new Promise(r => setTimeout(r, 350));
  const om = t => { f.val = []; f.jobbar = false; $('#figurfel').textContent = t; ritaFigur(); };
  if (f.ny && !f.forsta) { f.forsta = f.val; return om(''); }
  if (f.ny && f.forsta.join() !== f.val.join()) { f.forsta = null; return om('Det blev inte samma figurer. Välj om från början.'); }
  try { const r = await anrop('figurkod', { las: f.s.las, kod: f.val, ny: f.ny }); if (figur !== f) return; figur = null; oppnaFor(r.token); await starta(); }
  catch (e) { if (figur !== f) return; if (e.typ === 'token') return visaVem('Den spelaren är inte kopplad längre. Be en förälder om en ny kod.'); if (e.typ === 'kodbyte') return valj(f.s); om(e.message); }
}
$('#figurtillbaka').onclick = () => { figur = null; visaVem(); };
$('#figursudda').onclick = () => { if (figur && !figur.jobbar) { figur.val.pop(); ritaFigur(); } };
$('#byt').onclick = () => visaVem();
// Har portalen legat i bakgrunden i en kvart får nästa person visa vem hen är.
let doldSedan = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { doldSedan = Date.now(); return; }
  if (doldSedan && Date.now() - doldSedan > 900000 && token && !pagar && spelare.find(s => s.id === aktiv)?.las) visaVem();
});

// ---------- Koppla enheten ----------
function visaKoppling() { $('#kopplatitel').textContent = spelare.length ? 'Lägg till en spelare' : 'Koppla den här enheten'; $('#kopplatillbaka').hidden = !spelare.length; $('#kodfel').textContent = ''; visa('koppling'); }
$('#nyspelare').onclick = visaKoppling; $('#kopplatillbaka').onclick = () => visaVem();
$('#kodform').onsubmit = async e => {
  e.preventDefault(); const k = e.submitter; k.disabled = true; $('#kodfel').textContent = '';
  try { const s = await laggTill((await anrop('koppla', { kod: $('#kod').value })).token); $('#kod').value = ''; await valj(s); }
  catch (x) { $('#kodfel').textContent = x.message; } finally { k.disabled = false; }
};
async function starta() {
  if (!testlage && !token) return spelare.length ? visaVem() : visaKoppling();
  $('#byt').hidden = testlage;
  try { startspel = await hamtaStartspel(); lager.spara('startspel', startspel); } catch { startspel = lager.las('startspel') || []; }
  const denna = token;
  try { await hamtaLage(); if (token !== denna) return; rita(); visa('portal'); }
  catch (e) { if (token !== denna && e.typ !== 'token') return; if (e.typ === 'token') return spelare.length ? visaVem('Den spelaren är inte kopplad längre. Be en förälder om en ny kod.') : visaKoppling(); lage = null; visa('portal'); $('#fonster').replaceChildren(); $('#tidskylt').textContent = ''; notis(e.message); setTimeout(() => { if (token === denna && !lage) starta(); }, 15000); }
}
(async () => {
  const gammal = lager.las('token'); if (gammal && !testlage) { lager.spara('token', null); lager.spara('lage', null); if (!spelare.some(s => s.id === spelarId(gammal))) { spelare.push({ id: spelarId(gammal), namn: '', tema: 'stuga', token: gammal }); sparaSpelare(); } }
  let kvar = ''; try { kvar = sessionStorage.getItem('spelportal.aktiv') || ''; } catch {}
  if (kvar && spelare.some(s => s.id === spelarId(kvar))) oppnaFor(kvar);
  starta();
})();
