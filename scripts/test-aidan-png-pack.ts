import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { inspectRgbaPng, validatePngPack } from './validate-aidan-png-pack';

const crcTable=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}return t;})();
function crc32(b:Buffer){let c=0xffffffff;for(const v of b)c=crcTable[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
const be32=(n:number)=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
function chunk(type:string,payload:Buffer){const t=Buffer.from(type);return Buffer.concat([be32(payload.length),t,payload,be32(crc32(Buffer.concat([t,payload])))]);}
function png(width:number,height:number,rgba:(x:number,y:number)=>[number,number,number,number]) {
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(width,0);ihdr.writeUInt32BE(height,4);ihdr[8]=8;ihdr[9]=6;
  const rows:Buffer[]=[];
  for(let y=0;y<height;y++){const row=Buffer.alloc(width*4+1);row[0]=0;for(let x=0;x<width;x++){const p=rgba(x,y);for(let c=0;c<4;c++)row[1+x*4+c]=p[c];}rows.push(row);}
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))]);
}
const expected=Array.from({length:24},(_,i)=>({id:`layer-${i}`,runtime_export_filename:`layer-${i}.png`}));
const entries=expected.map((e,i)=>({fileName:e.runtime_export_filename,data:png(2,2,(x,y)=>x===0&&y===0?[i+1,20,30,255]:[0,0,0,0])}));
const accepted=validatePngPack(entries,expected,{width:2,height:2});
assert.equal(accepted.ok,true,accepted.errors.join('\n'));
assert.equal(accepted.files.length,24);
assert.equal(inspectRgbaPng(entries[0].data).alphaNonZero,1);

const missing=validatePngPack(entries.slice(1),expected,{width:2,height:2});
assert.equal(missing.ok,false);assert.ok(missing.errors.some(e=>e.includes('Missing PNG exports')));
const duplicateFilename=validatePngPack([...entries,{...entries[0]}],expected,{width:2,height:2});
assert.equal(duplicateFilename.ok,false);assert.ok(duplicateFilename.errors.some(e=>e.includes('duplicate filenames')));
const unexpectedFilename=validatePngPack([...entries,{fileName:'unexpected.png',data:entries[0].data}],expected,{width:2,height:2});
assert.equal(unexpectedFilename.ok,false);assert.ok(unexpectedFilename.errors.some(e=>e.includes('Unexpected PNG exports')));
const unreadable=validatePngPack(entries.map((e,i)=>i===0?{...e,data:Buffer.from('not-a-png')}:e),expected,{width:2,height:2});
assert.equal(unreadable.ok,false);assert.ok(unreadable.errors.some(e=>e.includes('Invalid PNG signature')));

const duplicate=validatePngPack(entries.map((e,i)=>i===1?{...e,data:entries[0].data}:e),expected,{width:2,height:2});
assert.equal(duplicate.ok,false);assert.ok(duplicate.errors.some(e=>e.includes('duplicate')));
const transparent=validatePngPack(entries.map((e,i)=>i===0?{...e,data:png(2,2,()=>[0,0,0,0])}:e),expected,{width:2,height:2});
assert.equal(transparent.ok,false);assert.ok(transparent.errors.some(e=>e.includes('fully transparent')));
const wrongSize=validatePngPack(entries,expected,{width:3,height:2});
assert.equal(wrongSize.ok,false);assert.ok(wrongSize.errors.some(e=>e.includes('expected canvas')));
const corrupt=Buffer.from(entries[0].data);corrupt[0]=0;
assert.throws(()=>inspectRgbaPng(corrupt),/signature/);
const badCrc=Buffer.from(entries[0].data);badCrc[badCrc.length-5]^=1;
assert.throws(()=>inspectRgbaPng(badCrc),/CRC/);
const rgb=png(2,2,()=>[0,0,0,255]); // RGBA is still required; the validator rejects opaque-only content.
const opaque=validatePngPack(entries.map((e,i)=>i===0?{...e,data:rgb}:e),expected,{width:2,height:2});
assert.equal(opaque.ok,false);assert.ok(opaque.errors.some(e=>e.includes('no transparent pixels')));
console.log('Pak Guru Aidan PNG pack fixtures passed: 24 spec-linked names, PNG signature/chunks/CRC, zlib decode, RGBA8, dimensions, visible/transparent alpha, unique filenames, unexpected/missing entries and decoded pixel payloads. All fixtures are in-memory bytes; no PNG files are written.');
