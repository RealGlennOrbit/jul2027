// Föräldrasidan: speltid, budget, enheter och godkännande för varje barn.
let ftoken = ''; try { ftoken = sessionStorage.getItem('spelportal.foralder') || ''; } catch {}
let fam = null, start = [], granskar = null; const oppna = new Set();
const TEMA = { stuga: 'Röd stuga', raketbas: 'Raketbas', tradkoja: 'Trädkoja', fyr: 'Fyr', stadion: 'Fotbollsstadion' };
const min = s => `${Math.round(s / 60)} min`, kr = n => n.toLocaleString('sv-SE', { maximumFractionDigits: 1 }) + ' kr';
let nt; function notis(t) { const n = $('#fnotis'); n.textContent = t; n.hidden = false; clearTimeout(nt); nt = setTimeout(() => { n.hidden = true; }, 4500); }
/** Frågar i en ruta. Ger false om man avbryter, annars true eller texten man skrev. */
function fraga(titel, text, ja, falt) {
  $('#fragatitel').textContent = titel; $('#fragatext').textContent = text; $('#fragaja').textContent = ja; $('#fragafalt').hidden = !falt; $('#fragafalt span').textContent = falt || ''; $('#fragasvar').value = '';
  const d = $('#fraga'); d.returnValue = ''; d.showModal();
  return new Promise(r => { $('#fragaja').onclick = () => d.close('ja'); $('#franej').onclick = () => d.close(''); d.onclose = () => r(d.returnValue === 'ja' ? (falt ? $('#fragasvar').value.trim() : true) : false); });
}
function satt(t) { ftoken = t; try { t ? sessionStorage.setItem('spelportal.foralder', t) : sessionStorage.removeItem('spelportal.foralder'); } catch {} }
function utloggad() { musikaler = {}; stangPaneler(); satt(''); fam = null; $('#oversikt').hidden = true; $('#oversikt').replaceChildren(); $('#loggaut').hidden = true; $('#inlogg').hidden = false; $('#ftitel').textContent = 'Föräldrasidan'; }
async function gor(vad, data, klart) {
  try { const r = await anrop(vad, data, ftoken); await hamta(); if (klart) notis(klart); return r; }
  catch (e) { if (e.typ === 'token') utloggad(); notis(e.message); return null; }
}
async function hamta() { fam = await anrop('familj', {}, ftoken); rita(); hamtaPaneler(); hamtaMusikaler(); }

