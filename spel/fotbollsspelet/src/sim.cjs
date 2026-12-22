const fs=require('fs');const D=JSON.parse(fs.readFileSync(__dirname+'/data.json'));
eval(fs.readFileSync(__dirname+'/motor.js','utf8')+';globalThis.M={REGLER,LAG,lasSasong,datorlag,datorbyten,datorval,spelaEtapp,tabell,facit,basta,vantat,pris,tillganglig,hittills}');
const m=M;
for(const niva of ['lagom','tuff','expert']){ const med=[];
 for(const rad of D.slice(0,15)){ const S=m.lasSasong(rad);
  let L=m.datorlag(S,niva,'x7'); 
  // kunnig spelare: Kalkylator utan brus + 2 byten; passiv: samma utan byten
  const spel=(blick,byten,b=1)=>{const sp=m.REGLER.svarighet[niva],o={...sp};m.REGLER.svarighet.prov={blick,byten,budget:b};let l=m.datorlag(S,'prov','me')[5];return l};
  let kun=spel(1,2),pas=spel(.6,0);
  const res=[],resP=[];const t0=Date.now();
  for(let e=0;e<9;e++){ if(e){L=L.map((l,i)=>m.datorbyten(S,l,i,e,niva,'x7'));m.REGLER.svarighet.prov={blick:1,byten:2};kun=m.datorbyten(S,kun,5,e,'prov','me');}
   const a=L.map(l=>m.spelaEtapp(S,l,e).p);res.push([m.spelaEtapp(S,kun,e).p,...a]);resP.push([m.spelaEtapp(S,pas,e).p,...a]);}
  const f=m.facit(S,S.budget), plats=r=>m.tabell(r).findIndex(x=>x.i===0)+1, tot=r=>r.reduce((s,x)=>s+x[0],0);
  med.push([S.id,'kunnig',plats(res),tot(res),'passiv',plats(resP),tot(resP),'dator',m.tabell(res).filter(x=>x.i).map(x=>x.tot).sort((a,b)=>b-a).join(' '),'facit',f.v,(Date.now()-t0)+'ms']);
  if(rad===D[1]&&niva==='expert'){for(let i=0;i<9;i++)console.log(m.LAG[i].namn,m.datorlag(S,niva,'x7')[i].xi.map(id=>S.perId.get(id).namn+' '+S.perId.get(id).pris[0]/10).join(', '));console.log('FACIT',f.form,f.xi.map(id=>S.perId.get(id).namn+' '+S.perId.get(id).pris[0]/10).join(', '))}
 } console.log(niva);med.forEach(x=>console.log(x.join(' ')));}
