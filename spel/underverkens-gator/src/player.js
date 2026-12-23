'use strict';
/* ================= Spelaren och sparningen =================
   Portalen har en spelare per barn, och sparar allt som ligger i player. Inget sparas i webbläsaren. */
const tom = () => ({v:1, avatar:null, niva:'lag', oppet:{lag:0, mellan:0}, framsteg:{}, stats:{}, sett:[], ljud:true, rum:{}, rumstjarnor:{}});
const objekt = v => v && typeof v === 'object' && !Array.isArray(v);
let player = tom();
{ const d = window.portal && window.portal.data;
  if(objekt(d)) for(const [k,v] of Object.entries(player)) if(d[k] !== undefined && (Array.isArray(v) ? Array.isArray(d[k]) : objekt(v) ? objekt(d[k]) : v === null || typeof d[k] === typeof v)) player[k] = d[k]; }
const store = {get sound(){ return player.ljud; }, set sound(v){ player.ljud = v; }};
let vila = null;
function saveStore(){ clearTimeout(vila); vila = null; try{ window.portal && window.portal.spara(player); }catch(e){} }
function saveSnart(){ if(!vila) vila = setTimeout(saveStore, 4000); }
document.addEventListener('visibilitychange', () => { if(document.hidden && vila) saveStore(); });

function valjNiva(n){ player.niva = VARLDAR[n] ? n : 'lag'; WORLDS = VARLDAR[player.niva]; OVN = player.niva === 'lag' ? OVN_LAG : OVN_MELLAN; }
valjNiva(player.niva);
function prog(wi){
  const id = WORLDS[wi].key, p = player.framsteg[id] = player.framsteg[id] || {done:0, stars:[]};
  if(!Array.isArray(p.stars)) p.stars = [];
  return p;
}
const roomCount = wi => WORLDS[wi].rooms.length;
const worldDone = wi => prog(wi).done >= roomCount(wi);
const worldOpen = wi => wi === 0 || (player.oppet[player.niva]||0) >= wi || worldDone(wi-1);
const totalStars = () => sum(Object.values(player.framsteg).map(p => sum((p.stars||[]).map(Number)))) + sum(Object.values(player.rumstjarnor));
function curWorld(){ let w = 0; WORLDS.forEach((_,i) => { if(worldOpen(i)) w = i; }); return w; }
function record(skill, ok){
  if(!skill || !SKILLS[skill]) return;
  const s = player.stats[skill] = player.stats[skill] || {n:0, ok:0};
  s.n++; if(ok) s.ok++;
  saveSnart();
}
function starsHtml(n, max=3){ return '<span class="stars">' + repeat(max, i => i<n ? '★' : '<span class="off">★</span>').join('') + '</span>'; }
function setTheme(t){ document.body.className = t; scrollTo(0,0); }
function topbar(left){
  return `<div class="top">${left||''}<div class="grow"></div>
    ${player.avatar === null ? '' : `<span class="chip">${avatarSVG(player.avatar,44)}<span class="stars">★</span>${totalStars()}</span>`}
    <button class="btn secondary small" id="snd">${store.sound===false ? 'Ljud av' : 'Ljud på'}</button></div>`;
}
function wireTop(){
  const b = document.getElementById('snd');
  if(b) b.onclick = () => { store.sound = !store.sound; saveStore(); b.textContent = store.sound ? 'Ljud på' : 'Ljud av'; sfx.click(); };
}
function overlay(html){
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(ov); return ov;
}
/* En fråga med två knappar. Ger true eller false. */
function fraga(rubrik, text, ja, nej='Avbryt'){
  return new Promise(klar => {
    const ov = overlay(`<h2>${esc(rubrik)}</h2><p class="dtext">${esc(text)}</p><div class="btns">${nej ? `<button class="btn secondary" id="nej">${nej}</button>` : ''}<button class="btn" id="ja">${ja}</button></div>`), kh = keyHandler;
    const slut = v => { ov.remove(); keyHandler = kh; klar(v); };
    ov.querySelector('#ja').onclick = () => slut(true); if(nej) ov.querySelector('#nej').onclick = () => slut(false);
    ov.querySelector(nej ? '#nej' : '#ja').focus(); keyHandler = e => { if(e.key === 'Escape') slut(false); };
  });
}