// ---------- Inställningar som startspelen själva lämnar från webbhotellet ----------
let paneler = [], panelhamtning = false;
const speldata = async d => { const s = await fetch(PORTALEN.api.replace(/[^/]*$/, 'speldata.php'), { method: 'POST', body: JSON.stringify({ ...d, token: ftoken }), signal: AbortSignal.timeout(90000) }), j = await s.json(); if (!s.ok) throw new PortalFel(j.fel || 'Något gick fel.', j.typ, s.status); return j; };
function stangPaneler() { for (const p of paneler) { clearTimeout(p.tid); p.ruta.remove(); } paneler = []; panelhamtning = false; }
async function hamtaPaneler() {
  if (panelhamtning) return; panelhamtning = true; const t = ftoken;
  for (const s of start.filter(x => x.speldata)) try { const { panel } = await speldata({ gor: 'panel', spel: s.id }); if (panel && t === ftoken) { const p = { id: s.id, ruta: el('section', {}) }; paneler.push(p); ritaPanel(p, panel); } } catch {}
  if (paneler.length && fam) rita();
}
function ritaPanel(p, d) {
  p.lage = el('div', { role: 'status' }); const skicka = async (gor, f) => { const v = {}; for (const x of d.falt) v[x.namn] = x.typ === 'checkbox' ? f.elements[x.namn].checked : f.elements[x.namn].value; const k = [...f.querySelectorAll('button')]; k.forEach(b => { b.disabled = true; }); try { const r = await speldata({ gor, spel: p.id, varden: v }); notis(r.svar); ritaPanel(p, r.panel); } catch (e) { if (e.typ === 'token') utloggad(); notis(e.name === 'TimeoutError' ? 'Servern svarar inte. Försök igen.' : e.message); k.forEach(b => { b.disabled = false; }); } };
  const f = el('form', { onsubmit: e => { e.preventDefault(); skicka(e.submitter?.value || d.knappar[0][0], e.target); } }, d.falt.map(x => x.typ === 'checkbox' ? kryss(x.etikett, x.namn, x.varde) : el('label', {}, x.etikett, x.typ === 'select' ? el('select', { name: x.namn }, x.val.map(([v, t]) => el('option', { value: v, selected: v === x.varde }, t))) : el('input', { name: x.namn, type: x.typ, value: x.varde, autocomplete: 'new-password', maxLength: 200 }), x.hjalp ? el('small', {}, x.hjalp) : null)), el('div', { className: 'rad' }, d.knappar.map(([v, t], i) => el('button', { className: 'knapp' + (i ? ' svag' : ''), value: v }, t))));
  p.ruta.replaceChildren(el('h2', {}, d.rubrik), el('p', { className: 'lugn' }, d.text), p.lage, f); visaLage(p, d.lage);
}
function visaLage(p, l) { p.lage.replaceChildren(...l.rader.map(r => el('p', {}, r))); clearTimeout(p.tid); p.tid = setTimeout(() => puls(p), l.igen * 1000); }
async function puls(p) { if (!paneler.includes(p)) return; if (document.hidden) { p.tid = setTimeout(() => puls(p), 5000); return; } try { visaLage(p, (await speldata({ gor: 'puls', spel: p.id })).lage); } catch (e) { if (e.typ !== 'token') p.tid = setTimeout(() => puls(p), 30000); } }
// ---------- Barnens egna musikaler: får spelas direkt, men kan spärras ----------
let musikaler = {};
const musikalserver = async d => { const s = await fetch(PORTALEN.api.replace(/[^/]*$/, 'musikal.php'), { method: 'POST', body: JSON.stringify({ ...d, token: ftoken }), signal: AbortSignal.timeout(20000) }), j = await s.json(); if (!s.ok) throw new PortalFel(j.fel || 'Något gick fel.', j.typ, s.status); return j.musikaler; };
async function hamtaMusikaler() { const t = ftoken; try { const m = await musikalserver({ gor: 'musikaler' }); if (t === ftoken && fam && JSON.stringify(m) !== JSON.stringify(musikaler)) { musikaler = m; rita(); } } catch {} } // utan musikal.php på servern syns inget
async function sparraMusikal(b, m) { try { musikaler = await musikalserver({ gor: 'sparra', barn: b.id, musikal: m.id, sparrad: !m.sparrad }); rita(); notis(m.sparrad ? `${m.titel} går att spela igen.` : `${m.titel} är spärrad från nästa gång ${b.namn} öppnar spelet.`); } catch (e) { if (e.typ === 'token') utloggad(); notis(e.message); } }
const knapp = (t, f, c = 'svag') => el('button', { type: 'button', className: 'knapp ' + c, onclick: f }, t);
const kryss = (t, namn, pa) => el('label', { className: 'kryss' }, el('input', { type: 'checkbox', name: namn, checked: pa }), el('span', {}, t));
function fallbar(id, rubrik, ...barn) { const d = el('details', { open: oppna.has(id) }, el('summary', {}, rubrik), ...barn); d.addEventListener('toggle', () => d.open ? oppna.add(id) : oppna.delete(id)); return d; }

