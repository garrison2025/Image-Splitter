/** Preserve authored text while giving lengthy prose readable sentence groups. */
export function guideParagraphs(text,lang='en'){
 const source=String(text??'').trim();if(!source)return [];if(source.length<=270)return [source];
 const sentences=[...new Intl.Segmenter(lang,{granularity:'sentence'}).segment(source)].map(x=>x.segment.trim()).filter(Boolean);
 const paragraphs=[];let current='';let count=0;
 for(const sentence of sentences){if(current&&(current.length+1+sentence.length>310||count>=3)){paragraphs.push(current);current='';count=0}current+=(current?' ':'')+sentence;count++}
 if(current)paragraphs.push(current);return paragraphs;
}
