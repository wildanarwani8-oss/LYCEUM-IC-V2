import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { validatePsd } from './validate-aidan-psd-binary';

const spec=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json','utf8'));
const expected={width:spec.document.proposed_master_canvas_px[0],height:spec.document.proposed_master_canvas_px[1],layerNames:spec.layer_contract.entries.map((e:any)=>e.psd_layer_name),folderNames:spec.layer_contract.groups.map((g:any)=>g.name),folderByLayer:Object.fromEntries(spec.layer_contract.groups.flatMap((g:any)=>g.members.map((id:string)=>[id,g.name])))};
const be16=(n:number)=>{const b=Buffer.alloc(2);b.writeUInt16BE(n);return b;};
const be32=(n:number)=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
const text=(s:string)=>Buffer.from(s,'latin1');
function block(key:string,payload:Buffer) {
  return Buffer.concat([text('8BIM'),text(key),be32(payload.length),payload,payload.length%2?Buffer.from([0]):Buffer.alloc(0)]);
}
function layerRecord(name:string,divider:number|null,compression=0,corrupt=false) {
  const isContent=divider===null;
  const bounds=Buffer.concat([be32(0),be32(0),be32(isContent?1:0),be32(isContent?1:0)]);
  const channelLength=corrupt?2:compression===0?3:compression===1?6:2+deflateSync(Buffer.from([127])).length;
  const channels=isContent?Buffer.concat([be16(0),be32(channelLength),be16(1),be32(channelLength),be16(2),be32(channelLength)]):Buffer.alloc(0);
  const channelCount=be16(isContent?3:0);
  const pascal=Buffer.concat([Buffer.from([Math.min(255,Buffer.byteLength(name))]),Buffer.from(name).subarray(0,255)]);
  const pascalPadded=Buffer.concat([pascal,Buffer.alloc((4-pascal.length%4)%4)]);
  const unicode=Buffer.concat([be32([...name].length),Buffer.from([...name].map(ch=>ch.charCodeAt(0)).flatMap(n=>[n>>8,n&255]))]);
  const blocks=[block('luni',unicode)];
  if(divider!==null) blocks.push(block('lsct',be32(divider)));
  const extra=Buffer.concat([be32(0),be32(0),pascalPadded,...blocks]);
  const fixed=Buffer.concat([bounds,channelCount,channels,text('8BIM'),text('norm'),Buffer.from([255,0,0,0]),be32(extra.length),extra]);
  const channelPayload=()=> {
    if(corrupt) return Buffer.from([0,0]);
    if(compression===0) return Buffer.from([0,0,127]);
    if(compression===1) return Buffer.from([0,1,0,1,0,127]);
    if(compression===2) return Buffer.concat([be16(2),deflateSync(Buffer.from([127]))]);
    if(compression===3) return Buffer.concat([be16(3),deflateSync(Buffer.from([127]))]);
    throw new Error('Unknown fixture compression');
  };
  return {record:fixed,payload:isContent?Buffer.concat([channelPayload(),channelPayload(),channelPayload()]):Buffer.alloc(0)};
}
function buildFixture(misplacedLayerId?:string,compression=0,corrupt=false) {
  const records:{record:Buffer;payload:Buffer}[]=[];
  for(let groupIndex=0;groupIndex<spec.layer_contract.groups.length;groupIndex++) {
    const group=spec.layer_contract.groups[groupIndex];
    records.push(layerRecord(group.name,1));
    const members=group.members.filter((id:string)=>id!==misplacedLayerId);
    if(groupIndex===1 && misplacedLayerId) members.push(misplacedLayerId);
    for(const id of members) records.push(layerRecord(id,null,compression,corrupt));
    records.push(layerRecord(group.name,3));
  }
  const recordBytes=Buffer.concat(records.map(r=>r.record));
  const payloadBytes=Buffer.concat(records.map(r=>r.payload));
  const layerInfo=Buffer.concat([be16(records.length),recordBytes,payloadBytes]);
  const layerMask=Buffer.concat([be32(layerInfo.length),layerInfo,be32(0)]);
  const header=Buffer.concat([text('8BPS'),be16(1),Buffer.alloc(6),be16(4),be32(expected.height),be32(expected.width),be16(8),be16(3)]);
  return Buffer.concat([header,be32(0),be32(0),be32(layerMask.length),layerMask,be16(0),Buffer.from([0])]);
}
const fixture=buildFixture();
const accepted=validatePsd(fixture,expected);
assert.equal(accepted.ok,true,accepted.errors.join('\n'));
assert.equal(accepted.summary.contentLayerCount,24);
assert.equal(accepted.summary.folderCount,5);
assert.equal(accepted.summary.boundingDividerCount,5);
assert.equal(accepted.summary.recordCount,34);