function rita() {
  $('#inlogg').hidden = true; $('#oversikt').hidden = false; $('#loggaut').hidden = false; $('#ftitel').textContent = `Familjen ${fam.namn}`;
  const vantar = fam.spel.filter(s => s.status === 'vantar'), oro = fam.spel.filter(s => s.oro);
  $('#oversikt').replaceChildren(...[
    oro.length ? el('section', {}, el('h2', { className: 'fara-text' }, 'Läs den här chatten'), el('p', {}, 'Ett barn har skrivit något som kan betyda att det inte mår bra. Spelbyggaren har bett barnet prata med en vuxen.'), oro.map(s => el('div', { className: 'post' }, el('span', {}, s.titel, el('small', {}, `Av ${s.av}`)), knapp('Läs chatten', () => granska(s, true), ''), knapp('Jag har läst', () => gor('lastOro', { spel: s.id }))))) : null,
    el('section', { className: vantar.length ? 'vanta' : '' }, el('h2', {}, vantar.length ? 'Att godkänna' : 'Inget att godkänna'), vantar.length ? vantar.map(s => el('div', { className: 'post' }, el('span', {}, `${s.emoji} ${s.titel}`, el('small', {}, `Av ${s.av}`)), knapp('Provspela och bestäm', () => granska(s), ''))) : el('p', { className: 'lugn' }, 'Nya spel från barnen hamnar här.')),
    ...fam.barn.map(ritaBarn),
    el('section', {}, el('h2', {}, fam.barn.length ? 'Lägg till ett barn' : 'Börja med att lägga till barnen'), el('form', { onsubmit: e => { e.preventDefault(); gor('nyttBarn', { namn: e.target.namn.value }, 'Barnet är tillagt.'); } }, el('label', {}, 'Namn eller smeknamn', el('input', { name: 'namn', required: true, maxLength: 30, autocomplete: 'off' })), el('div', {}, el('button', { className: 'knapp' }, 'Lägg till')))),
    fam.onskningar.length ? el('section', {}, el('h2', {}, 'Stora önskningar'), el('p', { className: 'lugn' }, 'Idéer som är för stora för verkstaden. Du kan klistra in dem i en chatt med Claude.'), fam.onskningar.map(o => el('div', { className: 'post' }, el('span', {}, o.text, el('small', {}, `Av ${o.av}`)), knapp('Kopiera', () => navigator.clipboard.writeText(o.text).then(() => notis('Kopierat.'), () => notis('Det gick inte att kopiera.'))), knapp('Ta bort', () => gor('taBortOnskan', { onskan: o.id }))))) : null,
    fam.spel.length ? el('section', {}, el('h2', {}, 'Alla spel barnen har byggt'), fam.spel.map(s => el('div', { className: 'post' }, el('span', {}, `${s.emoji} ${s.titel}`, el('small', {}, `Av ${s.av}. ${{ utkast: 'Utkast', vantar: 'Väntar på dig', godkant: 'Godkänt', nekat: 'Ska ändras' }[s.status]}${s.delad ? ', delat med syskon' : ''}${s.stoppade ? `. Stoppade önskemål: ${s.stoppade}` : ''}`)), knapp('Öppna', () => granska(s)), knapp('Ta bort', async () => { if (await fraga(`Ta bort ${s.titel}?`, 'Spelet och chatten försvinner för alltid.', 'Ta bort')) gor('taBortSpel', { spel: s.id }, 'Spelet är borttaget.'); }, 'fara')))) : null,
    ...paneler.map(p => p.ruta),
    el('section', {}, el('h2', {}, 'Kontakt med Claude'), el('p', { className: 'lugn' }, 'Kontrollera att API-nyckeln fungerar och att webbhotellet når Claude.'), knapp('Testa anslutningen', async e => { const b = e.target; b.disabled = true; try { await anrop('testaClaude', {}, ftoken); notis('Allt fungerar.'); } catch (x) { notis(x.message); } b.disabled = false; })),
  ].filter(Boolean));
}
function ritaBarn(b) {
  const t = b.tid, dag = [0, 6].includes(new Date().getDay()) ? b.helg : b.vardag, spara = (v, k) => gor('sparaBarn', { barn: b.id, varden: v }, k);
  const enh = fam.enheter.filter(e => e.barn === b.id), skapade = fam.spel.filter(s => s.godkandV && (s.barn === b.id || s.delad));
  const visaKod = (r, namn) => r && fraga('Koppla ' + namn, `Öppna portalen på enheten och skriv koden ${r.kod.slice(0, 4)} ${r.kod.slice(4)}. Den gäller i 15 minuter och kan användas en gång.`, 'Klart').then(() => hamta().catch(() => {}));
  return el('section', {},
    el('div', { className: 'barnhuvud' }, el('h2', {}, b.namn), knapp(b.paus ? 'Avsluta pausen' : 'Pausa', () => spara({ paus: !b.paus }, b.paus ? 'Pausen är avslutad.' : 'Portalen pausas inom en halv minut.'), b.paus ? '' : 'svag')),
    el('div', { className: 'matt' },
      el('div', {}, el('p', {}, el('strong', {}, 'Speltid i dag')), el('p', {}, `${min(t.anvant)} spelat, ${t.skal === 'paus' ? 'pausad' : t.skal === 'klockan' ? `öppet ${t.fran}–${t.till}` : `${min(t.kvar)} kvar`}`), el('div', { className: 'rad' }, knapp('+15 min', () => spara({ extra: 15 }, '15 minuter extra i dag.')), knapp('+30 min', () => spara({ extra: 30 }, '30 minuter extra i dag.')))),
      el('div', {}, el('p', {}, el('strong', {}, 'Budget den här månaden')), el('p', {}, `${kr(b.forbrukat)} av ${kr(b.budget)} använt`), el('meter', { min: 0, max: Math.max(1, b.budget), high: b.budget * .8, value: b.forbrukat, 'aria-label': 'Använd budget' }), el('p', { className: 'lugn' }, `${b.onskemalKvar} önskemål kvar i dag`))),
    fallbar(b.id + 'i', 'Speltid, budget och verkstad', el('form', { onsubmit: e => { e.preventDefault(); const f = e.target.elements; spara({ namn: f.namn.value, tema: f.tema.value, vardag: +f.vardag.value, helg: +f.helg.value, fran: f.fran.value, till: f.till.value, budget: +f.budget.value, onskemal: +f.onskemal.value, verkstad: f.verkstad.checked, provspela: f.provspela.checked }, 'Sparat. Barnets enheter hämtar ändringen själva.'); } },
      el('div', { className: 'falt' }, ...[['Namn', 'namn', 'text', b.namn], ['Vardag, minuter', 'vardag', 'number', b.vardag, 1440], ['Lördag och söndag, minuter', 'helg', 'number', b.helg, 1440], ['Tidigast', 'fran', 'time', b.fran], ['Senast', 'till', 'time', b.till], ['Budget per månad, kr', 'budget', 'number', b.budget, 1000], ['Önskemål per dag', 'onskemal', 'number', b.onskemal, 50]].map(([l, n, typ, v, max]) => el('label', {}, l, el('input', { name: n, type: typ, value: v, required: true, ...(typ === 'number' ? { min: 0, max } : typ === 'text' ? { maxLength: 30 } : {}) }))),
        el('label', {}, 'Portalens utseende', el('select', { name: 'tema' }, Object.entries(TEMA).map(([k, v]) => el('option', { value: k, selected: k === b.tema }, v))))),
      el('div', {}, kryss('Spelverkstaden är öppen', 'verkstad', b.verkstad), kryss('Barnet får provspela sina egna utkast innan jag har godkänt dem', 'provspela', b.provspela)), el('div', {}, el('button', { className: 'knapp' }, 'Spara')))),
    fallbar(b.id + 's', 'Vilka spel som visas', el('form', { onsubmit: e => { e.preventDefault(); const f = e.target; spara({ startspel: start.filter(s => f.elements[s.id].checked).map(s => s.id), dolda: skapade.filter(s => !f.elements[s.id].checked).map(s => s.id) }, 'Sparat.'); } },
      el('div', {}, start.map(s => kryss(s.titel, s.id, !b.startspel || b.startspel.includes(s.id))), skapade.map(s => kryss(`${s.godkandTitel} (av ${s.av})`, s.id, !b.dolda.includes(s.id)))), el('div', {}, el('button', { className: 'knapp' }, 'Spara')))),
    musikaler[b.id]?.length ? fallbar(b.id + 'm', `Egna musikaler (${musikaler[b.id].length})`, el('p', {}, 'Musikaler som barnet har skapat i Ane och musikalen. De går att spela direkt, men du kan spärra dem. Manusen står i chatten.'),
      musikaler[b.id].map(m => el('div', { className: 'post' }, el('span', {}, m.titel, el('small', {}, `${new Date(m.tid * 1000).toLocaleDateString('sv-SE')}. ${m.sparrad ? 'Spärrad' : 'Går att spela'}`)), knapp(m.sparrad ? 'Tillåt' : 'Spärra', () => sparraMusikal(b, m), m.sparrad ? 'svag' : 'fara'))),
      fam.spel.filter(s => s.id === `musikal-${b.id}`).map(s => knapp('Läs chatten och manusen', () => granska(s, true)))) : null,
    fallbar(b.id + 'n', 'Nollställ ett spel', el('p', {}, 'Tar bort framsteg, rekord och påbörjade omgångar i ett spel, så att det blir som nytt. Stäng spelet på alla enheter först.'),
      el('form', { onsubmit: async e => { e.preventDefault(); const f = e.target, id = f.elements.spel.value, titel = f.elements.spel.selectedOptions[0].textContent, k = $('.knapp', f); if (!await fraga(`Nollställ ${titel}?`, `Alla framsteg som ${b.namn} har i spelet försvinner för alltid.`, 'Nollställ')) return; k.disabled = true; try { await speldata({ gor: 'nollstall', barn: b.id, spel: id }); notis(`${titel} är nollställt.`); } catch (x) { if (x.message.startsWith('Logga in')) utloggad(); notis(x.typ === 'token' && !x.message.startsWith('Logga in') ? 'Ladda upp den nya speldata.php på webbhotellet först.' : x.message); } k.disabled = false; } },
        el('label', {}, 'Spel', el('select', { name: 'spel' }, [...start.map(s => [s.id, s.titel]), ...skapade.map(s => [s.id, s.godkandTitel])].map(([v, t]) => el('option', { value: v }, t)))), el('div', {}, el('button', { className: 'knapp fara' }, 'Nollställ')))),
    fallbar(b.id + 'e', `Enheter (${enh.length})`, enh.map(e => el('div', { className: 'post' }, el('span', {}, e.namn, el('small', {}, e.kopplad ? 'Kopplad' : 'Väntar på kod')), knapp('Ny kod', async () => visaKod(await gor('nyKod', { enhet: e.id }), e.namn)), knapp('Ta bort', async () => { if (await fraga(`Ta bort ${e.namn}?`, 'Enheten kopplas från. Barnets framsteg finns kvar.', 'Ta bort')) gor('taBortEnhet', { enhet: e.id }, 'Enheten är borttagen.'); }, 'fara'))),
      el('form', { onsubmit: async e => { e.preventDefault(); const n = e.target.namn.value.trim(); visaKod(await gor('nyEnhet', { barn: b.id, namn: n }), n); } }, el('label', {}, 'Ny enhet eller dator som delas', el('input', { name: 'namn', placeholder: 'Till exempel plattan', required: true, maxLength: 30, autocomplete: 'off' })), el('div', {}, el('button', { className: 'knapp' }, 'Skapa kod')))),
    b.figurkod === undefined ? null : fallbar(b.id + 'f', 'Figurkod', el('p', {}, b.figurkod ? `${b.namn} har valt en figurkod. Har barnet glömt den kan du nollställa den.` : `${b.namn} väljer sin figurkod nästa gång portalen öppnas.`), b.figurkod ? knapp('Nollställ figurkoden', async () => { if (await fraga('Nollställa figurkoden?', `${b.namn} får välja fyra nya figurer nästa gång. Spel och framsteg påverkas inte.`, 'Nollställ')) gor('nollstallFigur', { barn: b.id }, 'Figurkoden är nollställd.'); }) : null),
    fallbar(b.id + 't', 'Ta bort barnet', el('p', {}, 'Tar bort barnets spel, chattar, framsteg och enheter från webbhotellet.'), knapp(`Ta bort ${b.namn}`, async () => { if (await fraga(`Ta bort ${b.namn}?`, 'Allt som hör till barnet försvinner för alltid.', 'Ta bort allt')) gor('taBortBarn', { barn: b.id }, 'Barnet är borttaget.'); }, 'fara')));
}

