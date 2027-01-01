// Delas av portalen och föräldrasidan: serveranrop, spelrutan och synkning av framsteg.
const $ = (s, r = document) => r.querySelector(s);
/** Skapar ett element. Text sätts alltid som text, aldrig som HTML. */
function el(tagg, egenskaper = {}, ...barn) {
  const e = document.createElement(tagg);
  for (const [k, v] of Object.entries(egenskaper)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v; else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...barn.flat().filter(b => b != null && b !== false)); return e;
}
/** Banbyggaren ligger bredvid api.php. Svaret inleds med blanksteg medan Claude tänker, det klarar JSON. */
async function bestallBana(text, bana, token) {
  let svar, j;
  try { svar = await fetch(PORTALEN.api.replace(/[^/]*$/, 'banor.php'), { method: 'POST', body: JSON.stringify({ text, bana, token }), signal: AbortSignal.timeout(180000) }); }
  catch { throw new PortalFel('Banbyggaren svarar inte. Försök igen om en stund, eller säg till en förälder.', 'nat'); } // också när banor.php saknas på servern
  try { j = JSON.parse(await svar.text()); } catch { throw new PortalFel('Servern svarade konstigt. Försök igen om en stund.'); }
  if (j.fel) throw new PortalFel(j.fel, j.typ, svar.status);
  return j;
}
/** Musikalbyggaren ligger också bredvid api.php. */
async function bestallMusikal(fraga, token) {
  let svar, j;
  try { svar = await fetch(PORTALEN.api.replace(/[^/]*$/, 'musikal.php'), { method: 'POST', body: JSON.stringify({ ...fraga, token }), signal: AbortSignal.timeout(290000) }); }
  catch { throw new PortalFel('Musikalbyggaren svarar inte. Försök igen om en stund, eller säg till en förälder.', 'nat'); } // också när musikal.php saknas på servern
  try { j = JSON.parse(await svar.text()); } catch { throw new PortalFel('Servern svarade konstigt. Försök igen om en stund.'); }
  if (j.fel) throw new PortalFel(j.fel, j.typ, svar.status);
  return j;
}
/** Rumsbyggaren i Underverkens gåtor ligger också bredvid api.php. */
async function bestallRum(fraga, token) {
  let svar, j;
  try { svar = await fetch(PORTALEN.api.replace(/[^/]*$/, 'rum.php'), { method: 'POST', body: JSON.stringify({ ...fraga, token }), signal: AbortSignal.timeout(180000) }); }
  catch { throw new PortalFel('Claude svarar inte just nu. Du kan bygga själv så länge, eller säga till en förälder.', 'nat'); } // också när rum.php saknas på servern
  try { j = JSON.parse(await svar.text()); } catch { throw new PortalFel('Servern svarade konstigt. Försök igen om en stund.'); }
  if (j.fel) throw new PortalFel(j.fel, j.typ, svar.status);
  return j;
}
/** Resultatlistor, skuggor och lopp med gemensam start. Ligger också bredvid api.php. */
async function tavlingen(fraga, token) {
  let svar, j;
  try { svar = await fetch(PORTALEN.api.replace(/[^/]*$/, 'tavla.php'), { method: 'POST', body: JSON.stringify({ ...fraga, token }), signal: AbortSignal.timeout(15000) }); j = await svar.json(); }
  catch { throw new PortalFel('Tävlingen svarar inte just nu.', 'nat'); } // också när tavla.php saknas på servern
  if (j.fel) throw new PortalFel(j.fel, j.typ, svar.status);
  return j;
}
/** Musikaler som en förälder har spärrat. Utan nät gäller det enheten vet sedan sist. */
async function hamtaSparrade(token) {
  const nyckel = 'sparrade.' + token.split('.').slice(0, 2).join('.');
  try { const s = await fetch(PORTALEN.api.replace(/[^/]*$/, 'musikal.php'), { method: 'POST', body: JSON.stringify({ gor: 'sparrade', token }), signal: AbortSignal.timeout(6000) }), j = await s.json(); if (s.ok && Array.isArray(j.sparrade)) { lager.spara(nyckel, j.sparrade); return j.sparrade; } } catch {}
  return lager.las(nyckel) || [];
}
/** Stora datafiler till startspel ligger bredvid api.php. Senaste versionen sparas på enheten, så att spelet också går att öppna utan nät. */
async function hamtaSpeldata(id, token) {
  const nyckel = `speldata/${id}`, hel = x => ({ ...x.data, extra: x.extra || [] }); let lada = null, sparad = null;
  try { lada = await caches.open('spelportal'); const s = await lada.match(nyckel); sparad = s ? await s.json() : null; } catch {}
  let svar, j;
  try { svar = await fetch(PORTALEN.api.replace(/[^/]*$/, 'speldata.php'), { method: 'POST', body: JSON.stringify({ spel: id, har: sparad?.v || '', token }), signal: AbortSignal.timeout(60000) }); j = await svar.json(); }
  catch { if (sparad) return hel(sparad); throw new PortalFel('Spelets data gick inte att hämta. Kontrollera nätet och försök igen.', 'nat'); }
  if (!svar.ok) { if (sparad && svar.status >= 500) return hel(sparad); throw new PortalFel(j.fel || 'Något gick fel.', j.typ, svar.status); }
  if (j.samma && sparad) return hel(sparad);
  try { await lada?.put(nyckel, new Response(JSON.stringify(j))); } catch {}
  return hel(j);
}
/** Låter webbhotellet göra färdigt sådant som väntar. */
function fyllSpeldata(token) { if (PORTALEN.api && token) fetch(PORTALEN.api.replace(/[^/]*$/, 'speldata.php'), { method: 'POST', body: JSON.stringify({ gor: 'fyll', token }), signal: AbortSignal.timeout(90000) }).catch(() => {}); }
class PortalFel extends Error { constructor(m, typ, kod) { super(m); this.typ = typ; this.kod = kod; } }
async function anrop(gor, data = {}, token = '') {
  let svar;
  try { svar = await fetch(PORTALEN.api, { method: 'POST', body: JSON.stringify({ ...data, gor, token }), signal: AbortSignal.timeout(20000) }); }
  catch { throw new PortalFel('Får ingen kontakt med servern. Kontrollera nätet och försök igen.', 'nat'); }
  let j; try { j = await svar.json(); } catch { throw new PortalFel('Servern svarade konstigt. Försök igen om en stund.', 'nat'); }
  if (!svar.ok) throw new PortalFel(j.fel || 'Något gick fel.', j.typ, svar.status);
  return j;
}
const lager = {
  las(k) { try { return JSON.parse(localStorage.getItem('spelportal.' + k)); } catch { return null; } },
  spara(k, v) { try { v == null ? localStorage.removeItem('spelportal.' + k) : localStorage.setItem('spelportal.' + k, JSON.stringify(v)); } catch {} },
};
async function hamtaStartspel() { const s = await fetch('spel/spel.json', { cache: 'no-cache' }); if (!s.ok) throw new PortalFel('Spellistan saknas.'); return s.json(); }
async function hamtaSpelfil(id) { const s = await fetch(`spel/${id}/index.html`); if (!s.ok) throw new PortalFel('Spelet gick inte att hämta.'); return s.text(); }

