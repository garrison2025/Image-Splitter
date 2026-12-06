import {canvas,ctx,sample,release,encode} from './raster.mjs';
import {workedExamples} from './worked-examples.mjs';
export async function exampleFiles(mode,lang='en'){
 const r=workedExamples[mode];if(!r)throw Error('Example not found');
 if(r.gif){const frames=[];try{for(let i=0;i<3;i++){const c=canvas(...r.input);const g=ctx(c);g.fillStyle=['#4949cb','#2e9d80','#f2a65a'][i];g.fillRect(15+i*25,20,50,55);frames.push({canvas:c,delay:100+i*100,loop:0})}const {gifExport}=await import('./gif.mjs');const items=await gifExport(frames,{gifMode:'tiles',rows:1,cols:1,gifLoopMode:'source',gifSpeed:100,gifRange:'frames',frameStart:1,frameEnd:0});return[new File([items[0].blob],'worked-example.gif',{type:'image/gif'})]}finally{frames.forEach(f=>release(f.canvas))}}
 const art=sample();
 async function image(size,kind,name,second=false){const c=canvas(...size),g=ctx(c);try{
  if(kind==='invert'){g.fillStyle='#0a64f0';g.fillRect(0,0,c.width,c.height)}
  else if(kind==='recolor'||kind==='green'){g.fillStyle=kind==='recolor'?'#0066ff':'#00ff00';g.fillRect(0,0,c.width,c.height);g.fillStyle='#ffd383';g.fillRect(c.width*.25,c.height*.25,c.width*.5,c.height*.5)}
  else if(kind==='overlay'){g.fillStyle='#f39a43';g.beginPath();g.arc(c.width/2,c.height/2,Math.min(c.width,c.height)*.4,0,Math.PI*2);g.fill()}
  else if(kind==='perspective'){g.fillStyle='#263450';g.fillRect(0,0,c.width,c.height);g.fillStyle='#f6e9ca';g.beginPath();[[.15,.2],[.85,.1],[.9,.85],[.1,.9]].forEach(([x,y],i)=>i?g.lineTo(x*c.width,y*c.height):g.moveTo(x*c.width,y*c.height));g.closePath();g.fill();g.strokeStyle='#85715c';g.lineWidth=5;for(let i=1;i<=4;i++){g.beginPath();g.moveTo(c.width*.22,c.height*(.23+i*.1));g.lineTo(c.width*.75,c.height*(.17+i*.1));g.stroke()}}
  else{if(second){g.translate(c.width,0);g.scale(-1,1)}g.drawImage(art,0,0,c.width,c.height);g.setTransform(1,0,0,1,0,0);if(kind==='dark'){g.fillStyle='rgba(12,20,35,.65)';g.fillRect(0,0,c.width,c.height)}}
  return new File([await encode(c,'png')],name,{type:'image/png'})
 }finally{release(c)}}
 try{const a=[await image(r.input,r.kind,'worked-example.png')];if(r.second)a.push(await image(r.second,r.secondKind,'worked-example-2.png',true));return a}finally{release(art)}
}