// ---------- Granska ett spel ----------
async function granska(s, chatt = false) {
  try {
    const g = await anrop('granska', { spel: s.id }, ftoken); granskar = { ...s, v: g.v }; $('#gtitel').textContent = `${g.titel} av ${s.av}`; $('#granska').hidden = false;
    if (g.html) granskar.ruta = skapaSpelruta($('#spelplats'), { html: g.html, titel: g.titel, fel: t => notis(`Fel i spelet: ${t}`) }); else $('#spelplats').replaceChildren();
    $('#gchatt').replaceChildren(...g.chatt.map(c => el('p', { className: `bubbla ${c.vem}${c.flagga ? ' flagga' : ''}` }, c.text))); $('#gchatt').hidden = !(chatt || !g.html); chattknapp();
    $('#gja').hidden = !g.html || (s.status === 'godkant' && s.godkandV === g.v); $('#gnej').hidden = !g.html;
  } catch (e) { if (e.typ === 'token') utloggad(); notis(e.message); }
}
const chattknapp = () => { $('#gchattknapp').textContent = $('#gchatt').hidden ? 'Läs chatten' : 'Visa spelet'; };
function stangGranska() { granskar?.ruta?.stang(); granskar = null; $('#granska').hidden = true; }
$('#gstang').onclick = stangGranska; $('#gchattknapp').onclick = () => { $('#gchatt').hidden = !$('#gchatt').hidden; chattknapp(); };
$('#gja').onclick = async () => { const g = granskar; stangGranska(); await gor('besluta', { spel: g.id, ja: true, v: g.v }, `${g.titel} är godkänt.`); };
$('#gnej').onclick = async () => { const g = granskar, svar = await fraga('Be om ändring', g.godkandV ? 'Spelet tas bort från portalen tills det är ändrat och godkänt igen.' : 'Barnet ser din kommentar i verkstaden.', 'Skicka', 'Vad ska ändras?'); if (svar === false) return; stangGranska(); await gor('besluta', { spel: g.id, ja: false, svar }, 'Barnet får din kommentar.'); };

