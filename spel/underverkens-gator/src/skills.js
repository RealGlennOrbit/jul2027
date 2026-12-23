'use strict';
/* ================= Kursplanen: områden och förmågor ================= */
const AREAS = {
  TAL:'Taluppfattning och tals användning', ALG:'Algebra', GEO:'Geometri',
  STAT:'Sannolikhet och statistik', SAMB:'Samband och förändring', PROB:'Problemlösning'
};
const SKILLS = {
  antal:['TAL','Antal, ordning och jämföra tal'], tiokompisar:['TAL','Dela upp tal'],
  pm10:['TAL','Plus och minus 0–10'], pm20:['TAL','Plus och minus 0–20'],
  pos100:['TAL','Tiotal och ental (0–100)'], huvud100:['TAL','Huvudräkning 0–100'],
  pengar:['TAL','Pengar och växel'], ganger:['TAL','Multiplikation'], division:['TAL','Division'],
  pos1000:['TAL','Positionssystemet 0–1000'], huvud1000:['TAL','Huvudräkning med hundratal'],
  skriftlig:['TAL','Skriftlig + och − (uppställning)'], brak:['TAL','Enkla bråk'], rimlighet:['TAL','Rimlighet och överslag'],
  monster:['ALG','Mönster och talföljder'], likhet:['ALG','Likhetstecknet och obekanta tal'], program:['ALG','Stegvisa instruktioner (programmering)'],
  former:['GEO','Former (2D)'], kroppar:['GEO','Kroppar: klot, kon, cylinder, rätblock'], lage:['GEO','Lägesord'],
  symmetri:['GEO','Symmetri'], skala:['GEO','Skala: förstoring och förminskning'], matning:['GEO','Mätning: längd, massa, volym'], tid:['GEO','Klockan och tid'],
  diagram:['STAT','Tabeller och diagram'], slump:['STAT','Slumpmässiga händelser'],
  dubbelt:['SAMB','Dubbelt, hälften och proportionalitet'],
  problem:['PROB','Textuppgifter och problemlösning'], logik:['PROB','Logiska pussel och strategi'],
  // Åk 4–6
  stora:['TAL','Stora tal och avrundning'], huvud:['TAL','Huvudräkning med stora tal'], upps:['TAL','Uppställning med stora tal'], ganger46:['TAL','Tabellerna 6–9'], tio:['TAL','Gånger och delat med 10, 100 och 1000'],
  gangerstor:['TAL','Multiplikation med större tal'], divstor:['TAL','Division med större tal och rest'], prio:['TAL','Räkneordning'], neg:['TAL','Negativa tal'], dec:['TAL','Decimaltal'], brak46:['TAL','Bråk'], procent:['TAL','Procent'],
  ekv:['ALG','Ekvationer och uttryck'], foljd:['ALG','Talföljder och mönster'],
  area:['GEO','Omkrets, area och volym'], vinkel:['GEO','Vinklar'], enhet:['GEO','Enheter'], skala46:['GEO','Skala'], tid46:['GEO','Tid'],
  lage46:['STAT','Medelvärde, median och typvärde'], chans:['STAT','Sannolikhet och kombinationer'], diagram46:['STAT','Diagram'],
  koord:['SAMB','Koordinatsystem'], fart:['SAMB','Sträcka, tid och fart'],
  problem46:['PROB','Problem i flera steg'],
};
/* Hur säker spelaren är på en förmåga: 0 = inte tränat, 1 = behöver träna, 2 = på väg, 3 = säker */
const skillStatus = s => !s || !s.n ? 0 : s.n >= 6 && s.ok/s.n >= .8 ? 3 : s.ok/s.n >= .5 ? 2 : 1;
const sk = (t, skill) => { t.skill = skill; return t; };