for(const compression of [1,2,3]) {
  const compressed=validatePsd(buildFixture(undefined,compression),expected);
  assert.equal(compressed.ok,true,`compression ${compression}: ${compressed.errors.join('\\n')}`);
}
const corruptChannel=validatePsd(buildFixture(undefined,0,true),expected);
assert.equal(corruptChannel.ok,false);
assert.ok(corruptChannel.errors.some(e=>e.includes('raw channel has 0 bytes; expected 1')));

const wrongMembership=validatePsd(buildFixture('leg-left'),expected);
assert.equal(wrongMembership.ok,false);
assert.ok(wrongMembership.errors.some(e=>e.includes('leg-left') && e.includes('must be inside folder')));

const wrongSize=validatePsd(fixture,{...expected,width:900});
assert.equal(wrongSize.ok,false);
assert.ok(wrongSize.errors.some(e=>e.includes('Expected canvas')));

const corrupted=Buffer.from(fixture);
corrupted.write('NOPE',0,'latin1');
assert.throws(()=>validatePsd(corrupted,expected),/8BPS/);
assert.throws(()=>validatePsd(fixture.subarray(0,40),expected),/Truncated|invalid PSD/);


const wrongDepth=Buffer.from(fixture);
wrongDepth.writeUInt16BE(16,22);
assert.ok(validatePsd(wrongDepth,expected).errors.some(e=>e.includes('8 bits/channel')));

const wrongColorMode=Buffer.from(fixture);
wrongColorMode.writeUInt16BE(4,24);
assert.ok(validatePsd(wrongColorMode,expected).errors.some(e=>e.includes('RGB color mode')));

const wrongDocumentChannels=Buffer.from(fixture);
wrongDocumentChannels.writeUInt16BE(2,12);
assert.ok(validatePsd(wrongDocumentChannels,expected).errors.some(e=>e.includes('3 or 4 channels')));

const missingLayer=validatePsd(fixture,{...expected,layerNames:expected.layerNames.slice(1)});
assert.ok(missingLayer.errors.some(e=>e.includes('Expected exactly 23 content layer records')));
assert.ok(missingLayer.errors.some(e=>e.includes('Unexpected content layers')));

const unexpectedLayer=validatePsd(fixture,{...expected,layerNames:[...expected.layerNames,'invented-layer']});
assert.ok(unexpectedLayer.errors.some(e=>e.includes('Expected exactly 25 content layer records')));
assert.ok(unexpectedLayer.errors.some(e=>e.includes('Missing content layers')));

const missingFolder=validatePsd(fixture,{...expected,folderNames:expected.folderNames.slice(1)});
assert.ok(missingFolder.errors.some(e=>e.includes('Expected 4 folder records')));
assert.ok(missingFolder.errors.some(e=>e.includes('Unexpected PSD folders')));

const wrongFolderName=validatePsd(fixture,{...expected,folderNames:expected.folderNames.map((name:string,index:number)=>index===0?'unexpected-folder':name)});
assert.ok(wrongFolderName.errors.some(e=>e.includes('Missing PSD folders')));
assert.ok(wrongFolderName.errors.some(e=>e.includes('Unexpected PSD folders')));

console.log('PSD binary parser regression fixtures passed: header, RGB/8-bit, canvas, 24 named content layers, exactly 5 named folders, 5 bounding dividers, Unicode names, layer-to-folder membership, and malformed/rejection cases. Fixtures are in-memory test bytes only; no PSD file is written. Channel payload tests cover raw, PackBits RLE, ZIP, ZIP prediction, and truncated raw payload rejection.');
