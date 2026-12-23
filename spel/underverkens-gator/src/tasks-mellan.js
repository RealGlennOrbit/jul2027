'use strict';
/* ================= Uppgifter för åk 4–6 =================
   Varje funktion ger en uppgift: {prompt, answer, hint, skill}. Svaret skrivs med knappsatsen,
   utom när mcOnly är satt, då finns svarsalternativ. Nivån v är 1 (lättast) till 3. */
const rund = x => Math.round(x*1000)/1000;
/* Svenskt talformat: decimalkomma, riktigt minustecken och mellanrum mellan tusental från 10 000. */
function N(x){
  if(typeof x !== 'number') return x;
  const [h, d] = String(Math.abs(rund(x))).split('.');
  return (x < 0 ? '−' : '') + (h.length > 4 ? h.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : h) + (d ? ',' + d : '');
}
const PAR = x => x < 0 ? `(${N(x)})` : N(x);
const P = s => `<p>${s}</p>`;
const ask = s => `<p class="ask">${s}</p>`;
const story = s => `<div class="story">${s}</div>`;
const br = (a,b) => fracHTML(`${a}/${b}`);
const gcd = (a,b) => b ? gcd(b, a%b) : a;
const U = (prompt, answer, hint, skill, x={}) => sk({prompt, answer:typeof answer === 'number' ? rund(answer) : answer, hint, options:[answer], kp:true, ...x}, skill);
const V = (prompt, answer, fel, hint, skill, x={}) => sk({prompt, answer, hint, mcOnly:true, options:shuffle([answer, ...shuffle([...new Set(fel)].filter(f => f !== answer)).slice(0,3)]), ...x}, skill);
const tal = s => `<div class="eq mid">${s}</div>`;

