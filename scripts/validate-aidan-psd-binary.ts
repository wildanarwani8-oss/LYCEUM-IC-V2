import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';

export interface PsdLayerRecord {
  name: string;
  bounds: { top: number; left: number; bottom: number; right: number };
  channelCount: number;
  channelIds: number[];
  channelDataLengths: number[];
  channelPayloads: Buffer[];
  sectionDivider: number | null;
}
export interface PsdInspection {
  version: number; width: number; height: number; channels: number;
  depth: number; colorMode: number; signedLayerCount: number;
  records: PsdLayerRecord[];
}
class Cursor {
  offset = 0;
  constructor(readonly data: Buffer, readonly end = data.length) {}
  need(n: number, label: string) {
    if (!Number.isSafeInteger(n) || n < 0 || this.offset + n > this.end) {
      throw new Error(`Truncated or invalid PSD while reading ${label} at byte ${this.offset}`);
    }
  }
  u8(label: string) { this.need(1,label); return this.data.readUInt8(this.offset++); }
  u16(label: string) { this.need(2,label); const v=this.data.readUInt16BE(this.offset); this.offset+=2; return v; }
  i16(label: string) { this.need(2,label); const v=this.data.readInt16BE(this.offset); this.offset+=2; return v; }
  u32(label: string) { this.need(4,label); const v=this.data.readUInt32BE(this.offset); this.offset+=4; return v; }
  i32(label: string) { this.need(4,label); const v=this.data.readInt32BE(this.offset); this.offset+=4; return v; }
  str(n: number,label: string) { this.need(n,label); const v=this.data.toString('latin1',this.offset,this.offset+n); this.offset+=n; return v; }
  skip(n: number,label: string) { this.need(n,label); this.offset+=n; }
}
function parseExtra(data: Buffer, start: number, length: number, fallbackName: string) {
  const c = new Cursor(data,start+length); c.offset=start;
  const maskLength=c.u32('layer mask data length'); c.skip(maskLength,'layer mask data');
  const blendLength=c.u32('layer blending ranges length'); c.skip(blendLength,'layer blending ranges');
  const pascalLength=c.u8('Pascal layer name length');
  const pascalName=c.str(pascalLength,'Pascal layer name');
  const consumed=1+pascalLength;
  c.skip((4-(consumed%4))%4,'Pascal name padding');
  let name=pascalName || fallbackName, sectionDivider:number|null=null;
  while(c.offset<c.end) {
    const signature=c.str(4,'additional-info signature');
    if(signature!=='8BIM' && signature!=='8B64') throw new Error(`Invalid additional-info signature ${signature}`);
    const key=c.str(4,'additional-info key');
    const size=c.u32('additional-info length');
    const blockStart=c.offset; c.need(size,'additional-info payload');
    if(key==='luni') {
      const b=new Cursor(data,blockStart+size); b.offset=blockStart;
      const chars=b.u32('Unicode layer-name character count');
      if(chars>4096) throw new Error('Unreasonable Unicode layer-name length');
      b.need(chars*2,'Unicode layer name');
      name=Buffer.from(data.subarray(b.offset,b.offset+chars*2)).swap16().toString('utf16le');
    } else if(key==='lsct' || key==='lsdk') {
      if(size<4) throw new Error('Section-divider block is shorter than its type field');
      sectionDivider=data.readUInt32BE(blockStart);
      if(sectionDivider<0 || sectionDivider>3) throw new Error(`Unknown section-divider type ${sectionDivider}`);
    }
    c.offset=blockStart+size;
    if(size%2===1) c.skip(1,'additional-info padding');
  }
  if(c.offset!==c.end) throw new Error('Layer extra-data boundary mismatch');
  return {name,sectionDivider};
}
export function inspectPsd(data: Buffer): PsdInspection {
  const c=new Cursor(data);
  if(c.str(4,'signature')!=='8BPS') throw new Error('Not a Photoshop PSD (expected 8BPS signature)');
  const version=c.u16('version');
  if(version!==1) throw new Error(`Only PSD v1 is accepted (found version ${version}; PSB is not accepted)`);
  if(c.str(6,'reserved bytes')!=='\0\0\0\0\0\0') throw new Error('PSD reserved header bytes must be zero');
  const channels=c.u16('channel count'), height=c.u32('height'), width=c.u32('width');
  const depth=c.u16('bit depth'), colorMode=c.u16('color mode');
  if(width===0 || height===0 || width>30000 || height>30000) throw new Error('PSD dimensions are outside PSD v1 limits');
  const colorLength=c.u32('color mode data length'); c.skip(colorLength,'color mode data');
  const resourcesLength=c.u32('image resources length'); c.skip(resourcesLength,'image resources');
  const layerMaskLength=c.u32('layer/mask section length');
  if(layerMaskLength===0) throw new Error('PSD has no layer/mask information section');
  c.need(layerMaskLength,'layer/mask section');
  const sectionEnd=c.offset+layerMaskLength;
  const layerInfoLength=c.u32('layer info length');
  if(layerInfoLength===0) throw new Error('PSD layer info section is empty');
  const layerInfoEnd=c.offset+layerInfoLength;
  if(layerInfoEnd>sectionEnd) throw new Error('Layer info length exceeds layer/mask section');
  const signedLayerCount=c.i16('layer count');
  const count=Math.abs(signedLayerCount);
  if(count>10000) throw new Error('Unreasonable PSD layer-record count');
  const records:PsdLayerRecord[]=[];
  const channelDataLengths:number[][]=[];
  for(let i=0;i<count;i++) {
    const top=c.i32('layer top'), left=c.i32('layer left'), bottom=c.i32('layer bottom'), right=c.i32('layer right');
    const channelCount=c.u16('layer channel count');
    if(channelCount>64) throw new Error('Unreasonable channel count in layer record');
    const lengths:number[]=[], channelIds:number[]=[];
    for(let j=0;j<channelCount;j++) { channelIds.push(c.i16('channel ID')); lengths.push(c.u32('channel data length')); }
    if(c.str(4,'blend-mode signature')!=='8BIM') throw new Error('Invalid layer blend-mode signature');
    c.skip(4,'blend-mode key'); c.skip(4,'opacity/clipping/flags');
    const extraLength=c.u32('layer extra-data length');
    const extraStart=c.offset;
    c.need(extraLength,'layer extra data');
    const extra=parseExtra(data,extraStart,extraLength,`<unnamed-${i}>`);
    c.offset=extraStart+extraLength;
    records.push({name:extra.name,bounds:{top,left,bottom,right},channelCount,channelIds,channelDataLengths:lengths,channelPayloads:[],sectionDivider:extra.sectionDivider});
    channelDataLengths.push(lengths);
  }
  if(c.offset>layerInfoEnd) throw new Error('Layer records exceed declared layer-info section');
  // Channel payloads are part of layer-info and follow all records. Validate their
  // declared lengths without decoding pixels or pretending to inspect artwork.
  for(let i=0;i<channelDataLengths.length;i++) for(const n of channelDataLengths[i]) {
    c.need(n,'channel image payload');
    records[i].channelPayloads.push(data.subarray(c.offset,c.offset+n));
    c.skip(n,'channel image payload');
  }
  if(c.offset>layerInfoEnd) throw new Error('Channel payloads exceed declared layer-info section');
  c.offset=layerInfoEnd;
  c.skip(sectionEnd-c.offset,'global mask and document-level tagged blocks');
  return {version,width,height,channels,depth,colorMode,signedLayerCount,records};
}
function decodePackBitsRow(data:Buffer, expectedBytes:number):Buffer {
  const out: number[]=[];
  for(let i=0;i<data.length;) {
    const n=data.readInt8(i++);
    if(n>=0) {
      const count=n+1;
      if(i+count>data.length) throw new Error('PSD PackBits literal run exceeds its row payload');
      for(let j=0;j<count;j++) out.push(data[i++]);
    } else if(n>=-127) {
      if(i>=data.length) throw new Error('PSD PackBits repeat run has no value byte');
      const value=data[i++], count=1-n;
      for(let j=0;j<count;j++) out.push(value);
    }
    if(out.length>expectedBytes) throw new Error('PSD PackBits row expands beyond its declared pixel width');
  }
  if(out.length!==expectedBytes) throw new Error(`PSD PackBits row decoded to ${out.length} bytes; expected ${expectedBytes}`);
  return Buffer.from(out);
}
function validateChannelPayload(payload:Buffer,width:number,height:number,label:string) {
  if(width<=0 || height<=0) throw new Error(`${label} has empty or inverted pixel bounds`);
  if(payload.length<2) throw new Error(`${label} has no PSD compression header`);
  const compression=payload.readUInt16BE(0), expected=width*height;
  if(!Number.isSafeInteger(expected) || expected>900_000_000) throw new Error(`${label} pixel dimensions exceed safe validation limits`);
  const body=payload.subarray(2);
  if(compression===0) {
    if(body.length!==expected) throw new Error(`${label} raw channel has ${body.length} bytes; expected ${expected}`);
    return;
  }
  if(compression===1) {
    const tableBytes=height*2;
    if(body.length<tableBytes) throw new Error(`${label} RLE row-length table is truncated`);
    let offset=tableBytes, decoded=0;
    for(let row=0;row<height;row++) {
      const rowLength=body.readUInt16BE(row*2);
      if(offset+rowLength>body.length) throw new Error(`${label} RLE row ${row} exceeds channel payload`);
      decoded+=decodePackBitsRow(body.subarray(offset,offset+rowLength),width).length;
      offset+=rowLength;
    }
    if(offset!==body.length) throw new Error(`${label} RLE payload contains trailing bytes`);
    if(decoded!==expected) throw new Error(`${label} RLE channel decoded to ${decoded} bytes; expected ${expected}`);
    return;
  }
  if(compression===2 || compression===3) {
    let raw:Buffer;
    try { raw=inflateSync(body,{maxOutputLength:expected+1}); }
    catch { throw new Error(`${label} ZIP channel payload is invalid or exceeds its expected size`); }
    if(raw.length!==expected) throw new Error(`${label} ZIP channel decoded to ${raw.length} bytes; expected ${expected}`);
    if(compression===3) {
      for(let y=0;y<height;y++) for(let x=1;x<width;x++) {
        const i=y*width+x; raw[i]=(raw[i]+raw[i-1])&255;
      }
    }
    return;
  }
  throw new Error(`${label} uses unsupported PSD channel compression ${compression}`);
}
export function validatePsd(data:Buffer, expected:{width:number;height:number;layerNames:string[];folderNames:string[];folderByLayer:Record<string,string>}) {
  const psd=inspectPsd(data), errors:string[]=[];
  if(psd.colorMode!==3) errors.push(`Expected RGB color mode 3, found ${psd.colorMode}`);
  if(psd.depth!==8) errors.push(`Expected 8 bits/channel, found ${psd.depth}`);
  if(psd.width!==expected.width || psd.height!==expected.height) errors.push(`Expected canvas ${expected.width}x${expected.height}, found ${psd.width}x${psd.height}`);
  if(psd.channels<3 || psd.channels>4) errors.push(`Expected RGB document with optional alpha (3 or 4 channels), found ${psd.channels}`);
  const content=psd.records.filter(r=>r.sectionDivider===null);
  const folders=psd.records.filter(r=>r.sectionDivider===1 || r.sectionDivider===2);
  const dividers=psd.records.filter(r=>r.sectionDivider===3);
  for(const layer of content) {
    if(layer.channelCount<3 || ![0,1,2].every(id=>layer.channelIds.includes(id))) errors.push(`Content layer "${layer.name}" must contain red, green and blue channels`);
    if(new Set(layer.channelIds).size!==layer.channelIds.length) errors.push(`Content layer "${layer.name}" contains duplicate channel IDs`);
    if(layer.channelIds.some(id=>![-1,0,1,2].includes(id))) errors.push(`Content layer "${layer.name}" contains an unsupported channel ID`);
    if(layer.channelPayloads.length!==layer.channelCount) errors.push(`Content layer "${layer.name}" channel payload count does not match its record`);
    for(let i=0;i<layer.channelPayloads.length;i++) {
      try { validateChannelPayload(layer.channelPayloads[i],layer.bounds.right-layer.bounds.left,layer.bounds.bottom-layer.bounds.top,`Layer "${layer.name}" channel ${layer.channelIds[i]}`); }
      catch(error) { errors.push(error instanceof Error?error.message:String(error)); }
    }
  }
  if(content.length!==expected.layerNames.length) errors.push(`Expected exactly ${expected.layerNames.length} content layer records, found ${content.length}`);
  const actualNames=content.map(r=>r.name);
  const duplicateNames=actualNames.filter((n,i)=>actualNames.indexOf(n)!==i);
  if(duplicateNames.length) errors.push(`Duplicate content layer names: ${[...new Set(duplicateNames)].join(', ')}`);
  const missing=expected.layerNames.filter(n=>!actualNames.includes(n));
  const unexpected=actualNames.filter(n=>!expected.layerNames.includes(n));
  if(missing.length) errors.push(`Missing content layers: ${missing.join(', ')}`);
  if(unexpected.length) errors.push(`Unexpected content layers: ${unexpected.join(', ')}`);
  if(folders.length!==expected.folderNames.length) errors.push(`Expected ${expected.folderNames.length} folder records, found ${folders.length}`);
  if(dividers.length!==expected.folderNames.length) errors.push(`Expected ${expected.folderNames.length} bounding divider records, found ${dividers.length}`);
  const folderNames=folders.map(r=>r.name);
  const missingFolders=expected.folderNames.filter(n=>!folderNames.includes(n));
  const unexpectedFolders=folderNames.filter(n=>!expected.folderNames.includes(n));
  if(missingFolders.length) errors.push(`Missing PSD folders: ${missingFolders.join(', ')}`);
  if(unexpectedFolders.length) errors.push(`Unexpected PSD folders: ${unexpectedFolders.join(', ')}`);
  if(folders.length===expected.folderNames.length && new Set(folderNames).size!==expected.folderNames.length) errors.push('PSD folder names must be unique');
  const groupStack:string[]=[];
  const actualFolderByLayer=new Map<string,string>();
  for(const record of psd.records) {
    if(record.sectionDivider===1 || record.sectionDivider===2) {
      if(record.channelCount!==0) errors.push(`PSD folder record "${record.name}" unexpectedly contains pixel channels`);
      groupStack.push(record.name);
    } else if(record.sectionDivider===3) {
      if(groupStack.length===0) errors.push('Unmatched PSD bounding section divider');
      else groupStack.pop();
    } else {
      const folder=groupStack[groupStack.length-1];
      if(folder) actualFolderByLayer.set(record.name,folder);
      else errors.push(`Content layer "${record.name}" is not inside one of the five required folders`);
    }
  }
  if(groupStack.length) errors.push(`Unclosed PSD folder groups: ${groupStack.join(', ')}`);
  for(const layerName of expected.layerNames) {
    const wanted=expected.folderByLayer[layerName];
    const actual=actualFolderByLayer.get(layerName);
    if(wanted && actual!==wanted) errors.push(`Layer "${layerName}" must be inside folder "${wanted}", found "${actual ?? 'none'}"`);
  }
  if(psd.records.some(r=>r.sectionDivider===null && r.bounds.right<r.bounds.left)) errors.push('A content layer has invalid horizontal bounds');
  if(psd.records.some(r=>r.sectionDivider===null && r.bounds.bottom<r.bounds.top)) errors.push('A content layer has invalid vertical bounds');
  return {ok:errors.length===0,errors,summary:{width:psd.width,height:psd.height,colorMode:psd.colorMode,depth:psd.depth,channels:psd.channels,contentLayerCount:content.length,folderCount:folders.length,boundingDividerCount:dividers.length,recordCount:psd.records.length}};
}
async function main() {
  const path=process.argv[2];
  if(!path) throw new Error('Usage: bun run scripts/validate-aidan-psd-binary.ts <path-to-real-PSD>');
  const spec=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json','utf8'));
  const expected={width:spec.document.proposed_master_canvas_px[0],height:spec.document.proposed_master_canvas_px[1],layerNames:spec.layer_contract.entries.map((e:any)=>e.psd_layer_name),folderNames:spec.layer_contract.groups.map((g:any)=>g.name),folderByLayer:Object.fromEntries(spec.layer_contract.groups.flatMap((g:any)=>g.members.map((id:string)=>[id,g.name])))};
  const result=validatePsd(await readFile(path),expected);
  console.log(JSON.stringify({file:path,sha256:createHash('sha256').update(await readFile(path)).digest('hex'),...result},null,2));
  if(!result.ok) process.exitCode=1;
  else console.log('Binary structure accepted. This does not certify visual quality, independent pixel content, pivots, masks, occlusion reconstruction, or editable behavior.');
}
if(import.meta.main) main().catch(error=>{console.error(error.message);process.exitCode=1;});
