'use strict';
/* =====================================================================
   MINA RUM – matterum som spelaren bygger själv eller tillsammans med Claude.
   Ett rum är bara data: {namn, intro, plats, uppg:[{typ, antal} eller {saga, tal, svar, tips, antal}]}.
   Svaret på en räknesaga räknas alltid ut här, av uträkningen i svar. Det skrivs aldrig in som ett tal.
   ===================================================================== */
const MAX_RUM = 12, MAX_UPPG = 20;

/* Räknar ut + − · / och parenteser. Ger NaN om något är fel. Kör aldrig texten som kod. */
function rakna(s, tal={}){
  s = String(s).replace(/\s/g,'').replace(/[×·xX]/g,'*').replace(/[:÷]/g,'/').replace(/[−–]/g,'-').replace(/,/g,'.');
  let i = 0;
  const summa = () => { let v = term(); while(s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + term() : v - term(); return v; };
  const term = () => { let v = del(); while(s[i] === '*' || s[i] === '/') v = s[i++] === '*' ? v * del() : v / del(); return v; };
  const del = () => {
    if(s[i] === '-'){ i++; return -del(); }
    if(s[i] === '('){ i++; const v = summa(); if(s[i++] !== ')') return NaN; return v; }
    const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if(m){ i += m[0].length; return +m[0]; }
    if(/[a-f]/.test(s[i]||'') && s[i] in tal) return tal[s[i++]];
    return NaN;
  };
  const v = summa();
  return s && i === s.length && Number.isFinite(v) ? v : NaN;
}
const visaUtr = (svar, tal={}) => esc(svar).replace(/\b[a-f]\b/g, b => b in tal ? N(tal[b]) : b).replace(/\*/g,' · ').replace(/[-−]/g,' − ').replace(/\+/g,' + ').replace(/\//g,' / ').replace(/\s+/g,' ');
/* Väljer tal till en räknesaga så att svaret blir ett helt tal, annars högst två decimaler. null = det går inte. */
function dra(u){
  let bra = null;
  for(let k = 0; k < 300; k++){
    const tal = {}; for(const [b,[lo,hi]] of Object.entries(u.tal || {})) tal[b] = rnd(lo,hi);
    const v = rakna(u.svar, tal);
    if(!Number.isFinite(v) || v < 0 || v > 9999999) continue;
    if(Math.abs(v - Math.round(v)) < 1e-9) return {tal, v:Math.round(v)};
    if(!bra && Math.abs(v*100 - Math.round(v*100)) < 1e-7) bra = {tal, v:Math.round(v*100)/100};
    if(!Object.keys(tal).length) break;
  }
  return bra;
}
function sagouppgift(u){
  const d = dra(u); if(!d) return null;
  const fyll = s => esc(s).replace(/\{([a-f])\}/g, (_,b) => b in d.tal ? N(d.tal[b]) : '').replace(/\n/g,'<br>');
  return U(story(fyll(u.saga)), d.v, (u.tips ? P(fyll(u.tips)) : P('Vad vet du? Vad ska du ta reda på?')) + P(`Räkna: ${visaUtr(u.svar, d.tal)}`), null);
}
/* Släpper bara igenom kända fält med rimliga värden. null = rummet går inte att använda. */
function kollaRum(r){
  if(!objekt(r) || !Array.isArray(r.uppg)) return null;
  const s = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g,'').trim().slice(0,n) : '', antal = (v, n) => Math.max(1, Math.min(n, Math.round(+v) || 1));
  const uppg = []; let kvar = MAX_UPPG;
  for(const u of r.uppg.slice(0,14)){
    if(!objekt(u) || kvar < 1) continue; let ny = null;
    if(typeof u.typ === 'string' && Object.hasOwn(KATALOG, u.typ)) ny = {typ:u.typ, antal:Math.min(kvar, antal(u.antal,10))};
    else if(typeof u.saga === 'string'){
      const tal = {};
      if(objekt(u.tal)) for(const [b,v] of Object.entries(u.tal)) if(/^[a-f]$/.test(b) && Array.isArray(v) && v.length === 2 && v.every(x => Number.isInteger(x) && x >= 0 && x <= 100000) && v[0] <= v[1]) tal[b] = [v[0],v[1]];
      ny = {saga:s(u.saga,400), tal, svar:s(u.svar,60), tips:s(u.tips,160), antal:Math.min(kvar, Object.keys(tal).length ? antal(u.antal,5) : 1)};
      const okanda = [...(ny.saga + ny.tips).matchAll(/\{([^}]*)\}/g)].some(m => !(m[1] in tal));
      if(ny.saga.length < 5 || okanda || !dra(ny)) ny = null;
    }
    if(ny){ uppg.push(ny); kvar -= ny.antal; }
  }
  return uppg.length ? {namn:s(r.namn,28) || 'Mitt rum', intro:s(r.intro,120), plats:Math.max(0, Math.min(6, Math.round(+r.plats) || 0)), uppg} : null;
}
const IKON = {antal:'count', pm10:'plus', pm20:'plus', tiokompisar:'eq', former:'shapes', lage:'pos', dubbelt:'half', tid:'clock', likhet:'eq', monster:'seq', problem:'story', pos100:'pv', huvud100:'pm', pengar:'coin', diagram:'chart', slump:'dice', ganger:'times', symmetri:'mirror', kroppar:'solids', brak:'frac', pos1000:'pv', division:'div', matning:'ruler', huvud1000:'pm', skriftlig:'written', skala:'grow', rimlighet:'est',
  stora:'stort', huvud:'pm', upps:'written', ganger46:'times', tio:'times', gangerstor:'times', divstor:'div', prio:'prio', neg:'neg', dec:'dec', brak46:'frac', procent:'proc', ekv:'xyz', foljd:'seq', area:'grow', vinkel:'vinkel', enhet:'unit', skala46:'grow', tid46:'clock', lage46:'chart', chans:'dice', diagram46:'chart', koord:'koord', fart:'fart', problem46:'story'};