/* ----- Tal ----- */
const PLATS = ['ental','tiotal','hundratal','tusental','tiotusental','hundratusental'];
function mPos(v=1){
  const len = v === 1 ? 4 : v === 2 ? 5 : 6, k = rnd(0,2);
  let s; do{ s = repeat(len, i => rnd(i ? 0 : 1, 9)).join(''); } while(new Set(s).size < len - 1);
  const n = +s;
  if(k === 0){
    let i; do{ i = rnd(0, len-2); } while(s[i] === '0');
    const p = len-1-i, val = +s[i] * 10**p, vis = N(n); let c = -1;
    return U(tal([...vis].map(ch => /\d/.test(ch) && ++c === i ? `<span class="rod">${ch}</span>` : ch).join('')) + ask('Hur mycket är den röda siffran värd?'), val,
      P(`Siffran ${s[i]} står på ${PLATS[p]}splatsen.`) + P(`${s[i]} · ${N(10**p)} = ?`), 'stora');
  }
  if(k === 1){
    const p = rnd(1, len-2), st = 10**p, d = pick([1,-1]), ans = n + d*st;
    if(ans < 0) return mPos(v);
    return U(ask(`Vilket tal är ${N(st)} ${d > 0 ? 'större' : 'mindre'} än`) + tal(N(n)), ans, P(`Ändra siffran på ${PLATS[p]}splatsen med ett steg.${(d>0 && s[len-1-p]==='9') || (d<0 && s[len-1-p]==='0') ? ' Här behöver du växla.' : ''}`), 'stora');
  }
  const a = rnd(1,9), b = rnd(1,9), c = rnd(1,9), top = 10**(len-1), ans = a*top + b*top/100 + c;
  return U(story(`Talet har ${a} ${PLATS[len-1]}, ${b} ${PLATS[len-3]} och ${c} ental.<br>Vilket tal är det?`), ans, P(`${N(a*top)} + ${N(b*top/100)} + ${c}`) + P('Skriv 0 på platserna som inte har något.'), 'stora');
}
function mAvrunda(v=1){
  const st = pick(v === 1 ? [10,100] : [10,100,1000]); let n; do{ n = rnd(st === 1000 ? 1100 : 110, st === 1000 ? 98000 : 9800); } while(n % st === 0);
  const ner = Math.floor(n/st)*st, ans = Math.round(n/st)*st;
  return U(ask(`Avrunda till ${st === 10 ? 'tiotal' : st === 100 ? 'hundratal' : 'tusental'}`) + tal(N(n)), ans, P(`Talet ligger mellan ${N(ner)} och ${N(ner+st)}. Vilket är närmast?`) + P('Är nästa siffra 5 eller större avrundar du uppåt.'), 'stora');
}
function mHuvud(v=1){
  const e = v === 1 ? 10 : 100, a = rnd(12, 88)*e, b = rnd(3, 60)*e, plus = Math.random() < .5 || b >= a;
  return U(eq(`${N(a)} ${plus ? '+' : '−'} ${N(b)}`, 'mid'), plus ? a+b : a-b, P(`Räkna med ${e === 10 ? 'tiotal' : 'hundratal'}: ${a/e} ${plus ? '+' : '−'} ${b/e} = ${plus ? (a+b)/e : (a-b)/e}. Sätt sedan tillbaka ${e === 10 ? 'en nolla' : 'två nollor'}.`), 'huvud');
}
function mUppst(op, v=1){
  op = op || pick(['+','-']); const max = v === 1 ? 9999 : 99999;
  let a = rnd(max/5|0, max*.7|0), b = rnd(max/40|0, op === '+' ? max-a : a-max/20|0);
  const ans = op === '+' ? a+b : a-b, n = String(max).length, row = x => String(x).padStart(n,' ').split('').map(c => `<td>${c === ' ' ? '' : c}</td>`).join('');
  return U(`<table class="written"><tr><td></td>${row(a)}</tr><tr><td>${op === '+' ? '+' : '−'}</td>${row(b)}</tr><tr class="sum"><td></td><td colspan="${n}" style="color:#e0a526">?</td></tr></table>`, ans,
    P('Ställ upp talen på ett papper. Börja med entalen, längst till höger.') + P(op === '+' ? 'Blir det 10 eller mer skriver du en minnessiffra ovanför nästa siffra.' : 'Räcker siffran inte till växlar du från siffran till vänster.'), 'upps');
}
function mTabell(ts=[6,7,8,9]){
  const t = pick(ts), f = rnd(3,9), a = t*f, k = rnd(0,2);
  if(k === 0) return U(eq(`${f} · ${t}`), a, P(`Du kan ta ${f} · ${t-1} = ${f*(t-1)} och lägga till ${f}.`) + P(`Eller ${f} · 10 = ${f*10} och ta bort ${10-t} · ${f}.`), 'ganger46');
  if(k === 1) return U(tal(`${t} · ${BOX} = ${a}`), f, P(`Hur många ${t}:or går det i ${a}?`) + P(`5 · ${t} = ${5*t}. Fortsätt därifrån.`), 'ganger46');
  return U(eq(`${a} / ${t}`), f, P(`Tänk gånger: ${t} · ? = ${a}`), 'ganger46');
}
function mTio(v=1){
  const m = pick(v === 1 ? [10,100] : [10,100,1000]), g = Math.random() < .5;
  let n = v < 3 ? rnd(12,98) : pick([rnd(11,99)/10, rnd(101,999)/100]);
  if(v === 3 && !g){ n = rnd(12,980); const d = pick([10,100]); return U(eq(`${N(n)} / ${d}`, 'mid'), n/d, P(`Siffrorna blir värda ${d} gånger mindre. De flyttar ${d === 10 ? 'ett steg' : 'två steg'} åt höger.`), 'tio'); }
  if(g || v === 3) return U(eq(`${N(n)} · ${N(m)}`, 'mid'), n*m, P(`Varje siffra blir värd ${N(m)} gånger mer. Den flyttar ${m === 10 ? 'ett steg' : m === 100 ? 'två steg' : 'tre steg'} åt vänster.`), 'tio');
  return U(eq(`${N(n*m)} / ${N(m)}`, 'mid'), n, P(`Tänk gånger: ? · ${N(m)} = ${N(n*m)}`), 'tio');
}
function mGanger(v=1){
  if(v >= 3){ const a = rnd(11,19), b = rnd(12,25); return U(eq(`${a} · ${b}`, 'mid'), a*b, P(`Dela upp ${a} i 10 och ${a-10}.`) + P(`10 · ${b} = ${10*b} och ${a-10} · ${b} = ${(a-10)*b}. Lägg ihop.`), 'gangerstor'); }
  const f = rnd(3,9), n = v === 1 ? rnd(12,49) : rnd(102,389), h = v === 1 ? 10 : 100, a = Math.floor(n/h)*h, b = n-a;
  return U(eq(`${f} · ${n}`, 'mid'), f*n, P(`Dela upp ${n} i ${a} och ${b || 0}.`) + P(`${f} · ${a} = ${f*a} och ${f} · ${b} = ${f*b}. Lägg ihop.`), 'gangerstor');
}
function mDiv(v=1){
  const d = rnd(3, v === 1 ? 6 : 9), q = v === 1 ? rnd(11,28) : rnd(31,140), n = d*q, t = Math.floor(q/10)*10;
  return U(eq(`${n} / ${d}`, 'mid'), q, P(`Dela upp: ${t} · ${d} = ${t*d}. Då är ${n-t*d} kvar.`) + P(`${n-t*d} / ${d} = ${q-t}. Lägg ihop ${t} och ${q-t}.`), 'divstor');
}
function mRest(){
  const d = rnd(3,9), q = rnd(3,9), r = rnd(1,d-1), n = d*q+r, [sak, l] = pick([['ägg','kartonger'],['kulor','påsar'],['kakor','burkar'],['böcker','lådor']]);
  if(Math.random() < .5) return U(story(`${n} ${sak} packas i ${l} med ${d} i varje.<br>Hur många ${sak} blir över när så många ${l} som möjligt är fulla?`), r, P(`Hur många hela ${d}:or går det i ${n}?`) + P(`${q} · ${d} = ${q*d}. Resten är det som är kvar upp till ${n}.`), 'divstor');
  const s = rnd(3,8), h = rnd(3,8), rr = rnd(1,s-1), m = s*h+rr;
  return U(story(`${m} personer ska åka båt. Varje båt rymmer ${s} personer.<br>Hur många båtar behövs?`), h+1, P(`${h} båtar rymmer ${h*s} personer. Räcker det till alla ${m}?`), 'divstor');
}
function mPrio(v=1){
  const a = rnd(2,20), b = rnd(2,9), c = rnd(2,9), k = rnd(0, v === 1 ? 1 : 3);
  if(k === 0) return U(eq(`${a} + ${b} · ${c}`, 'mid'), a+b*c, P('Räkna gånger före plus.') + P(`${b} · ${c} = ${b*c}`), 'prio');
  if(k === 1){ const x = b*c + a; return U(eq(`${x} − ${b} · ${c}`, 'mid'), a, P('Räkna gånger före minus.') + P(`${b} · ${c} = ${b*c}`), 'prio'); }
  if(k === 2) return U(eq(`${b} · (${c} + ${a})`, 'mid'), b*(c+a), P('Räkna det som står i parentesen först.') + P(`${c} + ${a} = ${c+a}`), 'prio');
  return U(eq(`${a} + ${b*c} / ${b}`, 'mid'), a+c, P('Räkna delat före plus.') + P(`${b*c} / ${b} = ${c}`), 'prio');
}
function mNeg(v=1){
  const k = rnd(0, v === 1 ? 2 : 3);
  if(k === 0){ const a = -rnd(1,12), d = rnd(2,20); const upp = Math.random() < .5, ans = upp ? a+d : a-d;
    return U(story(`Det är ${N(a)} grader ute. Det blir ${d} grader ${upp ? 'varmare' : 'kallare'}.<br>Hur många grader är det då?`), ans, P(upp ? `Gå ${d} steg uppåt på termometern. Från ${N(a)} till 0 är det ${-a} steg.` : `Gå ${d} steg nedåt från ${N(a)}.`), 'neg'); }
  if(k === 1){ const s = new Set(); while(s.size < 4) s.add(rnd(-15, 6)); const arr = [...s], m = Math.min(...arr); return V(ask('Vilket tal är minst?'), m, arr.filter(x => x !== m), P('På tallinjen ligger de minsta talen längst till vänster.') + P(`−10 är mindre än −2.`), 'neg'); }
  if(k === 2){ const a = rnd(1,9), b = a + rnd(1,9); return U(eq(`${a} − ${b}`, 'mid'), a-b, P(`Gå ${a} steg till 0. Hur många steg är kvar att gå nedåt?`), 'neg'); }
  const a = -rnd(2,12), b = rnd(1,15); return U(eq(`${N(a)} + ${b}`, 'mid'), a+b, P(`Börja på ${N(a)} och gå ${b} steg uppåt.`), 'neg');
}

