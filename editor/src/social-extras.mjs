export const bannerTemplates=[
 {id:'midnight',label:'Midnight',colors:['#171337','#5146ae','#a69aff'],rows:1,cols:3,kind:'gradient'},
 {id:'citrus',label:'Citrus',colors:['#fff0b8','#f8a36b','#b63465'],rows:2,cols:3,kind:'gradient'},
 {id:'ocean',label:'Ocean',colors:['#052d36','#127c83','#6de2c2'],rows:3,cols:3,kind:'gradient'},
 {id:'ink',label:'Ink',colors:['#25253a','#25253a','#25253a'],rows:1,cols:1,kind:'solid'}
];
export function postingPreview(tiles,posted,existing=0){const count=Math.max(0,Math.min(tiles.length,Math.floor(posted)));return [...tiles.slice().sort((a,b)=>a.n-b.n).slice(0,count).reverse().map(t=>({...t,kind:'new'})),...Array.from({length:Math.max(0,Math.min(30,Math.floor(existing)))},(_,i)=>({kind:'existing',id:i+1}))]}
export function renderBannerTemplate(g,w,h,t){const [a,b,c]=t.colors;if(t.kind==='solid'){g.fillStyle=a;g.fillRect(0,0,w,h);return}const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,a);grad.addColorStop(.55,b);grad.addColorStop(1,c);g.fillStyle=grad;g.fillRect(0,0,w,h);g.globalAlpha=.18;g.fillStyle=c;for(let i=0;i<3;i++){g.beginPath();g.ellipse(w*(.72+i*.12),h*(.1+i*.12),w*.24,h*.65,-.5,0,Math.PI*2);g.fill()}g.globalAlpha=1}
