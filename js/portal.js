// Barnets portal: huset med spelfönster, kopplingen till servern, speltiden och spelvyn.
let token = lager.las('token') || '', lage = null, startspel = [], pagar = null;
const testlage = !PORTALEN.api;
const vyer = ['portal', 'koppling', 'verkstad'];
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
  try { lage = await anrop('lage', {}, token); lage.dag = new Date().toDateString(); lager.spara('lage', lage); notis(''); }
  catch (e) {
    if (e.typ === 'token') { token = ''; lager.spara('token', null); lager.spara('lage', null); throw e; }
    const s = lage || lager.las('lage'); if (!s || s.dag !== new Date().toDateString()) throw e;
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
    const [html, data, speldata] = await Promise.all([s.start ? hamtaSpelfil(s.id) : anrop('spela', { spel: s.id, utkast }, token).then(r => r.html), utkast ? null : framsteg.oppna(), s.start && s.speldata && !testlage ? hamtaSpeldata(s.id, token) : null]);
    Object.assign(lada, { framsteg, utkast, spel: s, fel: '', sist: performance.now(), puls: 0, varnat: 0 });
    $('#spelnamn').textContent = s.titel; $('#spelvy').hidden = false; document.body.classList.add('spelar'); $('#varning').hidden = true;
    lada.ruta = skapaSpelruta($('#spelplats'), { html, titel: s.titel, data, speldata, spara: d => { if (!utkast) framsteg.spara(d); }, fel: t => { lada.fel ||= t; }, byggBana: s.start && s.banbygge && !testlage && lage.verkstad ? (text, bana) => bestallBana(text, bana, token) : null });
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
  try { const r = await anrop('puls', { slut }, token); lage.tid = r.tid; lager.spara('lage', lage); } catch (e) { if (e.typ === 'token') { if (pagar) await avsluta(); starta(); } }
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

// ---------- Koppla enheten ----------
$('#kodform').onsubmit = async e => {
  e.preventDefault(); const k = e.submitter; k.disabled = true; $('#kodfel').textContent = '';
  try { token = (await anrop('koppla', { kod: $('#kod').value })).token; lager.spara('token', token); $('#kod').value = ''; await starta(); }
  catch (x) { $('#kodfel').textContent = x.message; } finally { k.disabled = false; }
};
async function starta() {
  if (!testlage && !token) return visa('koppling');
  try { startspel = await hamtaStartspel(); lager.spara('startspel', startspel); } catch { startspel = lager.las('startspel') || []; }
  try { await hamtaLage(); rita(); visa('portal'); }
  catch (e) { if (e.typ === 'token') return visa('koppling'); lage = null; visa('portal'); $('#fonster').replaceChildren(); $('#tidskylt').textContent = ''; notis(e.message); setTimeout(starta, 15000); }
}
starta();
