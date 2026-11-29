import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';
import { resolve, sep } from 'node:path';
import {
  PAK_GURU_AIDAN_LAYER_ORDER,
  validatePakGuruAidanRasterManifest,
} from '../src/animation/pakGuruAidanRasterRig';

const assetRoot = resolve('public/assets/characters/pak-guru-aidan');
const manifestPath = resolve(assetRoot, 'rig-raster-manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as unknown;
assert.equal(validatePakGuruAidanRasterManifest(manifest), true,
  'runtime manifest must declare all 24 approved layers and measured pivots');

const layers = (manifest as { layers: Record<string, { path: string }> }).layers;
const signature = Buffer.from([137,  80, 78, 71, 13, 10, 26, 10]);
const seenPaths = new Set<string>();
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function validatePng(png: Buffer, layerId: string): void {
  assert.ok(png.length >= 57, `${layerId}: PNG file is truncated or empty`);
  assert.deepEqual(png.subarray(0, 8), signature, `${layerId}: invalid PNG signature`);

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = -1;
  let interlace = -1;
  let sawHeader = false;
  let sawData = false;
  let dataEnded = false;
  let sawEnd = false;
  const imageData: Buffer[] = [];

  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const chunkEnd = dataEnd + 4;
    assert.ok(chunkEnd <= png.length, `${layerId}: malformed PNG chunk ${type}`);
    const chunkData = png.subarray(dataStart, dataEnd);
    const expectedCrc = png.readUInt32BE(dataEnd);
    assert.equal(crc32(png.subarray(offset + 4, dataEnd)), expectedCrc,
      `${layerId}: CRC mismatch in ${type} chunk`);

    if (!sawHeader) {
      assert.equal(type, 'IHDR', `${layerId}: IHDR must be the first chunk`);
      assert.equal(length, 13, `${layerId}: invalid IHDR length`);
      width = chunkData.readUInt32BE(0);
      height = chunkData.readUInt32BE(4);
      bitDepth = chunkData[8];
      colorType = chunkData[9];
      interlace = chunkData[12];
      sawHeader = true;
    } else if (type === 'IDAT') {
      assert.ok(!dataEnded, `${layerId}: IDAT chunks must be consecutive`);
      imageData.push(chunkData);
      sawData = true;
    } else if (type === 'IEND') {
      assert.equal(length, 0, `${layerId}: IEND must be empty`);
      sawEnd = true;
      offset = chunkEnd;
      break;
    } else if (sawData) {
      dataEnded = true;
    }
    offset = chunkEnd;
  }

  assert.ok(sawHeader, `${layerId}: missing IHDR`);
  assert.equal(width, 900, `${layerId}: PNG width must be 900px`);
  assert.equal(height, 1200, `${layerId}: PNG height must be 1200px`);
  assert.equal(bitDepth, 8, `${layerId}: PNG must use 8-bit channels`);
  assert.equal(colorType, 6, `${layerId}: PNG must be RGBA with alpha`);
  assert.equal(interlace, 0, `${layerId}: interlaced PNG is not supported by the rig pipeline`);
  assert.ok(sawData && imageData.length > 0, `${layerId}: PNG has no image data`);
  assert.ok(sawEnd, `${layerId}: PNG is missing IEND`);
  assert.equal(offset, png.length, `${layerId}: unexpected bytes after IEND`);

  const rowBytes = width * 4;
  const expectedBytes = height * (rowBytes + 1);
  const decoded = inflateSync(Buffer.concat(imageData), { maxOutputLength: expectedBytes });
  assert.equal(decoded.length, expectedBytes, `${layerId}: decompressed pixel data has the wrong size`);

  let previous = Buffer.alloc(rowBytes);
  let visiblePixels = 0;
  for (let y = 0; y < height; y++) {
    const scanlineOffset = y * (rowBytes + 1);
    const filter = decoded[scanlineOffset];
    const row = Buffer.from(decoded.subarray(scanlineOffset + 1, scanlineOffset + 1 + rowBytes));
    assert.ok(filter <= 4, `${layerId}: unsupported PNG filter ${filter}`);

    for (let x = 0; x < rowBytes; x++) {
      const left = x >= 4 ? row[x - 4] : 0;
      const up = previous[x];
      const upLeft = x >= 4 ? previous[x - 4] : 0;
      if (filter === 1) row[x] = (row[x] + left) & 0xff;
      else if (filter === 2) row[x] = (row[x] + up) & 0xff;
      else if (filter === 3) row[x] = (row[x] + Math.floor((left + up) / 2)) & 0xff;
      else if (filter === 4) row[x] = (row[x] + paeth(left, up, upLeft)) & 0xff;
    }

    for (let x = 3; x < rowBytes; x += 4) {
      if (row[x] !== 0) visiblePixels++;
    }
    previous = row;
  }

  assert.ok(visiblePixels > 0, `${layerId}: PNG alpha channel is entirely transparent`);
}

for (const id of PAK_GURU_AIDAN_LAYER_ORDER) {
  const relativeUrl = layers[id].path;
  const relativePath = relativeUrl.startsWith('/') ? relativeUrl.slice(1) : relativeUrl;
  const filePath = resolve('public', relativePath);
  assert.ok(filePath.startsWith(resolve('public') + sep), `${id}: path must stay inside public assets`);
  assert.ok(!seenPaths.has(filePath), `${id}: PNG source must be unique`);
  seenPaths.add(filePath);
  validatePng(await readFile(filePath), id);
}

console.log(`Pak Guru Aidan production raster assets passed integrity and alpha checks (${seenPaths.size} PNGs).`);