// ---------- Spelrutan ----------
// Varje spel körs i en låst ruta utan nät och utan tillgång till portalen. Enda vägen ut är postMessage nedan.
const SPELPOLICY = "default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src data: blob:; form-action 'none'; base-uri 'none'";
// musikal finns bara för spel med "musikalbygge": true och ger { svar, musikal }.
// byggRum finns bara för spel med "rumsbygge": true och ger { svar, rum }.
// byggBana finns bara för spel som har "banbygge": true i spel.json. Spelet skickar text och får tillbaka en banbeskrivning.
// tavla finns bara för startspel med "tavling": true. Spelet skickar en fråga till tavla.php och får svaret, eller ett fel med fältet typ.
// rorelse finns bara för startspel med "rorelse": true. Portalen läser sensorn och skickar vinklarna till spelet, eftersom Safari
// i iOS 26 aldrig ger rörelsedata till sidor i en ruta (bugs.webkit.org 302522). window.portal.rorelse(fn) ger 'ja', 'nej' eller 'saknas'.
/** Ber om sensorn och anropar fn vid varje mätning. Svarar med [svar, funktion som stänger av]. */
async function rorelsesensor(fn) {
  const D = window.DeviceOrientationEvent; let givet = false, klar; if (!D) return ['saknas', () => {}];
  if (D.requestPermission) { // iPhone och iPad: frågan får bara ställas efter ett tryck på portalens egen sida
    let svar; try { svar = await D.requestPermission(); } catch { svar = await fragaOmRorelse(D); }
    if (svar !== 'granted') return ['nej', () => {}];
  }
  const l = e => { if (e.alpha === null || e.beta === null) return; givet = true; klar?.(); fn({ alpha: e.alpha, beta: e.beta, gamma: e.gamma }); };
  addEventListener('deviceorientation', l); const av = () => removeEventListener('deviceorientation', l);
  await new Promise(ja => { klar = ja; setTimeout(ja, 2500); });
  return [givet ? 'ja' : 'saknas', av];
}
function fragaOmRorelse(D) {
  return new Promise(ja => {
    const d = el('dialog', {}, el('h2', {}, 'Vrid kartan med telefonen'), el('p', {}, 'Spelet behöver känna hur du vrider telefonen. Tryck på Fortsätt och svara sedan Tillåt.'));
    const stang = s => { d.close(); d.remove(); ja(s); };
    d.append(el('button', { className: 'knapp', onclick: () => D.requestPermission().then(stang, () => stang('denied')) }, 'Fortsätt'), ' ', el('button', { className: 'lank', onclick: () => stang('denied') }, 'Hoppa över'));
    d.oncancel = e => { e.preventDefault(); stang('denied'); }; document.body.append(d); d.showModal();
  });
}
function skapaSpelruta(plats, { html, titel, data = null, speldata = null, spara = () => {}, fel = () => {}, byggBana = null, byggRum = null, musikal = null, sparrade = null, tavla = null, rorelse = false }) {
  const js = v => JSON.stringify(v ?? null).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  const brygga = `<meta http-equiv="Content-Security-Policy" content="${SPELPOLICY}"><script>(()=>{const ut=m=>parent.postMessage(m,'*');window.portal={data:${js(data)},${speldata ? `speldata:${js(speldata)},` : ''}${sparrade ? `sparrade:${js(sparrade)},` : ''}spara(d){try{ut({portal:'spara',data:JSON.stringify(d)})}catch(e){}}};${byggBana ? "let nr=0;const svar=new Map();window.portal.byggBana=(text,bana)=>new Promise((ja,nej)=>{svar.set(++nr,[ja,nej]);ut({portal:'bana',nr,text:String(text).slice(0,600),bana:JSON.stringify(bana||null)})});addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.portal!=='banasvar')return;const s=svar.get(e.data.nr);if(!s)return;svar.delete(e.data.nr);e.data.fel?s[1](new Error(e.data.fel)):s[0](e.data.svar)});" : ''}${byggRum ? "let rnr=0;const rsvar=new Map();window.portal.byggRum=(text,rum,niva)=>new Promise((ja,nej)=>{rsvar.set(++rnr,[ja,nej]);ut({portal:'rum',nr:rnr,text:String(text).slice(0,600),niva:String(niva||''),rum:JSON.stringify(rum||null)})});addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.portal!=='rumsvar')return;const s=rsvar.get(e.data.nr);if(!s)return;rsvar.delete(e.data.nr);e.data.fel?s[1](new Error(e.data.fel)):s[0](e.data.svar)});" : ''}${tavla ? "let tnr=0;const tsvar=new Map();window.portal.tavla=f=>new Promise((ja,nej)=>{tsvar.set(++tnr,[ja,nej]);ut({portal:'tavla',nr:tnr,fraga:JSON.stringify(f||{})})});addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.portal!=='tavlasvar')return;const s=tsvar.get(e.data.nr);if(!s)return;tsvar.delete(e.data.nr);e.data.fel?s[1](Object.assign(new Error(e.data.fel),{typ:e.data.typ})):s[0](e.data.svar)});" : ''}${rorelse ? "let rfn=null,rja=null;window.portal.rorelse=fn=>new Promise(ja=>{rfn=fn;rja=ja;ut({portal:'rorelse'})});addEventListener('message',e=>{if(e.source!==parent||!e.data)return;if(e.data.portal==='lutning')rfn&&rfn(e.data);else if(e.data.portal==='rorelsesvar'&&rja){rja(e.data.svar);rja=null}});" : ''}${musikal ? "let mnr=0;const msvar=new Map();window.portal.musikal=(f,steg)=>new Promise((ja,nej)=>{const k=setTimeout(()=>steg&&steg(201),12000);msvar.set(++mnr,[ja,nej,k]);ut({portal:'musikal',nr:mnr,text:String(f.text).slice(0,800),sprak:f.sprak==='no'?'no':'sv',nuvarande:JSON.stringify(f.nuvarande||null),sid:String(f.sid||'')})});addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.portal!=='musikalsvar')return;const s=msvar.get(e.data.nr);if(!s)return;msvar.delete(e.data.nr);clearTimeout(s[2]);e.data.fel?s[1](Object.assign(new Error(e.data.fel),{visa:e.data.fel})):s[0](e.data.svar)});" : ''}let n=0;const f=t=>{if(n++<3)ut({portal:'fel',text:String(t).slice(0,300)})};addEventListener('error',e=>f((e.message||'Fel')+(e.lineno?' (rad '+e.lineno+')':'')));addEventListener('unhandledrejection',e=>f(e.reason&&e.reason.message||e.reason))})()<\/script>`;
  const start = html.match(/^\s*(?:<!doctype[^>]*>)?\s*(?:<html[^>]*>)?\s*(?:<head[^>]*>)?/i)[0];
  const ruta = el('iframe', { title: titel, className: 'spelruta' });
  ruta.setAttribute('sandbox', 'allow-scripts'); ruta.setAttribute('allow', 'autoplay; fullscreen; gamepad' + (rorelse ? '; accelerometer; gyroscope; magnetometer' : ''));
  let sensorAv = null, sensorFraga = null, stangd = false; const tillSpelet = m => ruta.contentWindow?.postMessage(m, '*');
  const lyssna = e => {
    if (e.source !== ruta.contentWindow || !e.data) return;
    if (e.data.portal === 'rorelse' && rorelse) {
      sensorAv?.(); sensorAv = null;
      sensorFraga ||= rorelsesensor(v => tillSpelet({ portal: 'lutning', ...v })).then(([svar, av]) => { if (stangd) av(); else { sensorAv = av; tillSpelet({ portal: 'rorelsesvar', svar }); ruta.focus(); } }).finally(() => { sensorFraga = null; });
    }
    if (e.data.portal === 'spara' && typeof e.data.data === 'string' && e.data.data.length < 60000) { try { const d = JSON.parse(e.data.data); if (d && typeof d === 'object') spara(d); } catch {} }
    if (e.data.portal === 'bana' && byggBana && typeof e.data.text === 'string' && typeof e.data.bana === 'string' && e.data.bana.length < 8000) {
      const nr = e.data.nr, svara = m => ruta.contentWindow?.postMessage({ portal: 'banasvar', nr, ...m }, '*'); let bana = null; try { bana = JSON.parse(e.data.bana); } catch {}
      byggBana(e.data.text.slice(0, 600), bana).then(svar => svara({ svar }), x => svara({ fel: x.message || 'Något gick fel.' }));
    }
    if (e.data.portal === 'rum' && byggRum && typeof e.data.text === 'string' && typeof e.data.rum === 'string' && e.data.rum.length < 16000) {
      const nr = e.data.nr, svara = m => ruta.contentWindow?.postMessage({ portal: 'rumsvar', nr, ...m }, '*'); let rum = null; try { rum = JSON.parse(e.data.rum); } catch {}
      byggRum({ text: e.data.text.slice(0, 600), niva: String(e.data.niva || '').slice(0, 10), rum }).then(svar => svara({ svar }), x => svara({ fel: x.message || 'Något gick fel.' }));
    }
    if (e.data.portal === 'tavla' && tavla && typeof e.data.fraga === 'string' && e.data.fraga.length < 55000) {
      const nr = e.data.nr, svara = m => ruta.contentWindow?.postMessage({ portal: 'tavlasvar', nr, ...m }, '*'); let f = null; try { f = JSON.parse(e.data.fraga); } catch {}
      if (objekt(f)) tavla(f).then(svar => svara({ svar }), x => svara({ fel: x.message || 'Något gick fel.', typ: x.typ || '' })); else svara({ fel: 'Fel format.' });
    }
    if (e.data.portal === 'musikal' && musikal && typeof e.data.text === 'string' && typeof e.data.nuvarande === 'string' && e.data.nuvarande.length < 30000) {
      const nr = e.data.nr, svara = m => ruta.contentWindow?.postMessage({ portal: 'musikalsvar', nr, ...m }, '*'); let nuvarande = null; try { nuvarande = JSON.parse(e.data.nuvarande); } catch {}
      musikal({ text: e.data.text.slice(0, 800), sprak: e.data.sprak === 'no' ? 'no' : 'sv', nuvarande, musikal: String(e.data.sid || '').slice(0, 20) }).then(svar => svara({ svar }), x => svara({ fel: x.message || 'Något gick fel.' }));
    }
    if (e.data.portal === 'fel') fel(String(e.data.text).slice(0, 300));
  };
  addEventListener('message', lyssna);
  ruta.addEventListener('load', () => ruta.focus());
  ruta.srcdoc = start + brygga + html.slice(start.length);
  plats.replaceChildren(ruta);
  return { ruta, stang() { stangd = true; sensorAv?.(); removeEventListener('message', lyssna); ruta.remove(); } };
}

