export const platformSpecs={
 discord:[
 {id:'server',label:'Server banner',width:960,height:540,source:'https://support.discord.com/hc/en-us/articles/360028716472-Server-Banners',note:'Recommended 16:9 server banner; keep the top 48 pixels uncluttered.'},
 {id:'profile',label:'User profile',width:680,height:240,source:'https://support.discord.com/hc/en-us/articles/4403147417623-Custom-Profiles',note:'Current documented minimum for a user profile banner; Nitro and under 10 MB.'},
 {id:'per-server',label:'Per-server profile',width:600,height:240,source:'https://support.discord.com/hc/en-us/articles/4409388345495-Per-Server-Profiles',note:'Documented recommended minimum for per-server profiles; Nitro and under 10 MB.'}
 ],
 instagram:[
 {id:'square',label:'1:1',width:1080,height:1080},
 {id:'portrait',label:'4:5',width:1080,height:1350},
 {id:'photo-3-4',label:'3:4',width:1080,height:1440},
 {id:'landscape',label:'Landscape',width:1080,height:566}
 ]
};
export const instagramPhotoSource='https://my.workplace.com/help/instagram/1631821640426723';
export const specsChecked='2026-12-06';

export const reviewBy='2027-03-06';
const yt='https://support.google.com/youtube/answer/10456525';
const x='https://help.x.com/en/managing-your-account/common-issues-when-uploading-profile-photo';
platformSpecs.banners=[
 {id:'youtube',label:'YouTube channel',width:2560,height:1440,source:yt,surface:'channel banner',accountType:'channel',safeArea:{width:1544,height:423},cropBehavior:'Device-dependent central crop',note:'Recommended 2560 × 1440. Minimum 2048 × 1152; central text area scaled from minimum 1235 × 338; at most 6 MB.'},
 {id:'x',label:'X header',width:1500,height:500,source:x,surface:'profile header',accountType:'profile',safeArea:{width:1500,height:380},cropBehavior:'Top and bottom may crop by 60 px',note:'Recommended 1500 × 500; display crops vary.'}
];
for(const [group,items] of Object.entries(platformSpecs))for(const p of items){p.evidence_url=p.source||(group==='instagram'?instagramPhotoSource:null);p.verified_at=specsChecked;p.review_by=reviewBy;p.status='VERIFIED';p.surface=p.surface||(group==='instagram'?'photo upload':p.label);p.accountType=p.accountType||(group==='instagram'?'photo post':p.id);p.safeArea=p.safeArea||(p.id==='server'?{width:960,height:492,top:48}:null);p.cropBehavior=p.cropBehavior||(group==='instagram'?'Photo ratio, not profile thumbnail guarantee':'Display varies');p.customAllowed=true}
export function presetStatus(p,now=new Date()){const t=new Date(now).getTime(),a=Date.parse(p?.verified_at),b=Date.parse(p?.review_by);return p?.status==='VERIFIED'&&/^https:\/\//.test(p.evidence_url||'')&&Number.isFinite(t)&&Number.isFinite(a)&&Number.isFinite(b)&&b>a&&t>=a&&t<b?'VERIFIED':'UNVERIFIED'}
export function presetCaption(p,now){return presetStatus(p,now)==='VERIFIED'?p.label:p.label+' (custom)'}
