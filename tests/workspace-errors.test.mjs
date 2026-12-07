import test from 'node:test';
import assert from 'node:assert/strict';
import {workspaceErrorMessage} from '../editor/src/workspace-errors.mjs';

test('Spanish workspace translates known format and project failures without losing limits',()=>{
 assert.equal(workspaceErrorMessage(new Error('Animated PNG (APNG) is not supported; export static frames first'),'es'),'PNG animado (APNG) no compatible; exporta primero fotogramas estáticos');
 assert.equal(workspaceErrorMessage(new Error('Image content does not match the declared file type'),'es'),'El contenido de la imagen no coincide con el tipo de archivo declarado');
 assert.match(workspaceErrorMessage('ZIP exceeds 64 MiB; export a smaller selection','es'),/64 MiB/);
 assert.match(workspaceErrorMessage('Invalid or unsafe Image Splitter Lab project ZIP','es'),/no válido o no seguro/);
});
test('English, existing translations and unexpected diagnostics are preserved',()=>{
 const msg='Image exceeds the current device pixel budget';
 assert.equal(workspaceErrorMessage(new Error(msg),'en'),msg);
 assert.equal(workspaceErrorMessage('No hay imagen compatible','es'),'No hay imagen compatible');
 assert.equal(workspaceErrorMessage('Unexpected browser error','es'),'Unexpected browser error');
 assert.equal(workspaceErrorMessage('constructor','es'),'constructor');
});