// ---------- Framsteg på flera enheter ----------
const lika = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const objekt = v => v && typeof v === 'object' && !Array.isArray(v);
/** Lägger det som ändrats sedan bas (min mot bas) ovanpå serverns data. Reglerna per fält finns i spel.json. */
function slaIhop(bas, min, deras, regler = {}) {
  if (!objekt(deras)) return min;
  bas = objekt(bas) ? bas : {}; const ut = {};
  for (const k of new Set([...Object.keys(deras), ...Object.keys(min)])) ut[k] = falt(bas[k], min[k], deras[k], regler[k]);
  return ut;
}
function falt(b, m, d, regel) {
  if (m === undefined) return d; if (d === undefined) return m;
  if (regel === 'skillnad' || regel === 'lagst' || regel === 'hogst') {
    if (objekt(m) && objekt(d)) { const ut = {}; for (const k of new Set([...Object.keys(m), ...Object.keys(d)])) ut[k] = falt(b?.[k], m[k], d[k], regel); return ut; }
    if (Array.isArray(m) && Array.isArray(d)) return Array.from({ length: Math.max(m.length, d.length) }, (_, i) => falt(b?.[i], m[i], d[i], regel));
    if (typeof m !== 'number') return d; if (typeof d !== 'number') return m;
    return regel === 'skillnad' ? d + m - (typeof b === 'number' ? b : 0) : regel === 'lagst' ? Math.min(m, d) : Math.max(m, d);
  }
  if (regel === 'pernyckel' && objekt(m) && objekt(d)) { // t.ex. egna banor: varje post för sig, och borttaget förblir borttaget
    const ut = {}; b = objekt(b) ? b : {};
    for (const k of new Set([...Object.keys(d), ...Object.keys(m)])) {
      if (k in m && k in d) ut[k] = lika(m[k], b[k]) ? d[k] : m[k];
      else if (k in m ? !(k in b) || !lika(m[k], b[k]) : !(k in b) || !lika(d[k], b[k])) ut[k] = k in m ? m[k] : d[k];
    }
    return ut;
  }
  if (regel === 'union' && Array.isArray(m) && Array.isArray(d)) return [...new Set([...d, ...m])];
  if (regel === 'eller') return !!(m || d);
  return lika(m, b) ? d : m; // senast ändrad gäller
}
/** Framsteg för ett spel. bas = vad spelet kände till vid senaste synk, server = det som ligger på servern. */
class Framsteg {
  constructor(id, regler, token) { this.id = id; this.regler = regler; this.token = token; this.nyckel = `data.${token ? token.split('.')[1] : 'test'}.${id}`; this.x = lager.las(this.nyckel) || { bas: null, nu: null, server: null, rev: 0, vantar: false }; this.jobb = null; }
  async oppna() {
    if (this.token) try {
      const s = await anrop('hamtaData', { spel: this.id }, this.token); this.x.server = s.data ? JSON.parse(s.data) : null; this.x.rev = s.rev;
      if (this.x.vantar) await this.skicka(); if (!this.x.vantar) this.x.bas = this.x.nu = this.x.server;
    } catch (e) { if (e.typ === 'token') throw e; }
    lager.spara(this.nyckel, this.x); return this.x.nu;
  }
  spara(d) { this.x.nu = d; this.x.vantar = true; lager.spara(this.nyckel, this.x); clearTimeout(this.vila); this.vila = setTimeout(() => this.skicka(), 400); }
  skicka() { clearTimeout(this.vila); return this.jobb = (this.jobb || Promise.resolve()).then(() => this._skicka()).catch(() => {}); }
  async _skicka() {
    const x = this.x; if (!this.token || !x.vantar) return;
    for (let i = 0; i < 4; i++) {
      const nu = x.nu, hel = slaIhop(x.bas, nu, x.server, this.regler);
      const s = await anrop('sparaData', { spel: this.id, rev: x.rev, data: JSON.stringify(hel) }, this.token);
      if (s.konflikt) { x.server = s.data ? JSON.parse(s.data) : null; x.rev = s.rev; continue; }
      x.server = hel; x.rev = s.rev; x.bas = nu; x.vantar = !lika(nu, x.nu); lager.spara(this.nyckel, x); if (!x.vantar) return;
    }
  }
}
