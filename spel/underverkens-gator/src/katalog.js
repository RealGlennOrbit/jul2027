'use strict';
/* =====================================================================
   KATALOGEN – alla uppgiftstyper som går att träna på och lägga i egna rum.
   w = världen där övningen blir öppen i Träningsrummet. id används i sparade rum: byt aldrig ett id.
   ===================================================================== */
const O = (id, name, skill, w, gen) => ({id, name, skill, w, gen});
const OVN_MELLAN = [
  O('stora1','Tal upp till 10 000','stora',0,() => mPos(1)), O('avrunda1','Avrunda till tiotal och hundratal','stora',0,() => mAvrunda(1)), O('storhuvud1','Plus och minus med hela tiotal','huvud',0,() => mHuvud(1)),
  O('tabell69','Tabellerna 6, 7, 8 och 9','ganger46',0,() => mTabell()), O('storupps1','Uppställning upp till 10 000','upps',0,() => mUppst(0,1)), O('tio1','Gånger och delat med 10 och 100','tio',0,() => mTio(1)),
  O('foljd1','Talföljder','foljd',0,() => mFoljd(1)), O('omkrets','Omkrets','area',0,() => mOmkrets()), O('enhet1','Byt enhet','enhet',0,() => mEnhet(1)), O('tid1','Hur lång tid tar det?','tid46',0,() => mTid(1)),
  O('brakjmf','Jämför bråk','brak46',0,() => mBrakJmf()), O('problem1','Problem i två steg','problem46',0,() => mOrd(1)),
  O('stora2','Tal upp till 100 000','stora',1,() => mPos(2)), O('ganger1','Gånger med tvåsiffriga tal','gangerstor',1,() => mGanger(1)), O('div1','Dela större tal','divstor',1,() => mDiv(1)), O('prio1','Gånger före plus och minus','prio',1,() => mPrio(1)),
  O('area1','Area av rektanglar','area',1,() => mArea(1)), O('brakav1','En del av ett antal','brak46',1,() => mBrakAv(1)), O('braklika','Lika stora bråk','brak46',1,() => mBrakLika()), O('decjmf','Jämför decimaltal','dec',1,() => mDecJmf()), O('koord1','Koordinatsystem','koord',1,() => mKoord(1)),
  O('avrunda2','Avrunda till tusental','stora',2,() => mAvrunda(2)), O('storhuvud2','Plus och minus med hela hundratal','huvud',2,() => mHuvud(2)), O('ganger2','Gånger med tresiffriga tal','gangerstor',2,() => mGanger(2)), O('rest','Division med rest','divstor',2,() => mRest()),
  O('decpm1','Plus och minus med tiondelar','dec',2,() => mDecPM(1)), O('ekv1','Ekvationer','ekv',2,() => mEkv(1)), O('vinkel1','Rät, spetsig och trubbig','vinkel',2,() => mVinkel(1)), O('medel','Medelvärde','lage46',2,() => mLage('medel')), O('cirkel','Radie och diameter','area',2,() => mCirkel()), O('linjediagram','Linjediagram','diagram46',2,() => mDiagram()), O('problem2','Klurigare problem','problem46',2,() => mOrd(2)),
  O('neg1','Under noll','neg',3,() => mNeg(1)), O('bdp','Bråk, decimaltal och procent','procent',3,() => mBDP()), O('procent1','10, 25 och 50 procent','procent',3,() => mProcent(1)), O('brakpm','Plus och minus med bråk','brak46',3,() => mBrakPM()), O('skalaplan','Skala på ritningar','skala46',3,() => mSkala()), O('chans','Sannolikhet','chans',3,() => mChans()), O('tid2','Tid över flera timmar','tid46',3,() => mTid(2)), O('prio2','Räkna med parenteser','prio',3,() => mPrio(2)),
  O('decpm2','Plus och minus med hundradelar','dec',4,() => mDecPM(2)), O('decganger','Gånger med decimaltal','dec',4,() => mDecGg()), O('tio2','Gånger och delat med 1000','tio',4,() => mTio(2)), O('volym','Volym','area',4,() => mVolym()), O('median','Median','lage46',4,() => mLage('median')), O('typvarde','Typvärde','lage46',4,() => mLage('typ')), O('foljd2','Hitta regeln','foljd',4,() => mFoljd(2)), O('uttryck','Uttryck med bokstäver','ekv',4,() => mUttryck()), O('brakav2','Flera delar av ett antal','brak46',4,() => mBrakAv(2)), O('div2','Dela tresiffriga tal','divstor',4,() => mDiv(2)),
  O('procent2','Rea och prishöjningar','procent',5,() => mProcent(2)), O('ekv2','Ekvationer i två steg','ekv',5,() => mEkv(2)), O('fart','Sträcka, tid och fart','fart',5,() => mFart()), O('area2','Area av trianglar','area',5,() => mArea(2)), O('vinkel2','Räkna ut vinklar','vinkel',5,() => mVinkel(2)), O('neg2','Räkna med negativa tal','neg',5,() => mNeg(2)), O('koord2','Koordinater under noll','koord',5,() => mKoord(2)), O('enhet2','Enheter med decimaltal','enhet',5,() => mEnhet(2)), O('komb','Kombinationer','chans',5,() => mKomb()), O('ganger3','Tvåsiffrigt gånger tvåsiffrigt','gangerstor',5,() => mGanger(3)), O('problem3','Problem i flera steg','problem46',5,() => mOrd(3)),
  O('stora3','Tal upp till en miljon','stora',6,() => mPos(3)), O('tio3','Decimaltal gånger 10, 100 och 1000','tio',6,() => mTio(3)), O('storupps2','Uppställning upp till 100 000','upps',6,() => mUppst(0,2)),
];
OVN_LAG.forEach(o => o.niva = 'lag'); OVN_MELLAN.forEach(o => o.niva = 'mellan');
const KATALOG = Object.fromEntries([...OVN_LAG, ...OVN_MELLAN].map(o => [o.id, o]));
/* En uppgift ur katalogen. Uppgifter för de yngsta har svarsalternativ, de andra skrivs in. */
function uppgift(id){ const o = KATALOG[id], t = o.gen(); if(o.niva === 'lag') t.kp = o.w >= 3; return t; }
/* Flera uppgifter utan att samma fråga kommer två gånger, om det går. */
function utan(f, n){ const s = new Set(); return repeat(n, i => { let t; for(let k = 0; k < 12; k++){ t = f(i); if(!s.has(t.prompt)) break; } s.add(t.prompt); return t; }); }

