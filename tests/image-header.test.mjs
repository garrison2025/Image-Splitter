import test from 'node:test';import assert from 'node:assert/strict';import {imageHeader} from '../editor/src/image-header.mjs';import {checkPixels} from '../editor/src/geometry.mjs';
test('PNG size preflight and oversized rejection',()=>{const b=new Uint8Array(24);b.set([137,80,78,71,13,10,26,10]);b.set([73,72,68,82],12);const v=new DataView(b.buffer);v.setUint32(16,1200);v.setUint32(20,900);assert.deepEqual(imageHeader(b,'image/png'),{width:1200,height:900});v.setUint32(16,100000);assert.throws(()=>{const a=imageHeader(b,'image/png');checkPixels(a.width,a.height)});assert.throws(()=>imageHeader(b.slice(0,12),'image/png'))});
test('JPEG SOF size preflight',()=>{const b=new Uint8Array([255,216,255,192,0,8,8,2,88,3,32,1]);assert.deepEqual(imageHeader(b,'image/jpeg'),{width:800,height:600})});
test('GIF dimensions and corrupt headers',()=>{const b=Uint8Array.from([71,73,70,56,57,97,20,0,30,0]);assert.deepEqual(imageHeader(b,'image/gif'),{width:20,height:30});assert.throws(()=>imageHeader(b,'image/jpeg'))});

import {bmpHeader,bmpPixels} from '../editor/src/bmp.mjs';
test('BMP preflight, BGR conversion, row padding and truncation rejection',()=>{const b=new Uint8Array(70),v=new DataView(b.buffer);b.set([66,77]);v.setUint32(2,70,true);v.setUint32(10,54,true);v.setUint32(14,40,true);v.setInt32(18,2,true);v.setInt32(22,2,true);v.setUint16(26,1,true);v.setUint16(28,24,true);b.set([255,0,0,255,255,255,0,0,0,0,255,0,255,0,0,0],54);assert.deepEqual(imageHeader(b,'image/bmp'),{width:2,height:2});assert.deepEqual([...bmpPixels(b,bmpHeader(b))],[255,0,0,255,0,255,0,255,0,0,255,255,255,255,255,255]);assert.throws(()=>bmpPixels(b.slice(0,69),bmpHeader(b)));v.setUint32(30,1,true);assert.throws(()=>bmpHeader(b))});

import {detectImageType,resolveImageType,assertStaticPng} from '../editor/src/image-header.mjs';
test('signature detection accepts missing or generic MIME and rejects mismatches',()=>{
 const png=Uint8Array.from([137,80,78,71,13,10,26,10]);
 assert.equal(detectImageType(png),'image/png');
 assert.equal(resolveImageType(png,''),'image/png');
 assert.equal(resolveImageType(png,'application/octet-stream'),'image/png');
 assert.throws(()=>resolveImageType(png,'image/jpeg'),/does not match/);
 assert.equal(detectImageType(Uint8Array.from([137,80,78,71,0,0,0,0])),null);
 assert.equal(resolveImageType(Uint8Array.from([66,77]),'image/x-ms-bmp'),'image/bmp');
 assert.equal(detectImageType(Uint8Array.from([71,73,70,56,57,97])),'image/gif');
});
const pngChunk=(kind,size)=>{const b=new Uint8Array(size+12);new DataView(b.buffer).setUint32(0,size);b.set([...kind].map(c=>c.charCodeAt(0)),4);return b};
test('static PNG preflight rejects APNG even after a large metadata chunk',async()=>{
 const signature=Uint8Array.from([137,80,78,71,13,10,26,10]),ihdr=pngChunk('IHDR',13),large=pngChunk('tEXt',1024*1024),idat=pngChunk('IDAT',1),actl=pngChunk('acTL',8);
 const still=new Blob([signature,ihdr,idat]);
 await assertStaticPng(still,new Uint8Array(await still.arrayBuffer()));
 const animated=new Blob([signature,ihdr,large,actl,idat]);
 await assert.rejects(assertStaticPng(animated,new Uint8Array(await animated.slice(0,1024*1024).arrayBuffer())),/Animated PNG/);
 const broken=new Blob([signature,ihdr,large.slice(0,10)]);
 await assert.rejects(assertStaticPng(broken,new Uint8Array(await broken.arrayBuffer())),/PNG chunk structure/);
});