const rumsikon = r => { const u = [...r.uppg].sort((a,b) => b.antal - a.antal)[0]; return u && u.typ ? IKON[KATALOG[u.typ].skill] : 'story'; };
const rumsantal = r => sum(r.uppg.map(u => u.antal));
const mittRum = id => Object.hasOwn(player.rum, id) ? kollaRum(player.rum[id]) : null;
const minaRum = () => Object.keys(player.rum).map(id => [id, mittRum(id), +player.rum[id].tid || 0]).filter(x => x[1]).sort((a,b) => a[2] - b[2]);
const fullt = () => minaRum().length >= MAX_RUM;
function sparaRum(r, id){
  const ny = !id || !Object.hasOwn(player.rum, id);
  if(ny && fullt()) return '';
  id = ny ? 'r' + Date.now().toString(36) + rnd(100,999) : id;
  player.rum = {...player.rum, [id]:{...r, tid:ny ? Date.now() : player.rum[id].tid || Date.now()}}; saveStore(); return id;
}
function rumsuppgifter(r){
  const l = r.uppg.flatMap(u => repeat(u.antal, () => u));
  return shuffle(utan(i => l[i].typ ? uppgift(l[i].typ) : sagouppgift(l[i]), l.length));
}

/* ================= Skärm: mina rum ================= */
const kanChatta = () => !!(window.portal && window.portal.byggRum);
function showMina(){
  setTheme('w6 egna');
  const l = minaRum(), full = l.length >= MAX_RUM;
  app.innerHTML = topbar('<button class="btn secondary small" id="back">← Kartan</button>') + `<div class="panel">
    <h2 class="center">Mina rum</h2>
    <p class="center lead">${l.length ? (full ? `Du har ${MAX_RUM} rum. Ta bort ett om du vill bygga ett nytt.` : 'Spela dina rum eller bygg ett nytt.') : 'Här bygger du egna matterum. Välj uppgifter eller hitta på räknesagor.'}</p>
    ${full ? '' : `<div class="byggval">
      <button class="pitem stor" id="nytt">${roomIcon('dumbbell',44)}Bygg själv<small>Välj uppgifter och skriv räknesagor</small></button>
      ${kanChatta() ? `<button class="pitem stor" id="chatt">${roomIcon('story',44)}Bygg med Claude<small>Berätta vad rummet ska handla om</small></button>` : ''}</div>`}
    ${l.length ? `<div class="rooms mina">${l.map(([id,r]) => `<div class="mitt"><button class="room-tile done" data-id="${id}">${roomIcon(rumsikon(r),48)}<span>${esc(r.namn)}</span>${starsHtml(player.rumstjarnor[id]||0)}</button><button class="btn secondary small" data-andra="${id}">Ändra</button></div>`).join('')}</div>` : ''}</div>`;
  wireTop();
  document.getElementById('back').onclick = () => showMap(curWorld());
  const nytt = document.getElementById('nytt'), ch = document.getElementById('chatt');
  if(nytt) nytt.onclick = () => { sfx.click(); showBygg(); };
  if(ch) ch.onclick = () => { sfx.click(); showChatt(); };
  app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { sfx.click(); spelaEget(mittRum(b.dataset.id), b.dataset.id); });
  app.querySelectorAll('[data-andra]').forEach(b => b.onclick = () => { sfx.click(); showBygg(mittRum(b.dataset.andra), b.dataset.andra); });
  keyHandler = e => { if(e.key === 'Escape') showMap(curWorld()); };
}
/* Utan id är det en provspelning, och då sparas inga stjärnor. */
function spelaEget(r, id, tillbaka=showMina){
  setTheme('w'+r.plats);
  app.innerHTML = topbar(`<button class="btn secondary small" id="back">← Tillbaka</button>`) + `<div class="panel">
    <div class="roomhead">${roomIcon(rumsikon(r),60)}<div><div class="roomnum">${id ? 'Mina rum' : 'Provspelning'}</div><h2>${esc(r.namn)}</h2></div></div>
    ${r.intro ? `<p class="intro">${esc(r.intro)}</p>` : ''}<div class="stage" id="stage"></div></div>`;
  wireTop(); document.getElementById('back').onclick = tillbaka;
  runQuiz(document.getElementById('stage'), rumsuppgifter(r), stars => {
    if(id){ player.rumstjarnor[id] = Math.max(player.rumstjarnor[id]||0, stars); saveStore(); }
    sfx.win();
    const ov = overlay(`${avatarSVG(player.avatar,110)}<h2>${id ? 'Du klarade rummet!' : 'Rummet fungerar!'}</h2><div class="bigstars">${repeat(3, i => i<stars ? '★' : '<span class="off">★</span>').join('')}</div>
      <div class="btns"><button class="btn secondary" id="igen">Spela igen</button><button class="btn" id="klar">Klar</button></div>`);
    ov.querySelector('#igen').onclick = () => { ov.remove(); spelaEget(r, id, tillbaka); };
    ov.querySelector('#klar').onclick = () => { ov.remove(); tillbaka(); };
    ov.querySelector('#klar').focus(); keyHandler = e => { if(e.key === 'Escape'){ ov.remove(); tillbaka(); } };
  }, tillbaka, false);
}