/* ================= Världarna för åk 4–6 =================
   Q(namn, ikon, text, uppgiftstyper): sju uppgifter dras jämnt ur typerna. */
const Q = (name, icon, intro, ids) => ({name, icon, intro, type:'quiz', tasks:() => { const l = shuffle([...ids]); return utan(i => uppgift(l[i % l.length]), 7); }});
const HANOI = (name, rings, intro) => ({name, icon:'hanoi', type:'hanoi', rings, intro});
const RUM_MELLAN = [
  ['Början av åk 4', [
    Q('Talens port','stort','Tal upp till 10 000.',['stora1']), Q('Tabellernas trappa','times','Tabellerna 6, 7, 8 och 9.',['tabell69']), Q('Stenhuggarnas summa','pm','Räkna med hela tiotal i huvudet.',['storhuvud1']),
    Q('Runt pyramiden','ruler','Omkrets är sträckan runt om.',['omkrets']), Q('Nästan rätt','est','Avrunda talen.',['avrunda1']), HANOI('Ringtornet',4,'Fyra ringar! Flytta dem till det gröna tornet.'),
    Q('Nollornas gång','times','Gånger och delat med 10 och 100.',['tio1']), Q('Karavanens tidtabell','clock','Räkna ut tider.',['tid1']), Q('Skrivarens rum','written','Ställ upp talen på ett papper.',['storupps1']),
    Q('Delat bröd','frac','Vilket bråk är störst?',['brakjmf']), Q('Måttens kammare','unit','Byt enhet.',['enhet1']), Q('Faraos kammare','crown','Visa vad du har lärt dig!',['problem1','tabell69','stora1','tio1','omkrets','foljd1'])]],
  ['Åk 4', [
    Q('Tiotusen blad','stort','Tal upp till 100 000.',['stora2']), Q('Trappstegen','times','Dela upp talet och multiplicera.',['ganger1']), Q('Rabatternas yta','grow','Arean är hur mycket som får plats inuti.',['area1']),
    Q('Dela skörden','div','Dela större tal.',['div1']), Q('Gånger går först','prio','I vilken ordning ska du räkna?',['prio1']), {name:'Stenblocken', icon:'block', type:'push', levels:PUSHM.slice(0,2), intro:'Knuffa stenarna till de gyllene plattorna.'},
    Q('Blommornas bråk','frac','En del av ett antal.',['brakav1']), Q('Lika mycket','eq','Olika bråk kan vara lika stora.',['braklika']), Q('Efter kommat','dec','Vilket decimaltal är störst?',['decjmf']),
    Q('Kartan över trädgården','koord','Hitta punkten i koordinatsystemet.',['koord1']), Q('Vattnets mönster','seq','Hur fortsätter talen?',['foljd1']), Q('Kungens trädgård','crown','Problem i två steg.',['problem1','ganger1','area1','div1','prio1'])]],
  ['Början av åk 5', [
    Q('Åskådarna','stort','Avrunda till tusental.',['avrunda2']), Q('Loppets tider','dec','Plus och minus med tiondelar.',['decpm1']), Q('Hundratals hopp','pm','Räkna med hela hundratal.',['storhuvud2']),
    Q('Diskuskastarna','times','Gånger med tresiffriga tal.',['ganger2']), Q('Några blir över','div','Division med rest.',['rest']), {name:'Programmera löparen', icon:'prog', type:'prog', repeat:true, levels:PROGM.slice(0,2), intro:'Bygg ett program som leder löparen till kistan. Ett kommando kan gå flera steg.'},
    Q('Vinkelsalen','vinkel','Rät, spetsig eller trubbig?',['vinkel1']), Q('Medelresultatet','chart','Räkna ut medelvärdet.',['medel']), Q('Diskusens mått','shapes','Radie och diameter.',['cirkel']),
    Q('Gudens gåta','xyz','Vilket tal är x?',['ekv1']), Q('Dagen i Olympia','chart','Läs av linjediagrammet.',['linjediagram']), Q('Zeus tron','crown','Klurigare problem.',['problem2','decpm1','ekv1','medel','rest'])]],
  ['Åk 5', [
    Q('Under noll','neg','Räkna med tal under noll.',['neg1']), Q('Tre sätt att skriva','proc','Bråk, decimaltal och procent.',['bdp']), Q('Marmorns delar','frac','Plus och minus med bråk.',['brakpm']),
    Q('Byggmästarens ritning','grow','Räkna med skala.',['skalaplan']), Q('Parentesernas pelare','prio','Räkna parentesen först.',['prio2']), HANOI('Ringtornet',5,'Fem ringar! Tänk ut en plan.'),
    Q('Offergåvorna','proc','10, 25 och 50 procent.',['procent1']), Q('Gudinnans påse','dice','Hur stor är sannolikheten?',['chans']), Q('Långa resor','clock','Tider över flera timmar.',['tid2']),
    Q('Obekanta pilar','xyz','Lös ekvationerna.',['ekv1']), Q('Punkterna på golvet','koord','Läs av koordinaterna.',['koord1','koord2']), Q('Templets skatt','crown','Visa vad du har lärt dig i templet!',['problem2','procent1','neg1','bdp','brakpm'])]],
  ['Slutet av åk 5', [
    Q('Hundradelarna','dec','Plus och minus med hundradelar.',['decpm2']), Q('Gånger med komma','dec','Gånger med decimaltal.',['decganger']), Q('Gravens rymd','solids','Räkna ut volymen.',['volym']),
    Q('Tusen steg','times','Gånger och delat med 10, 100 och 1000.',['tio2']), Q('Mitten och vanligast','chart','Median och typvärde.',['median','typvarde']), {name:'Stenblocken', icon:'block', type:'push', levels:PUSHM.slice(2,4), intro:'Här behöver du tänka flera steg framåt.'},
    Q('Hitta regeln','seq','Hur många rutor har figuren?',['foljd2']), Q('Bokstavstal','xyz','Hur mycket är uttrycket värt?',['uttryck']), Q('Flera delar','frac','Till exempel tre fjärdedelar av 20.',['brakav2']),
    Q('Dela arvet','div','Dela tresiffriga tal.',['div2']), Q('Vagnens hjul','shapes','Cirklar och omkrets.',['cirkel','omkrets']), Q('Kungens grav','crown','Klurigare problem.',['problem2','volym','decpm2','uttryck','brakav2'])]],
  ['Åk 6', [
    Q('Marknaden på Rhodos','proc','Rea och prishöjningar.',['procent2']), Q('Bronsens vikt','unit','Byt enhet med decimaltal.',['enhet2']), Q('Två steg till x','xyz','Ekvationer i två steg.',['ekv2']),
    Q('Seglets yta','grow','Area av trianglar och okända sidor.',['area2']), Q('Skeppets fart','fart','Sträcka, tid och fart.',['fart']), {name:'Programmera skeppet', icon:'prog', type:'prog', repeat:true, levels:PROGM.slice(2,4), intro:'Svårare banor. Du får bara använda ett extra kommando.'},
    Q('Vinklarnas fäste','vinkel','Räkna ut den okända vinkeln.',['vinkel2']), Q('Djupet i hamnen','neg','Räkna med negativa tal.',['neg2']), Q('Fyra hörn av kartan','koord','Koordinater under noll.',['koord2']),
    Q('Hur många sätt?','dice','Räkna kombinationer.',['komb']), Q('Stora multiplikationen','times','Tvåsiffrigt gånger tvåsiffrigt.',['ganger3']), Q('Helios fackla','crown','Problem i flera steg.',['problem3','procent2','fart','ekv2','area2'])]],
  ['Slutet av åk 6', [
    Q('Miljonens trappa','stort','Tal upp till en miljon.',['stora3']), Q('Kommat vandrar','dec','Decimaltal gånger 10, 100 och 1000.',['tio3']), Q('Arkivet i Alexandria','written','Ställ upp stora tal.',['storupps2']),
    Q('Procentens ljus','proc','Procent på alla sätt.',['procent2','bdp','procent1']), Q('Bråkens brygga','frac','Alla sorters bråk.',['brakpm','brakav2','braklika','brakjmf']), {name:'Sista stenen', icon:'block', type:'push', levels:PUSHM.slice(4), intro:'Spelets svåraste stenblock. Ta det lugnt och ångra om det behövs.'},
    Q('Fyrens geometri','vinkel','Area, volym och vinklar.',['area2','volym','vinkel2','cirkel']), Q('Fyrvaktarens logg','chart','Statistik och diagram.',['medel','median','linjediagram','typvarde']), Q('Chansernas hav','dice','Sannolikhet och kombinationer.',['chans','komb']),
    {name:'Labyrinten', icon:'prog', type:'prog', repeat:true, levels:PROGM.slice(4), intro:'De längsta programmen i spelet.'}, Q('Algebrans ljus','xyz','Ekvationer, uttryck och mönster.',['ekv2','uttryck','foljd2']), Q('Slutprovet','crown','Visa allt du kan!',['problem3','procent2','ekv2','fart','decpm2','neg2','area2'])]],
];
const VARLDAR = {
  lag: WORLDS_LAG.map(w => ({...w, key:w.id})),
  mellan: WORLDS_LAG.map((w,i) => ({...w, key:'m-'+w.id, grade:RUM_MELLAN[i][0], rooms:RUM_MELLAN[i][1], keypad:true})),
};
const NIVA = {lag:'Åk 1–3', mellan:'Åk 4–6'};
let WORLDS = VARLDAR.lag, OVN = OVN_LAG;
for(const l of Object.values(VARLDAR)) l.forEach((w,i) => { w.idx = i; w.art = ART[w.id]; });
/* Repetition: en uppgift från en tidigare värld, oftast den förra */
function reviewTask(wi){
  const w = Math.random() < .65 ? wi-1 : rnd(0, wi-1);
  const t = WORLDS === VARLDAR.lag ? REVIEW_LAG[w]() : uppgift(pick(OVN_MELLAN.filter(o => o.w === w)).id);
  t.review = true; return t;
}
