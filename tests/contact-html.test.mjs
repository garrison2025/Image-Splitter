import test from 'node:test';
import assert from 'node:assert/strict';
import {protectContact} from '../scripts/contact-html.mjs';
test('protect both generated contact anchors without altering other content, idempotently',()=>{const mail='contact@example.com',a='<a class="legal-link" href="mailto:'+mail+'">'+mail+'</a>',html='<main>'+a+'<p>support</p>'+a+'</main>',out=protectContact(html,mail);assert.equal(out.split('<!--email_off-->').length-1,2);assert.equal(protectContact(out,mail),out);assert.equal(out.replaceAll('<!--email_off-->','').replaceAll('<!--/email_off-->',''),html);assert.throws(()=>protectContact(a,mail));assert.throws(()=>protectContact(html,'"><script>bad</script>'))});
