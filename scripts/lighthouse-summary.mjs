import fs from 'node:fs';
const dir='test-results/lighthouse', results=[];
for(const name of ['home','poster','spanish','home-desktop']){
 const r=JSON.parse(fs.readFileSync(dir+'/'+name+'.json','utf8'));if(r.runtimeError)throw Error(name+': '+r.runtimeError.message);
 const score=id=>r.categories[id]?.score, metric=id=>r.audits[id]?.numericValue;
 const row={name,performance:score('performance'),accessibility:score('accessibility'),bestPractices:score('best-practices'),lcpMs:metric('largest-contentful-paint'),cls:metric('cumulative-layout-shift'),tbtMs:metric('total-blocking-time')};
 if(!Object.values(row).slice(1).every(Number.isFinite))throw Error('Missing lab data: '+name);results.push(row);
}
fs.writeFileSync(dir+'/summary.json',JSON.stringify(results,null,2));console.table(results);
// Establish a measured baseline before imposing score thresholds; no fake production CWV or SEO pass.