/* ----- Decimaltal ----- */
function mDecJmf(){
  const h = rnd(0,8), s = new Set(); while(s.size < 4) s.add(pick([rund(h + rnd(1,9)/10), rund(h + rnd(1,99)/100), rund(h + rnd(1,9)/100)]));
  const arr = [...s], st = Math.random() < .6, ans = st ? Math.max(...arr) : Math.min(...arr);
  return V(ask(`Vilket tal är ${st ? 'störst' : 'minst'}?`), ans, arr.filter(x => x !== ans), P('Jämför tiondelarna först. De står närmast efter kommat.') + P('0,5 är samma sak som 0,50. Fler siffror betyder inte ett större tal.'), 'dec');
}
function mDecPM(v=1){
  const e = v === 1 ? 10 : 100; let a = rnd(11, 9*e), b = rnd(2, v === 1 ? 40 : 300); if(v > 1 && Math.random() < .4) b = rund(b/10|0)*10;
  if(b > a) [a,b] = [b,a]; const plus = Math.random() < .5 || a === b, A = a/e, B = b/e;
  return U(eq(`${N(A)} ${plus ? '+' : '−'} ${N(B)}`, 'mid'), plus ? (a+b)/e : (a-b)/e, P(v === 1 ? `Räkna med tiondelar: ${a} ${plus ? '+' : '−'} ${b} tiondelar.` : 'Skriv talen under varandra med kommatecknen i rad.') + P(v === 1 ? '10 tiondelar är 1 hel.' : `Fyll på med nollor så att båda har två decimaler: ${A.toFixed(2).replace('.',',')} och ${B.toFixed(2).replace('.',',')}.`), 'dec');
}
function mDecGg(){
  const f = rnd(2,9), d = rnd(0,4)*10 + rnd(1,9), n = d/10;
  return U(eq(`${f} · ${N(n)}`, 'mid'), f*d/10, P(`${N(n)} är ${d} tiondelar.`) + P(`${f} · ${d} = ${f*d} tiondelar. Hur mycket är det?`), 'dec');
}

