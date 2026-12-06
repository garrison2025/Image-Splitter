import assert from 'node:assert/strict';
export function protectContact(html,address){
 assert(/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(address),'Invalid public contact address');
 // Cloudflare documents email_off markers to opt specific public addresses out of obfuscation.
 // The generated HTML contains the two actual mailto anchors (English and Spanish).
 const link='<a class="legal-link" href="mailto:'+address+'">'+address+'</a>';
 const wrapped='<!--email_off-->'+link+'<!--/email_off-->';
 // Idempotent for the isolated production SEO dry run.
 const plain=html.replaceAll(wrapped,link);
 const count=plain.split(link).length-1;assert.equal(count,2,'Expected the two language-specific contact anchors');
 return plain.replaceAll(link,wrapped);
}
