import fs from 'node:fs';
const dir='test-results/lighthouse',results=[],raw=[];
const limits={performance:.90,accessibility:.95,bestPractices:.95,lcpMs:2500,cls:.10,tbtMs:200};
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
for(const name of ['home','poster','spanish','home-desktop']){
 const runs=[];
 for(let i=1;i<=3;i++){
  const r=JSON.parse(fs.readFileSync(dir+'/'+name+'-'+i+'.json','utf8'));if(r.runtimeError)throw Error(name+': '+r.runtimeError.message);
  const score=id=>r.categories[id]?.score,metric=id=>r.audits[id]?.numericValue;
  const row={performance:score('performance'),accessibility:score('accessibility'),bestPractices:score('best-practices'),lcpMs:metric('largest-contentful-paint'),cls:metric('cumulative-layout-shift'),tbtMs:metric('total-blocking-time')};
  if(!Object.values(row).every(Number.isFinite))throw Error('Missing lab data: '+name+' run '+i);
  runs.push(row);raw.push({name,run:i,...row});
 }
 const row={name,...Object.fromEntries(Object.keys(limits).map(k=>[k,median(runs.map(r=>r[k]))]))};results.push(row);
}
const failures=[];for(const row of results)for(const [key,limit] of Object.entries(limits))if((['performance','accessibility','bestPractices'].includes(key)?row[key]<limit:row[key]>limit))failures.push(row.name+' '+key+' '+row[key]+' violates '+limit);
fs.writeFileSync(dir+'/summary.json',JSON.stringify({type:'lab-median-of-three',limits,results,raw,failures},null,2));console.table(results);if(failures.length)throw Error(failures.join('; '));
