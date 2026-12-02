import { createHash } from 'node:crypto';
import { readdir, readFile, lstat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { inflateSync } from 'node:zlib';

type PngInspection = {
  width: number; height: number; bitDepth: number; colorType: number;
  alphaNonZero: number; alphaZero: number; rgbaSha256: string;
};
const SIGNATURE = Buffer.from([137,80,78,71,13,10,26,10]);
const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n=0;n<256;n++) { let c=n; for(let k=0;k<8;k++) c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1); table[n]=c>>>0; }
  return table;
})();
function crc32(data:Buffer) {
  let c=0xffffffff;
  for(const byte of data) c=crcTable[(c^byte)&0xff]^(c>>>8);
  return (c^0xffffffff)>>>0;
}
function paeth(a:number,b:number,c:number) {
  const p=a+b-c, pa=Math.abs(p-a), pb=Math.abs(p-b), pc=Math.abs(p-c);
  return pa<=pb && pa<=pc ? a : pb<=pc ? b : c;
}
export function inspectRgbaPng(data:Buffer):PngInspection {
  if(data.length<8 || !data.subarray(0,8).equals(SIGNATURE)) throw new Error('Invalid PNG signature');
  let offset=8, width=0, height=0, bitDepth=0, colorType=0, sawHeader=false, sawEnd=false;
  const idat:Buffer[]=[];
  while(offset<data.length) {
    if(offset+12>data.length) throw new Error('Truncated PNG chunk header');
    const length=data.readUInt32BE(offset); offset+=4;
    const type=data.toString('ascii',offset,offset+4); offset+=4;
    if(length>0x7fffffff || offset+length+4>data.length) throw new Error(`Truncated or oversized PNG chunk: ${type}`);
    const payload=data.subarray(offset,offset+length); offset+=length;
    const expectedCrc=data.readUInt32BE(offset); offset+=4;
    if(crc32(Buffer.concat([Buffer.from(type,'ascii'),payload]))!==expectedCrc) throw new Error(`PNG CRC mismatch in ${type}`);
    if(!sawHeader && type!=='IHDR') throw new Error('IHDR must be the first PNG chunk');
    if(type==='IHDR') {
      if(sawHeader || length!==13) throw new Error('PNG must contain exactly one 13-byte IHDR');
      width=payload.readUInt32BE(0); height=payload.readUInt32BE(4);
      bitDepth=payload[8]; colorType=payload[9];
      if(payload[10]!==0 || payload[11]!==0 || payload[12]!==0) throw new Error('Unsupported PNG compression, filter, or interlace method');
      sawHeader=true;
    } else if(type==='IDAT') {
      if(sawEnd) throw new Error('IDAT chunk appears after IEND');
      idat.push(payload);
    } else if(type==='IEND') {
      if(length!==0 || sawEnd) throw new Error('Invalid IEND chunk');
      sawEnd=true;
      if(offset!==data.length) throw new Error('Trailing bytes after PNG IEND');
      break;
    } else if((type.charCodeAt(0)&32)===0) {
      throw new Error(`Unsupported critical PNG chunk: ${type}`);
    }
  }
  if(!sawHeader || !sawEnd || idat.length===0) throw new Error('PNG is missing IHDR, IDAT, or IEND');
  if(width===0 || height===0 || width>10000 || height>10000) throw new Error('PNG dimensions are invalid or exceed safety limits');
  if(bitDepth!==8 || colorType!==6) throw new Error(`Expected 8-bit RGBA PNG (bit depth 8, color type 6); found depth ${bitDepth}, color type ${colorType}`);
  const rowBytes=width*4, expectedInflated=(rowBytes+1)*height;
  if(!Number.isSafeInteger(expectedInflated) || expectedInflated>512*1024*1024) throw new Error('Decoded PNG exceeds the 512 MiB safety limit');
  const inflated=inflateSync(Buffer.concat(idat),{maxOutputLength:expectedInflated});
  if(inflated.length!==expectedInflated) throw new Error(`Unexpected decompressed image size: expected ${expectedInflated}, found ${inflated.length}`);
  const pixels=Buffer.alloc(rowBytes*height);
  for(let y=0;y<height;y++) {
    const src=y*(rowBytes+1), filter=inflated[src];
    if(filter>4) throw new Error(`Unsupported PNG row filter ${filter} at row ${y}`);
    for(let x=0;x<rowBytes;x++) {
      const raw=inflated[src+1+x], left=x>=4?pixels[y*rowBytes+x-4]:0;
      const up=y>0?pixels[(y-1)*rowBytes+x]:0;
      const upperLeft=y>0 && x>=4?pixels[(y-1)*rowBytes+x-4]:0;
      const predictor=filter===0?0:filter===1?left:filter===2?up:filter===3?Math.floor((left+up)/2):paeth(left,up,upperLeft);
      pixels[y*rowBytes+x]=(raw+predictor)&0xff;
    }
  }
  let alphaNonZero=0, alphaZero=0;
  for(let i=3;i<pixels.length;i+=4) { if(pixels[i]===0) alphaZero++; else alphaNonZero++; }
  return {width,height,bitDepth,colorType,alphaNonZero,alphaZero,rgbaSha256:createHash('sha256').update(pixels).digest('hex')};
}
export function validatePngPack(entries:Array<{fileName:string;data:Buffer}>, expected:Array<{id:string;runtime_export_filename:string}>, dimensions:{width:number;height:number}) {
  const errors:string[]=[], results:any[]=[];
  const expectedNames=expected.map(e=>e.runtime_export_filename);
  if(expected.length!==24) errors.push(`Authoring spec must define exactly 24 exports; found ${expected.length}`);
  if(new Set(expectedNames).size!==expectedNames.length) errors.push('Authoring spec contains duplicate export filenames');
  const actualNames=entries.map(e=>e.fileName);
  if(new Set(actualNames).size!==actualNames.length) errors.push('PNG pack contains duplicate filenames');
  const missing=expectedNames.filter(n=>!actualNames.includes(n)), unexpected=actualNames.filter(n=>!expectedNames.includes(n));
  if(missing.length) errors.push(`Missing PNG exports: ${missing.join(', ')}`);
  if(unexpected.length) errors.push(`Unexpected PNG exports: ${unexpected.join(', ')}`);
  const fileHashes=new Map<string,string>(), pixelHashes=new Map<string,string>();
  for(const entry of entries) {
    if(!expectedNames.includes(entry.fileName)) continue;
    try {
      const png=inspectRgbaPng(entry.data);
      const fileSha256=createHash('sha256').update(entry.data).digest('hex');
      if(png.width!==dimensions.width || png.height!==dimensions.height) errors.push(`${entry.fileName}: expected canvas ${dimensions.width}x${dimensions.height}, found ${png.width}x${png.height}`);
      if(png.alphaNonZero===0) errors.push(`${entry.fileName}: fully transparent; no visible pixels`);
      if(png.alphaZero===0) errors.push(`${entry.fileName}: no transparent pixels; expected a transparent full-canvas layer`);
      if(fileHashes.has(fileSha256)) errors.push(`${entry.fileName}: byte-identical duplicate of ${fileHashes.get(fileSha256)}`);
      else fileHashes.set(fileSha256,entry.fileName);
      if(pixelHashes.has(png.rgbaSha256)) errors.push(`${entry.fileName}: decoded RGBA pixels duplicate ${pixelHashes.get(png.rgbaSha256)}`);
      else pixelHashes.set(png.rgbaSha256,entry.fileName);
      results.push({file:entry.fileName,sha256:fileSha256,...png});
    } catch(error) { errors.push(`${entry.fileName}: ${error instanceof Error?error.message:String(error)}`); }
  }
  return {ok:errors.length===0,errors,summary:{expectedCount:24,receivedCount:entries.length,validatedCount:results.length,width:dimensions.width,height:dimensions.height,format:'PNG',bitDepth:8,colorType:6,alphaRequirement:'at least one transparent and one visible pixel per layer'},files:results};
}
async function main() {
  const dirArg=process.argv[2];
  if(!dirArg) throw new Error('Usage: bun run validate:aidan-png-pack -- <directory-containing-24-real-png-exports>');
  const spec=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json','utf8'));
  const root=await realpath(path.resolve(dirArg));
  const stat=await lstat(root);
  if(!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('PNG pack path must be a real directory, not a symlink');
  const files=await readdir(root,{withFileTypes:true});
  const entries=[];
  for(const item of files) {
    if(!item.name.toLowerCase().endsWith('.png')) continue;
    if(!item.isFile() || item.isSymbolicLink()) throw new Error(`PNG entry must be a regular file: ${item.name}`);
    const full=path.join(root,item.name);
    if(await realpath(full)!==path.join(root,item.name)) throw new Error(`PNG path escapes pack directory: ${item.name}`);
    entries.push({fileName:item.name,data:await readFile(full)});
  }
  const result=validatePngPack(entries,spec.layer_contract.entries.map((e:any)=>({id:e.id,runtime_export_filename:e.runtime_export_filename})),{width:spec.export_contract.dimensions_px[0],height:spec.export_contract.dimensions_px[1]});
  console.log(JSON.stringify({directory:root,...result},null,2));
  if(!result.ok) process.exitCode=1;
  else console.log('PNG pack accepted structurally. This does not certify correct body-part artwork, pivots, PSD parity, or visual QC.');
}
if(import.meta.main) main().catch(error=>{console.error(error instanceof Error?error.message:String(error));process.exitCode=1;});