/* ================= Skärm: byggverktyget ================= */
function showBygg(rum, id){
  const u = rum ? JSON.parse(JSON.stringify(rum)) : {namn:'', intro:'', plats:curWorld(), uppg:[]};
  let niva = player.niva, saga = null, andrat = false;   // saga = räknesagan som skrivs just nu: {i, saga, svar, tips}
  const ut = async () => { if(!andrat || await fraga('Lämna utan att spara?', 'Dina ändringar i rummet försvinner.', 'Lämna', 'Fortsätt bygga')) showMina(); };
  const klart = () => kollaRum({...u, namn:u.namn.trim() || 'Mitt rum'});
  function rita(){
    const y = scrollY; setTheme('w'+u.plats); const n = rumsantal(u);
    app.innerHTML = topbar('<button class="btn secondary small" id="back">← Mina rum</button>') + `<div class="panel bygg">
      <h2>${id ? 'Ändra rummet' : 'Bygg ett rum'}</h2>
      <label class="lbl" for="rnamn">Vad heter rummet?</label><input class="tin" id="rnamn" maxlength="28" autocomplete="off" placeholder="Till exempel Drakens grotta" value="${esc(u.namn)}">
      <label class="lbl" for="rintro">Vad ska stå vid dörren? (behövs inte)</label><input class="tin" id="rintro" maxlength="120" autocomplete="off" placeholder="Till exempel Räkna rätt, annars vaknar draken!" value="${esc(u.intro)}">
      <div class="lbl" id="pl">Var ligger rummet?</div><div class="wbtns" role="group" aria-labelledby="pl">${WORLDS.map((w,i) => `<button data-plats="${i}" class="${i === u.plats ? 'on' : ''}" aria-pressed="${i === u.plats}">${w.short}</button>`).join('')}</div>
      <div class="lbl">Uppgifter i rummet: ${n} av högst ${MAX_UPPG}</div>
      ${u.uppg.length ? `<ul class="valda">${u.uppg.map((x,i) => `<li><span>${x.typ ? esc(KATALOG[x.typ].name) : `<button class="lank" data-saga="${i}">Räknesaga: ${esc(x.saga.slice(0,60))}${x.saga.length > 60 ? '…' : ''}</button>`}</span><span class="raknare"><button data-min="${i}" aria-label="Färre">−</button><b>${x.antal}</b><button data-plus="${i}" aria-label="Fler" ${n >= MAX_UPPG || x.antal >= (x.typ ? 10 : 5) || (!x.typ && !Object.keys(x.tal||{}).length) ? 'disabled' : ''}>+</button></span></li>`).join('')}</ul>` : '<p class="note">Rummet är tomt. Tryck på det du vill ha med här nedanför.</p>'}
      ${saga ? `<div class="sagoruta"><h3>${saga.i === undefined ? 'Skriv en räknesaga' : 'Ändra räknesagan'}</h3>
        <label class="lbl" for="stext">Berättelsen och frågan</label><textarea class="tin" id="stext" rows="4" maxlength="400" placeholder="En drake har 7 ägg. Hon lägger 5 till. Hur många ägg har hon?">${esc(saga.saga)}</textarea>
        <label class="lbl" for="ssvar">Hur räknar man ut svaret?</label><input class="tin" id="ssvar" maxlength="60" autocomplete="off" autocapitalize="off" placeholder="7 + 5" value="${esc(saga.svar)}">
        <p class="note" id="sres" aria-live="polite"></p>${Object.keys(saga.tal||{}).length ? `<p class="note">Bokstäver som {a} byts mot nya tal varje gång: ${Object.entries(saga.tal).map(([b,[x,y]]) => `${b} är ${N(x)} till ${N(y)}`).join(', ')}.</p>` : ''}
        <label class="lbl" for="stips">En ledtråd (behövs inte)</label><input class="tin" id="stips" maxlength="160" autocomplete="off" value="${esc(saga.tips)}">
        <div class="tools"><button class="btn secondary small" id="savbryt">Avbryt</button><button class="btn small" id="slagg">${saga.i === undefined ? 'Lägg till' : 'Klart'}</button></div></div>`
      : `<div class="lagg"><button class="btn small" id="nysaga" ${n >= MAX_UPPG ? 'disabled' : ''}>Skriv en räknesaga</button><div class="wbtns">${Object.entries(NIVA).map(([k,t]) => `<button data-niva="${k}" class="${k === niva ? 'on' : ''}" aria-pressed="${k === niva}">${t}</button>`).join('')}</div></div>
      ${Object.entries(AREAS).map(([a,namn]) => { const l = (niva === 'lag' ? OVN_LAG : OVN_MELLAN).filter(o => SKILLS[o.skill][0] === a); return l.length ? `<h3>${namn}</h3><div class="practice">${l.map(o => { const v = u.uppg.find(x => x.typ === o.id); return `<button class="pitem ${v ? 'vald' : ''}" data-typ="${o.id}" ${n >= MAX_UPPG && !v ? 'disabled' : ''}>${o.name}${v ? `<small>${v.antal} valda</small>` : ''}</button>`; }).join('')}</div>` : ''; }).join('')}`}
      <div class="spararad">${id ? '<button class="btn secondary small" id="bort">Ta bort rummet</button>' : ''}<button class="btn secondary small" id="prova" ${n ? '' : 'disabled'}>Provspela</button><button class="btn small" id="spara" ${n ? '' : 'disabled'}>Spara rummet</button></div></div>`;
    wireTop(); scrollTo(0, y);
    const f = i => document.getElementById(i), alla = (s, g) => app.querySelectorAll(s).forEach(b => b.onclick = () => { sfx.click(); g(b); });
    f('back').onclick = ut;
    f('rnamn').oninput = e => { u.namn = e.target.value; andrat = true; }; f('rintro').oninput = e => { u.intro = e.target.value; andrat = true; };
    const om = () => { andrat = true; rita(); };
    alla('[data-plats]', b => { u.plats = +b.dataset.plats; om(); }); alla('[data-niva]', b => { niva = b.dataset.niva; rita(); });
    alla('[data-typ]', b => { const v = u.uppg.find(x => x.typ === b.dataset.typ), n = MAX_UPPG - rumsantal(u); if(v){ if(n > 0 && v.antal < 10) v.antal++; } else u.uppg.push({typ:b.dataset.typ, antal:Math.min(3,n)}); om(); const nu = app.querySelector(`[data-typ="${b.dataset.typ}"]`); if(nu) nu.focus({preventScroll:true}); });
    alla('[data-plus]', b => { u.uppg[+b.dataset.plus].antal++; om(); });
    alla('[data-min]', b => { const i = +b.dataset.min; if(--u.uppg[i].antal < 1) u.uppg.splice(i,1); om(); });
    alla('[data-saga]', b => { const i = +b.dataset.saga; saga = {tips:'', ...u.uppg[i], i}; rita(); f('stext').focus(); });
    if(f('nysaga')) f('nysaga').onclick = () => { saga = {saga:'', svar:'', tips:'', tal:{}, antal:1}; rita(); f('stext').focus(); };
    if(saga){
      const las = () => { saga.saga = f('stext').value; saga.svar = f('ssvar').value; saga.tips = f('stips').value;
        const d = saga.svar.trim() ? dra(saga) : null; f('sres').classList.remove('fel'); f('sres').textContent = !saga.svar.trim() ? 'Skriv uträkningen, så räknar spelet ut svaret.' : d ? (Object.keys(d.tal).length ? `Till exempel ${visaUtr(saga.svar, d.tal)} = ${N(d.v)}` : `Svaret blir ${N(d.v)}.`) : 'Det går inte att räkna ut. Använd siffror och + − * / . Svaret får inte bli mindre än 0 eller ha fler än två decimaler.'; };
      ['stext','ssvar','stips'].forEach(i => f(i).oninput = las); las();
      f('savbryt').onclick = () => { saga = null; rita(); };
      f('slagg').onclick = () => {
        las(); const {i, ...x} = saga, ok = kollaRum({uppg:[x]});
        if(!ok){ f('sres').textContent = saga.saga.trim().length < 5 ? 'Skriv berättelsen först.' : /[{}]/.test(saga.saga + saga.tips) && dra(x) ? 'Bara bokstäver som har egna tal får stå inom { }.' : 'Uträkningen går inte att räkna ut än. Skriv till exempel 7 + 5.'; f('sres').classList.add('fel'); sfx.bad(); return; }
        if(i === undefined) u.uppg.push(ok.uppg[0]); else u.uppg[i] = {...ok.uppg[0], antal:x.antal}; saga = null; sfx.ok(); om();
      };
    }
    f('prova').onclick = () => { const r = klart(); if(r) spelaEget(r, null, () => { rita(); keyHandler = tang; }); };
    f('spara').onclick = () => { const r = klart(); if(!r) return; if(!sparaRum(r, id)){ fraga('Det är fullt', `Du har redan ${MAX_RUM} rum. Ta bort ett först.`, 'Okej', ''); return; } sfx.win(); showMina(); };
    if(f('bort')) f('bort').onclick = async () => { if(await fraga(`Ta bort ${u.namn || 'rummet'}?`, 'Rummet och dina stjärnor i det försvinner.', 'Ta bort')){ const {[id]:_, ...kvar} = player.rum; player.rum = kvar; saveStore(); showMina(); } };
  }
  const tang = e => { if(e.key === 'Escape') ut(); };
  rita(); scrollTo(0,0); keyHandler = tang;
}