/* ----- Bråk och procent ----- */
const BRAK = [[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[5,6],[1,8],[3,8],[5,8],[1,10],[3,10],[7,10]];
function mBrakLika(){
  const [a,b] = pick(BRAK.slice(0,13)), m = rnd(2,5), k = Math.random() < .5;
  return U(tal(`${br(a,b)} = ${k ? `<span class="frac"><span>?</span><span>${b*m}</span></span>` : `<span class="frac"><span>${a*m}</span><span>?</span></span>`}`) + ask('Vilket tal ska stå vid frågetecknet?'), k ? a*m : b*m,
    P('Multiplicera det övre och det nedre talet med samma tal.') + P(k ? `${b} · ${m} = ${b*m}. Vad är ${a} · ${m}?` : `${a} · ${m} = ${a*m}. Vad är ${b} · ${m}?`), 'brak46');
}
function mBrakJmf(){
  let q, vs; do{ q = shuffle([...BRAK]).slice(0,3); vs = q.map(([a,b]) => a/b).sort((x,y) => x-y); } while(vs[1]-vs[0] < .07 || vs[2]-vs[1] < .07);
  const st = Math.random() < .5, m = q.reduce((x,y) => (st ? y[0]/y[1] > x[0]/x[1] : y[0]/y[1] < x[0]/x[1]) ? y : x), s = x => x.join('/');
  return V(ask(`Vilket bråk är ${st ? 'störst' : 'minst'}?`), s(m), q.map(s), P('Jämför med en halv. Är bråket större eller mindre?') + `<div class="hintrow">${q.map(([a,b]) => `<span class="tobox">${fracPic(b,a,'rect',110)}<small>${a}/${b}</small></span>`).join('')}</div>`, 'brak46', {fmt:fracHTML, optClass:'three'});
}
function mBrakPM(){
  const n = pick([5,6,7,8,9,10,12]), plus = Math.random() < .5, a = plus ? rnd(1,n-2) : rnd(2,n-1), b = plus ? rnd(1,n-1-a) : rnd(1,a-1);
  return U(tal(`${br(a,n)} ${plus ? '+' : '−'} ${br(b,n)} = <span class="frac"><span>?</span><span>${n}</span></span>`) + ask('Vilket tal ska stå vid frågetecknet?'), plus ? a+b : a-b, P(`Alla delar är lika stora, ${n}-delar. Räkna bara hur många det blir.`) + P(`${a} ${plus ? '+' : '−'} ${b}`), 'brak46');
}
function mBrakAv(v=1){
  const [a,b] = pick(v === 1 ? [[1,3],[1,4],[1,5],[1,6],[1,8]] : [[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[3,8]]), q = rnd(2,12), sak = pick(['kulor','kronor','sidor','elever','skepp']);
  return U(story(`Hur mycket är ${br(a,b)} av ${b*q} ${sak}?`), a*q, P(`Dela ${b*q} i ${b} lika stora delar: ${b*q} / ${b} = ${q}.`) + (a > 1 ? P(`Ta sedan ${a} sådana delar.`) : ''), 'brak46');
}
const BDP = [[1,2,50],[1,4,25],[3,4,75],[1,5,20],[2,5,40],[3,5,60],[4,5,80],[1,10,10],[3,10,30],[7,10,70],[9,10,90],[1,100,1]];
function mBDP(){
  const [a,b,p] = pick(BDP), k = rnd(0,3);
  if(k === 0) return U(tal(`${br(a,b)} = ? %`), p, P('Procent betyder hundradelar.') + P(`100 / ${b} = ${100/b}${a > 1 ? `. Ta det ${a} gånger` : ''}.`), 'procent');
  if(k === 1) return U(tal(`${br(a,b)} = ?`) + ask('Skriv som decimaltal.'), p/100, P(`${br(a,b)} är ${p} hundradelar.`), 'procent');
  if(k === 2) return U(tal(`${N(p/100)} = ? %`), p, P('0,01 är en hundradel, alltså 1 %.') + P('0,1 är 10 %.'), 'procent');
  const f = BDP.filter(x => x[2] !== p).map(x => `${x[0]}/${x[1]}`);
  return V(ask('Vilket bråk är lika mycket som') + tal(`${p} %`), `${a}/${b}`, f, P(`${p} % är ${p} av 100. Förkorta bråket ${br(p,100)}.`), 'procent', {fmt:fracHTML});
}
function mProcent(v=1){
  const p = pick(v === 1 ? [10,25,50] : [5,10,20,25,30,40,60,75]), bas = 100/gcd(p,100), hel = bas * rnd(2, v === 1 ? 20 : Math.max(3, 240/bas|0)), ans = hel*p/100;
  const h = p === 50 ? '50 % är hälften.' : p === 25 ? '25 % är en fjärdedel.' : p === 75 ? '25 % är en fjärdedel. 75 % är tre sådana.' : p === 10 ? '10 % är en tiondel.' : p === 5 ? '10 % är en tiondel. 5 % är hälften av det.' : `10 % av ${N(hel)} är ${N(hel/10)}. Ta det ${p/10} gånger.`;
  if(v === 1 || Math.random() < .4) return U(ask('Hur mycket är') + tal(`${p} % av ${N(hel)}`), ans, P(h), 'procent');
  const s = pick(['En tröja','Ett par skor','Ett spel','En väska']);
  return Math.random() < .5 ? U(story(`${s} kostar ${N(hel)} kr. Priset sänks med ${p} %.<br>Vad blir det nya priset?`), hel-ans, P(h) + P('Dra sedan bort rabatten från priset.'), 'procent')
    : U(story(`${s} kostar ${N(hel)} kr. Priset höjs med ${p} %.<br>Vad blir det nya priset?`), hel+ans, P(h) + P('Lägg sedan till höjningen.'), 'procent');
}

/* ----- Algebra ----- */
function mEkv(v=1){
  const x = rnd(2,12), a = rnd(2,9), b = rnd(3,30), k = v === 1 ? rnd(0,3) : rnd(4,5), X = '<i>x</i>';
  const [s, h] = [[`${X} + ${b} = ${x+b}`, `Ta bort ${b} från båda sidorna: ${x+b} − ${b}.`],[`${X} − ${b} = ${x}`, `Lägg till ${b} på båda sidorna: ${x} + ${b}.`],[`${a} · ${X} = ${a*x}`, `Dela båda sidorna med ${a}: ${a*x} / ${a}.`],[`${X} / ${a} = ${x}`, `Multiplicera båda sidorna med ${a}: ${x} · ${a}.`],
    [`${a} · ${X} + ${b} = ${a*x+b}`, `Ta först bort ${b}: ${a} · ${X} = ${a*x}. Dela sedan med ${a}.`],[`${a+3} · ${X} − ${a} = ${(a+3)*x-a}`, `Lägg först till ${a}: ${a+3} · ${X} = ${(a+3)*x}. Dela sedan med ${a+3}.`]][k];
  return U(tal(s) + ask(`Vilket tal är ${X}?`), k === 1 ? x+b : k === 3 ? x*a : x, P('Det ska vara lika mycket på båda sidor om likhetstecknet.') + P(h), 'ekv');
}
function mUttryck(){
  const a = rnd(2,8), n = rnd(2,9), b = rnd(2,15), X = pick(['a','b','n']), k = rnd(0,2);
  if(k === 0) return U(ask(`Hur mycket är uttrycket värt om <i>${X}</i> = ${n}?`) + tal(`${a}<i>${X}</i> + ${b}`), a*n+b, P(`${a}<i>${X}</i> betyder ${a} · <i>${X}</i>.`) + P(`${a} · ${n} + ${b}`), 'ekv');
  if(k === 1) return U(ask(`Hur mycket är uttrycket värt om <i>${X}</i> = ${n}?`) + tal(`${a*10} − ${a}<i>${X}</i>`), a*10-a*n, P(`${a}<i>${X}</i> betyder ${a} · <i>${X}</i>.`) + P(`${a*10} − ${a} · ${n}`), 'ekv');
  const w = pick([['äldre',`<i>${X}</i> + ${a}`],['yngre',`<i>${X}</i> − ${a}`]]);
  return V(story(`Sam är <i>${X}</i> år. Kim är ${a} år ${w[0]} än Sam.<br>Vilket uttryck visar Kims ålder?`), w[1], [`<i>${X}</i> + ${a}`,`<i>${X}</i> − ${a}`,`${a}<i>${X}</i>`,`${a} − <i>${X}</i>`], P(`Prova med ett tal. Hur gammal är Kim om Sam är 20 år?`), 'ekv', {fmt:x => `<span>${x}</span>`, optClass:'wide'});
}
function mFoljd(v=1){
  if(v > 1 && Math.random() < .5){
    const a = rnd(2,5), b = rnd(1,4), n = pick([10,20]), ant = i => a*i+b, fig = i => `<span class="tobox"><span class="items" style="max-width:120px;gap:4px">${'<i class="one"></i>'.repeat(ant(i))}</span><small>Figur ${i}: ${ant(i)}</small></span>`;
    return U(`<div class="hintrow" style="gap:22px">${[1,2,3].map(fig).join('')}</div>` + ask(`Mönstret fortsätter likadant. Hur många rutor har figur ${n}?`), ant(n), P(`Det blir ${a} fler rutor för varje figur.`) + P(`Figur ${n}: ${a} · ${n} + ${b}`), 'foljd');
  }
  const typ = rnd(0,2), n = [rnd(2,30)]; const st = rnd(6,25), g = pick([2,3]);
  if(typ === 2) n[0] = rnd(1,5);
  for(let i = 0; i < 4; i++) n.push(typ === 0 ? n[i]+st : typ === 1 ? n[i]+(i+1)*2 : n[i]*g);
  return U(`<div class="seq">${n.slice(0,4).map(x => `<span class="cell">${N(x)}</span>`).join('')}<span class="cell q">?</span></div>` + ask('Vilket tal kommer sedan?'), n[4], P(typ === 0 ? `Talen ökar lika mycket varje gång: ${st}.` : typ === 1 ? 'Ökningen växer: 2, 4, 6 …' : `Varje tal är ${g} gånger så stort som det förra.`), 'foljd');
}

/* ----- Geometri ----- */
const FYLL = '#ffe9a8', KANT = '#8a5d2b';
const txt = (x,y,s,a='middle') => `<text x="${x}" y="${y}" font-size="18" font-weight="bold" text-anchor="${a}" fill="#2b2118">${s}</text>`;
const bild = (w,h,g) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%">${g}</svg>`;
function rektBild(b,h,e='cm',B=b,H=h){ const s = Math.min(220/b, 120/h), w = Math.max(50,b*s), t = Math.max(40,h*s); return bild(340,170,`<rect x="${(300-w)/2}" y="12" width="${w}" height="${t}" fill="${FYLL}" stroke="${KANT}" stroke-width="4"/>${txt(150, t+36, `${B} ${e}`)}${txt((300+w)/2+10, 18+t/2, `${H} ${e}`, 'start')}`); }
function triBild(b,h){ const w = 200, t = 110; return bild(340,170,`<path d="M50 ${t+12} H${50+w} L120 12Z" fill="${FYLL}" stroke="${KANT}" stroke-width="4" stroke-linejoin="round"/><path d="M120 12V${t+12}" stroke="${KANT}" stroke-width="2.5" stroke-dasharray="6 5"/>${txt(150,t+36,`${b} cm`)}${txt(128,t*.7+12,`${h} cm`,'start')}`); }
function mOmkrets(){
  if(Math.random() < .3){ const s = rnd(3,15), n = pick([[3,'liksidig triangel'],[4,'kvadrat'],[5,'femhörning med lika långa sidor'],[6,'sexhörning med lika långa sidor']]); return U(story(`Varje sida i en ${n[1]} är ${s} cm.<br>Hur lång är omkretsen i cm?`), n[0]*s, P('Omkretsen är sträckan runt hela figuren.') + P(`${n[0]} sidor: ${n[0]} · ${s}`), 'area'); }
  const b = rnd(4,20), h = rnd(2,Math.min(b,12)); return U(rektBild(b,h) + ask('Hur lång är rektangelns omkrets i cm?'), 2*(b+h), P('Omkretsen är sträckan runt hela figuren.') + P(`${b} + ${h} + ${b} + ${h}`), 'area');
}
function mArea(v=1){
  if(v > 1 && Math.random() < .5){ const b = rnd(2,10)*2, h = rnd(3,12); return U(triBild(b,h) + ask('Hur stor är triangelns area i cm²?'), b*h/2, P('En triangel är hälften av en rektangel med samma bas och höjd.') + P(`${b} · ${h} / 2`), 'area'); }
  const b = rnd(4,15), h = rnd(2,Math.min(b,10));
  if(v > 1) return U(rektBild(b,h,'cm',b,'?') + ask(`Arean är ${b*h} cm². Hur lång är den okända sidan i cm?`), h, P(`Arean är basen gånger höjden: ${b} · ? = ${b*h}`), 'area');
  return U(rektBild(b,h) + ask('Hur stor är rektangelns area i cm²?'), b*h, P('Arean är basen gånger höjden.') + P(`${b} · ${h}`), 'area');
}
function mVolym(){
  const a = rnd(2,10), b = rnd(2,6), c = rnd(2,6);
  return U(bild(340,170,`<path d="M60 60 L110 20 H270 L220 60Z" fill="#fff3cf"/><path d="M220 60 L270 20 V95 L220 135Z" fill="#e8c878"/><rect x="60" y="60" width="160" height="75" fill="${FYLL}"/><path d="M60 60 L110 20 H270 L220 60ZM220 60V135H60V60M220 135 L270 95V20" fill="none" stroke="${KANT}" stroke-width="3.5" stroke-linejoin="round"/>${txt(140,160,`${a} cm`)}${txt(254,130,`${b} cm`,'start')}${txt(50,104,`${c} cm`,'end')}`) + ask('Hur stor är rätblockets volym i cm³?'), a*b*c, P('Volymen är längden gånger bredden gånger höjden.') + P(`${a} · ${b} = ${a*b}. Multiplicera sedan med ${c}.`), 'area');
}
function mVinkel(v=1){
  if(v === 1){
    let g; const typ = pick(['Spetsig','Rät','Trubbig']); g = typ === 'Rät' ? 90 : typ === 'Spetsig' ? rnd(20,70) : rnd(110,160);
    const r = g*Math.PI/180, x = 120+110*Math.cos(r), y = 140-110*Math.sin(r), rx = 120+34*Math.cos(r), ry = 140-34*Math.sin(r);
    return V(bild(260,160,`<path d="M230 140H120L${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${KANT}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${g === 90 ? '<path d="M146 140V114H120" fill="none" stroke="#d64545" stroke-width="3"/>' : `<path d="M154 140A34 34 0 0 0 ${rx.toFixed(1)} ${ry.toFixed(1)}" fill="none" stroke="#d64545" stroke-width="3"/>`}`) + ask('Vilken sorts vinkel är det?'), typ, ['Spetsig','Rät','Trubbig'], P('En rät vinkel är 90 grader, som hörnet på ett papper.') + P('En spetsig vinkel är mindre och en trubbig är större.'), 'vinkel', {optClass:'three'});
  }
  if(Math.random() < .5){ const a = rnd(3,13)*10+pick([0,5]); return U(bild(320,140,`<path d="M20 115H300M160 115L${(160+100*Math.cos((180-a)*Math.PI/180)).toFixed(1)} ${(115-100*Math.sin((180-a)*Math.PI/180)).toFixed(1)}" stroke="${KANT}" stroke-width="5" stroke-linecap="round"/>${txt(160+58*Math.cos((180-a/2)*Math.PI/180),121-58*Math.sin((180-a/2)*Math.PI/180),`${a}°`)}${txt(160+58*Math.cos((180-a)/2*Math.PI/180),121-58*Math.sin((180-a)/2*Math.PI/180),'?')}`) + ask('Hur många grader är den okända vinkeln?'), 180-a, P('Vinklarna längs en rät linje är 180 grader sammanlagt.') + P(`180 − ${a}`), 'vinkel'); }
  const a = rnd(4,10)*10, b = rnd(3,(150-a)/10|0)*10 || 30, c = 180-a-b, ra = a*Math.PI/180, rb = b*Math.PI/180, w = 220, L = w*Math.sin(rb)/Math.sin(ra+rb), tx = L*Math.cos(ra), ty = L*Math.sin(ra), s = Math.min(1, 120/ty), o = 140 - w*s/2;
  const X = q => (30+o+q*s).toFixed(1), Y = q => (145-q*s).toFixed(1);
  return U(bild(340,175,`<path d="M${X(0)} ${Y(0)}H${X(w)}L${X(tx)} ${Y(ty)}Z" fill="${FYLL}" stroke="${KANT}" stroke-width="4" stroke-linejoin="round"/>${txt(+X(0),168,`${a}°`)}${txt(+X(w),168,`${b}°`)}${txt(+X(tx),+Y(ty)-8 < 14 ? 16 : +Y(ty)-8,'?')}`) + ask('Hur många grader är den översta vinkeln?'), c, P('Vinklarna i en triangel är 180 grader sammanlagt.') + P(`180 − ${a} − ${b}`), 'vinkel');
}
function mCirkel(){
  const r = rnd(2,15), k = Math.random() < .5;
  return U(bild(200,170,`<circle cx="100" cy="85" r="74" fill="${FYLL}" stroke="${KANT}" stroke-width="4"/><path d="M${k ? 100 : 26} 85H174" stroke="#d64545" stroke-width="4"/><circle cx="100" cy="85" r="5"/>${txt(k ? 138 : 100,76,`${k ? r : 2*r} cm`)}`) + ask(k ? 'Radien är utritad. Hur lång är diametern i cm?' : 'Diametern är utritad. Hur lång är radien i cm?'), k ? 2*r : r, P('Radien går från mitten till kanten. Diametern går tvärs över hela cirkeln.') + P('Diametern är dubbelt så lång som radien.'), 'area');
}
function mEnhet(v=1){
  const L = [['m','cm',100],['km','m',1000],['cm','mm',10],['kg','g',1000],['liter','dl',10],['dm','cm',10]].concat(v > 1 ? [['ton','kg',1000],['hg','g',100],['liter','cl',100],['mil','km',10],['liter','ml',1000]] : []);
  const [s,l,m] = pick(L), n = v === 1 ? rnd(2,12) : rnd(11,95)/10, upp = Math.random() < .6;
  return U(tal(upp ? `${N(n)} ${s} = <span class="qm">?</span> ${l}` : `${N(rund(n*m))} ${l} = <span class="qm">?</span> ${s}`), upp ? n*m : n, P(`1 ${s} = ${N(m)} ${l}`) + P(upp ? `Multiplicera med ${N(m)}.` : `Dela med ${N(m)}.`), 'enhet');
}
function mSkala(){
  const k = rnd(0,1), n = rnd(2,12);
  if(k === 0){ const s = pick([100,1000]); return U(story(`En ritning har skalan 1:${N(s)}. En ${s === 100 ? 'vägg' : 'väg'} är ${n} cm på ritningen.<br>Hur många meter är den i verkligheten?`), n*s/100, P(`1 cm på ritningen är ${N(s)} cm i verkligheten, alltså ${s/100} m.`) + P(`${n} · ${s/100}`), 'skala46'); }
  const f = pick([2,3,4,5]); return U(story(`En insekt är ${n} mm lång. Den ritas i skalan ${f}:1.<br>Hur många mm lång blir den på bilden?`), n*f, P(`Skalan ${f}:1 betyder att bilden är ${f} gånger så stor.`), 'skala46');
}
function mKoord(v=1){
  const lo = v === 1 ? 0 : -4, hi = v === 1 ? 7 : 4, c = 30, m = 24, W = (hi-lo)*c+2*m, X = x => m+(x-lo)*c, Y = y => m+(hi-y)*c;
  let x, y; do{ x = rnd(lo,hi); y = rnd(lo,hi); } while(x === y || !x || !y || (v > 1 && x > 0 && y > 0) || x === -y);
  let g = ''; for(let i = lo; i <= hi; i++) g += `<path d="M${X(i)} ${Y(lo)}V${Y(hi)}M${X(lo)} ${Y(i)}H${X(hi)}" stroke="#ddd0b0"/>` + (i ? `<text x="${X(i)}" y="${Y(0)+15}" font-size="12" text-anchor="middle">${N(i)}</text><text x="${X(0)-7}" y="${Y(i)+4}" font-size="12" text-anchor="end">${N(i)}</text>` : '');
  g += `<path d="M${X(lo)} ${Y(0)}H${X(hi)}M${X(0)} ${Y(lo)}V${Y(hi)}" stroke="#333" stroke-width="2.5"/><text x="${X(hi)+12}" y="${Y(0)+4}" font-size="14" font-weight="bold" text-anchor="middle">x</text><text x="${X(0)}" y="${Y(hi)-10}" font-size="14" font-weight="bold" text-anchor="middle">y</text><circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="#d64545" stroke="#fff" stroke-width="2"/>`;
  const f = (a,b) => `(${N(a)}, ${N(b)})`.replace(', ', '; ').replace(/;/, ',');
  return V(`<div class="kbild">${bild(W,W,g)}</div>` + ask('Vilka koordinater har den röda punkten?'), f(x,y), [f(y,x), f(-x,y), f(x,-y), f(x+1,y), f(x,y-1)], P('Läs av x-axeln först (åt sidan). Läs sedan av y-axeln (uppåt eller nedåt).'), 'koord', {optClass:'wide'});
}

/* ----- Tid och fart ----- */
const kl = m => `${String(Math.floor(m/60)%24).padStart(2,'0')}.${String(m%60).padStart(2,'0')}`;
function mTid(v=1){
  const s = rnd(7,19)*60 + rnd(0,11)*5, d = v === 1 ? rnd(3,11)*5 : rnd(13,40)*5, e = s+d, k = rnd(0,1);
  const nh = Math.ceil((s+1)/60)*60, h = e > nh ? P(`Från ${kl(s)} till ${kl(nh)} är det ${nh-s} minuter. Fortsätt sedan till ${kl(e)}.`) : P(`Räkna minuterna från ${kl(s)}.`);
  if(k === 0) return U(story(`Tåget går klockan ${kl(s)} och är framme klockan ${kl(e)}.<br>Hur många minuter tar resan?`), d, h + P('En timme är 60 minuter.'), 'tid46');
  return V(story(`En film börjar klockan ${kl(s)} och är ${d >= 60 ? `${Math.floor(d/60)} ${d >= 120 ? 'timmar' : 'timme'}${d%60 ? ` och ${d%60} minuter` : ''}` : `${d} minuter`} lång.<br>När slutar den?`), kl(e), [kl(e+10), kl(e-10), kl(e+60), kl(e-60 > s ? e-60 : e+30), kl(e+40)], P('Lägg till timmarna först och sedan minuterna.') + P('När du passerar 60 minuter börjar en ny timme.'), 'tid46', {optClass:'wide'});
}
function mFart(){
  const [vem, vs] = pick([['En cyklist',[12,15,18,20]],['En båt',[15,20,24,30]],['Ett tåg',[80,100,120,150]],['En vandrare',[4,5,6]]]), v = pick(vs), t = rnd(2,5), k = rnd(0,2);
  if(k === 0) return U(story(`${vem} håller farten ${v} km/h i ${t} timmar.<br>Hur många kilometer blir det?`), v*t, P(`${v} km/h betyder ${v} kilometer varje timme.`) + P(`${t} · ${v}`), 'fart');
  if(k === 1) return U(story(`${vem} tar sig ${v*t} km på ${t} timmar.<br>Vilken är medelfarten i km/h?`), v, P('Dela sträckan med tiden.') + P(`${v*t} / ${t}`), 'fart');
  return U(story(`${vem} håller farten ${v} km/h.<br>Hur många timmar tar ${v*t} km?`), t, P(`Hur många gånger går ${v} i ${v*t}?`), 'fart');
}

/* ----- Statistik och sannolikhet ----- */
function mLage(sort){
  sort = sort || pick(['medel','median','typ']);
  if(sort === 'medel'){ const n = rnd(3,5), m = rnd(4,15); let a; do{ a = repeat(n-1, () => rnd(1,2*m-1)); a.push(n*m-sum(a)); } while(a[n-1] < 1 || a[n-1] > 2*m || new Set(a).size < 2); shuffle(a);
    return U(ask('Vilket är medelvärdet?') + tal(a.join('&ensp;')), m, P(`Lägg ihop alla tal: ${sum(a)}.`) + P(`Dela med antalet tal, ${n}.`), 'lage46'); }
  if(sort === 'median'){ const a = repeat(5, () => rnd(1,25)), s = [...a].sort((x,y) => x-y); return U(ask('Vilken är medianen?') + tal(a.join('&ensp;')), s[2], P('Skriv talen i storleksordning. Medianen är talet i mitten.') + P(s.join(', ')), 'lage46'); }
  const t = rnd(1,12), o = new Set(); while(o.size < 4){ const x = rnd(1,12); if(x !== t) o.add(x); } const a = shuffle([t,t,...o]);
  return U(ask('Vilket är typvärdet?') + tal(a.join('&ensp;')), t, P('Typvärdet är det värde som finns flest gånger.'), 'lage46');
}
function mChans(){
  const r = rnd(1,5), b = rnd(1,5), g = r+b, k = rnd(0,1);
  if(k === 0) return V(`${bagSVG(r,b)}` + story('Du tar en kula utan att titta.<br>Hur stor är sannolikheten att den är <b style="color:#d64545">röd</b>?'), `${r}/${g}`, [`${b}/${g}`, `${r}/${b}`, `${g}/${r}`, `1/${g}`, `${r}/${g+1}`].filter(x => { const [p,q] = x.split('/').map(Number); return Math.abs(p/q - r/g) > .001; }), P(`Det finns ${g} kulor. ${r} av dem ${r > 1 ? 'är röda' : 'är röd'}.`) + P('Sannolikheten är de röda kulorna av alla kulor.'), 'chans', {fmt:fracHTML});
  const [t, n] = pick([['en sexa',1],['ett jämnt tal',3],['ett tal större än 4',2],['minst en tvåa, alltså 2 eller mer',5],['ett tal mindre än 4',3]]);
  return V(story(`Du kastar en vanlig tärning.<br>Hur stor är sannolikheten att få ${t}?`), `${n}/6`, [1,2,3,4,5].map(x => `${x}/6`), P('Tärningen har 6 sidor. Räkna hur många av dem som passar.'), 'chans', {fmt:fracHTML});
}
function mKomb(){
  const a = rnd(2,5), b = rnd(2,4), [x,y,z] = pick([['tröjor','par byxor','klädslar'],['glassmaker','sorters strössel','glassar'],['sorters bröd','sorters pålägg','smörgåsar']]);
  if(Math.random() < .6) return U(story(`Du har ${a} ${x} och ${b} ${y}. Du väljer en av varje.<br>Hur många olika ${z} kan du göra?`), a*b, P(`Varje val av det första kan kombineras med ${b} av det andra.`) + P(`${a} · ${b}`), 'chans');
  const n = pick([3,4]); return U(story(`${n === 3 ? 'Tre' : 'Fyra'} kompisar ställer sig i en kö.<br>På hur många olika sätt kan de stå?`), n === 3 ? 6 : 24, P(`Det finns ${n} som kan stå först. Sedan är det ${n-1} kvar till nästa plats, och så vidare.`) + P(repeat(n, i => n-i).join(' · ')), 'chans');
}
function mDiagram(){
  let v; do{ v = repeat(6, () => rnd(-4,12)); } while(new Set(v).size < 5 || v.some((x,i) => i && x === v[i-1]));
  const K = ['06','09','12','15','18','21'], X = i => 50+i*58, Y = t => 170-(t+4)*9.5, k = rnd(0,2);
  let g = ''; for(let t = -4; t <= 12; t += 2) g += `<path d="M44 ${Y(t)}H350" stroke="${t ? '#ddd' : '#333'}" stroke-width="${t ? 1 : 2}"/><text x="38" y="${Y(t)+5}" font-size="13" text-anchor="end">${N(t)}</text>`;
  g += `<path d="M${v.map((t,i) => `${X(i)} ${Y(t)}`).join('L')}" fill="none" stroke="#2f6fd6" stroke-width="4" stroke-linejoin="round"/>` + v.map((t,i) => `<circle cx="${X(i)}" cy="${Y(t)}" r="6" fill="#2f6fd6"/><text x="${X(i)}" y="194" font-size="14" font-weight="bold" text-anchor="middle">${K[i]}</text>`).join('');
  const d = `<div class="kbild">${bild(365,202,g)}</div>`, i = rnd(0,5), st = Math.max(...v), mi = Math.min(...v);
  if(k === 0) return U(d + ask(`Hur många grader var det klockan ${K[i]}?`), v[i], P(`Leta upp ${K[i]} längst ner. Gå upp till punkten och läs av till vänster.`) + P('Ligger punkten mitt emellan två linjer är det talet emellan.'), 'diagram46');
  if(k === 1) return U(d + ask('Hur stor är skillnaden i grader mellan den högsta och den lägsta temperaturen?'), st-mi, P(`Den högsta är ${N(st)} och den lägsta är ${N(mi)}.`) + P(mi < 0 ? `Från ${N(mi)} till 0 är det ${-mi} grader. Gå sedan upp till ${N(st)}.` : `${st} − ${mi}`), 'diagram46');
  const j = rnd(0,4), upp = v[j+1] > v[j]; return U(d + ask(`Hur många grader ${upp ? 'steg' : 'sjönk'} temperaturen från klockan ${K[j]} till ${K[j+1]}?`), Math.abs(v[j+1]-v[j]), P(`Klockan ${K[j]} var det ${N(v[j])} grader och klockan ${K[j+1]} var det ${N(v[j+1])}.`), 'diagram46');
}

/* ----- Problemlösning ----- */
function mOrd(v=1){
  const L = {1:[
    () => { const p = rnd(12,45), n = rnd(3,6), b = Math.ceil((p*n+1)/100)*100; return [`${n} biljetter till templet kostar ${p} kr styck. Du betalar med ${b} kr.<br>Hur mycket får du tillbaka?`, b-p*n, `Steg 1: ${n} · ${p} = ${p*n}. Steg 2: ${b} − ${p*n}.`]; },
    () => { const r = rnd(6,12), k = rnd(7,15), b = rnd(5,40); return [`Teatern har ${r} rader med ${k} platser. ${b} platser är tomma.<br>Hur många sitter i publiken?`, r*k-b, `Steg 1: ${r} · ${k} = ${r*k}. Steg 2: ${r*k} − ${b}.`]; },
    () => { const a = rnd(3,8), d = rnd(6,14), v2 = a*7; return [`En karavan går ${d} km varje dag i ${a} dagar.<br>Hur många kilometer blir det?`, a*d, `${a} · ${d}`]; },
    () => { const n = rnd(3,8), q = rnd(12,30); return [`${n} stenhuggare delar lika på ${n*q} stenblock.<br>Hur många block får var och en?`, q, `${n*q} / ${n}`]; }],
   2:[
    () => { const a = rnd(2,6), b = rnd(2,5), pa = rnd(12,35), pb = rnd(15,49); return [`${a} bullar kostar ${pa} kr styck och ${b} drycker kostar ${pb} kr styck.<br>Vad kostar allt sammanlagt?`, a*pa+b*pb, `${a} · ${pa} = ${a*pa} och ${b} · ${pb} = ${b*pb}. Lägg ihop.`]; },
    () => { const p = rnd(4,15), n = rnd(3,5), m = rnd(6,9); return [`${n} liter olja kostar ${n*p} kr.<br>Vad kostar ${m} liter?`, m*p, `En liter kostar ${n*p} / ${n} = ${p} kr. Multiplicera med ${m}.`]; },
    () => { const x = rnd(8,30), d = rnd(3,12); return [`Ada och Bo har ${2*x+d} kulor sammanlagt. Ada har ${d} fler än Bo.<br>Hur många kulor har Bo?`, x, `Ta först bort de ${d} extra: ${2*x}. Dela sedan lika på två.`]; },
    () => { const s = rnd(8,24)*10, d = rnd(2,6), a = rnd(15,30); return [`En bok har ${s} sidor. Du läser ${a} sidor om dagen i ${Math.min(d,Math.floor(s/a)-1) || 1} ${(Math.min(d,Math.floor(s/a)-1) || 1) > 1 ? 'dagar' : 'dag'}.<br>Hur många sidor är kvar?`, s-a*(Math.min(d,Math.floor(s/a)-1) || 1), `Räkna först hur många sidor du har läst.`]; }],
   3:[
    () => { const b = rnd(4,12), h = rnd(3,8), p = rnd(3,9)*10; return [`En mosaik är ${b} m lång och ${h} m bred. Varje kvadratmeter kostar ${p} kr.<br>Vad kostar hela mosaiken?`, b*h*p, `Arean är ${b} · ${h} = ${b*h} m². Multiplicera med ${p}.`]; },
    () => { const p = pick([10,20,25,50]), h = rnd(2,9)*100; return [`${N(h)} personer besöker fyren. ${p} % av dem är barn.<br>Hur många är vuxna?`, h-h*p/100, `${p} % av ${h} är ${h*p/100}. Resten är vuxna.`]; },
    () => { const a = rnd(2,5), b = rnd(2,5), k = rnd(4,15); return [`Två lag delar på en vinst så att lag A får ${a} delar och lag B får ${b} delar. Vinsten är ${N((a+b)*k*10)} kr.<br>Hur många kronor får lag A?`, a*k*10, `Det finns ${a+b} delar. En del är ${N((a+b)*k*10)} / ${a+b} = ${k*10} kr.`]; },
    () => { const m = rnd(3,9), n = rnd(4,6), x = m+rnd(1,5); return [`Medelvärdet av ${n} tal är ${m}. Ett tal till läggs till, och det är ${x+n*2}.<br>Hur stor är summan av alla talen?`, n*m+x+n*2, `Summan av de första talen är ${n} · ${m} = ${n*m}. Lägg till det nya talet.`]; },
    () => { const d = rnd(2,6), v = pick([60,80,90]), h = v*d/2; return [`En buss kör ${v} km/h.<br>Hur långt hinner den på ${N(d/2)} timmar? Svara i km.`, h, `På en timme kör den ${v} km. På en halvtimme ${v/2} km.`]; }]}[v];
  const [t,a,h] = pick(L)(); return U(story(t), a, P('Vad vet du? Vad ska du ta reda på?') + P(h), 'problem46');
}
