export const bannerTemplates=[
 {id:'midnight',label:'Midnight',colors:['#171337','#5146ae','#a69aff'],rows:1,cols:3,kind:'gradient'},
 {id:'citrus',label:'Citrus',colors:['#fff0b8','#f8a36b','#b63465'],rows:2,cols:3,kind:'gradient'},
 {id:'ocean',label:'Ocean',colors:['#052d36','#127c83','#6de2c2'],rows:3,cols:3,kind:'gradient'},
 {id:'ink',label:'Ink',colors:['#25253a','#25253a','#25253a'],rows:1,cols:1,kind:'solid'},
 {id:'aurora',label:'Aurora',colors:['#10203b','#317a9b','#b0f4dd'],rows:1,cols:3,kind:'rays'},
 {id:'paper',label:'Paper',colors:['#f4eddf','#c2a389','#966457'],rows:2,cols:3,kind:'blocks'},
 {id:'neon',label:'Neon',colors:['#141129','#533390','#fa75c7'],rows:1,cols:3,kind:'rings'},
 {id:'forest',label:'Forest',colors:['#19382e','#486846','#c6d6a0'],rows:3,cols:3,kind:'rays'}
];
export function postingPreview(tiles,posted,existing=0){const count=Math.max(0,Math.min(tiles.length,Math.floor(posted)));return [...tiles.slice().sort((a,b)=>a.n-b.n).slice(0,count).reverse().map(t=>({...t,kind:'new'})),...Array.from({length:Math.max(0,Math.min(30,Math.floor(existing)))},(_,i)=>({kind:'existing',id:i+1}))]}
export function renderBannerTemplate(g,w,h,t){const [a,b,c]=t.colors;if(t.kind==='solid'){g.fillStyle=a;g.fillRect(0,0,w,h);return}const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,a);grad.addColorStop(.55,b);grad.addColorStop(1,c);g.fillStyle=grad;g.fillRect(0,0,w,h);g.globalAlpha=.18;g.fillStyle=c;if(t.kind==='rays'){for(let i=0;i<8;i++){g.beginPath();g.moveTo(w*.15,h*1.2);g.lineTo(w*(.15+i*.22),-h*.2);g.lineTo(w*(.24+i*.22),-h*.2);g.closePath();g.fill()}g.globalAlpha=1;return}if(t.kind==='blocks'){for(let i=0;i<5;i++)g.fillRect(w*(.04+i*.23),h*(i%2?.24:.08),w*.18,h*.68);g.globalAlpha=1;return}if(t.kind==='rings'){g.strokeStyle=c;g.lineWidth=Math.max(3,h*.025);for(let i=1;i<=6;i++){g.beginPath();g.arc(w*.75,h*.5,h*i*.15,0,Math.PI*2);g.stroke()}g.globalAlpha=1;return}for(let i=0;i<3;i++){g.beginPath();g.ellipse(w*(.72+i*.12),h*(.1+i*.12),w*.24,h*.65,-.5,0,Math.PI*2);g.fill()}g.globalAlpha=1}