/* ================= Skärm: bygg med Claude ================= */
const chatt = {rader:[], rum:null, id:'', vantar:false};
function showChatt(){
  setTheme('w6 egna');
  if(!chatt.rader.length) chatt.rader.push({vem:'claude', text:'Hej! Jag är Claude, en AI. Berätta vad ditt matterum ska handla om, så bygger jag det. Du kan skriva vad du vill träna på och vilken årskurs det ska vara för.'});
  if(chatt.id && !mittRum(chatt.id)){ chatt.id = ''; chatt.rum = null; }
  const r = chatt.rum;
  app.innerHTML = topbar('<button class="btn secondary small" id="back">← Mina rum</button>') + `<div class="panel">
    <h2>Bygg med Claude</h2><div class="prat" id="prat" role="log">${chatt.rader.map(x => `<div class="bubbla ${x.vem}">${esc(x.text).replace(/\n/g,'<br>')}</div>`).join('')}${chatt.vantar ? '<div class="bubbla claude vantar">Jag bygger. Det tar ungefär en halv minut …</div>' : ''}</div>
    ${r && !chatt.vantar ? `<div class="kort"><div class="roomhead">${roomIcon(rumsikon(r),52)}<div><h3>${esc(r.namn)}</h3><div class="note">${[...r.uppg.filter(u => u.typ).map(u => `${esc(KATALOG[u.typ].name)}: ${u.antal}`), ...(r.uppg.some(u => !u.typ) ? [`Räknesagor: ${sum(r.uppg.filter(u => !u.typ).map(u => u.antal))}`] : [])].join('. ')}.</div></div></div><p class="note">${chatt.id ? 'Rummet är sparat bland dina rum.' : 'Du har fullt med rum. Ta bort ett, så går det här att spara.'}</p><div class="tools"><button class="btn secondary small" id="ny">Börja på ett nytt</button><button class="btn" id="spela">Spela rummet</button></div></div>` : ''}
    ${r || chatt.rader.length > 1 ? '' : `<div class="forslag">${['En drakgrotta med gångertabellerna','Ett bageri där man räknar med bråk','En rymdresa med svåra problem för åk 6'].map(t => `<button class="pitem" data-t="${t}">${t}</button>`).join('')}</div>`}
    <div class="skriv"><textarea class="tin" id="ctext" rows="2" maxlength="600" aria-label="Skriv till Claude" placeholder="${r ? 'Vad vill du ändra?' : 'Beskriv ditt rum'}" ${chatt.vantar ? 'disabled' : ''}></textarea><button class="btn" id="skicka" ${chatt.vantar ? 'disabled' : ''}>Skicka</button></div></div>`;
  wireTop(); const f = i => document.getElementById(i);
  f('back').onclick = showMina;
  f('prat').scrollTop = 1e6;
  const skicka = async t => {
    t = t.trim(); if(t.length < 2 || chatt.vantar) return;
    chatt.rader.push({vem:'barn', text:t}); chatt.vantar = true; showChatt();
    try{
      const s = await window.portal.byggRum(t, chatt.rum, player.niva === 'lag' ? 'Åk 1–3' : 'Åk 4–6'), rum = s && s.rum ? kollaRum(s.rum) : null;
      chatt.rader.push({vem:'claude', text:s && s.rum && !rum ? 'Rummet blev inte riktigt färdigt. Prova att be om samma sak igen.' : String(s && s.svar || 'Klart!')});
      if(rum){ chatt.rum = rum; chatt.id = sparaRum(rum, chatt.id); }
    }catch(e){ chatt.rader.push({vem:'claude', text:e && e.message || 'Något gick fel. Försök igen om en stund.'}); }
    chatt.vantar = false; if(f('prat') && document.body.contains(f('prat'))) showChatt();
  };
  f('skicka').onclick = () => skicka(f('ctext').value);
  f('ctext').onkeydown = e => { if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); skicka(f('ctext').value); } };
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => skicka(b.dataset.t));
  if(f('spela')) f('spela').onclick = () => spelaEget(chatt.rum, chatt.id || null, showChatt);
  if(f('ny')) f('ny').onclick = () => { chatt.rum = null; chatt.id = ''; chatt.rader = []; showChatt(); };
  keyHandler = e => { if(e.key === 'Escape') showMina(); };
}