// ---------- Inloggning ----------
function formular(id, fn) { const f = $(id); f.onsubmit = async e => { e.preventDefault(); const r = $('.felrad', f), k = $('.knapp', f); r.textContent = ''; k.disabled = true; try { await fn(Object.fromEntries(new FormData(f))); f.reset(); } catch (x) { r.textContent = x.message; } k.disabled = false; }; }
const loggaIn = async d => { satt((await anrop('loggaIn', { familj: d.familj, losen: d.losen })).token); await hamta(); };
formular('#inform', loggaIn);
formular('#nyform', async d => { await anrop('skapaFamilj', { ...d, samtycke: true }); await loggaIn(d); });
formular('#bytform', async d => { await anrop('bytLosen', d); await loggaIn(d); });
$('#loggaut').onclick = async () => { await anrop('loggaUt', {}, ftoken).catch(() => {}); utloggad(); };
(async () => {
  if (!PORTALEN.api) { $('#inlogg').hidden = false; $('#inlogg').replaceChildren(el('h2', {}, 'Inte kopplad än'), el('p', {}, 'Skriv adressen till api.php på webbhotellet i filen js/config.js. Sedan kan du logga in här.')); return; }
  start = await hamtaStartspel().catch(() => []); if (!ftoken) return utloggad(); hamta().catch(e => { utloggad(); notis(e.message); });
})();
