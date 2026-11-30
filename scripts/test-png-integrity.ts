import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { validatePng } from '../src/animation/pngIntegrity';

const WIDTH = 900;
const HEIGHT = 1200;
const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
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
function chunk(type: string, data: Buffer): Buffer {
  const name = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}
function fixture(options: { visible?: boolean; filter?: number } = {}): Buffer {
  const rowBytes = WIDTH * 4;
  const raw = Buffer.alloc(HEIGHT * (rowBytes + 1));
  raw[0] = options.filter ?? 0;
  if (options.visible) raw[4] = 255;
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(WIDTH, 0);
  ihdr.writeUInt32BE(HEIGHT, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[12] = 0;
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
function expectRejected(label: string, png: Buffer, pattern: RegExp): void {
  assert.throws(() => validatePng(png, label), pattern, label);
}

validatePng(fixture({ visible: true }), 'valid fixture');
expectRejected('bad CRC', (() => {
  const png = fixture({ visible: true });
  png[png.length - 5] ^= 0xff;
  return png;
})(), /CRC mismatch/);
const truncatedFixture = fixture({ visible: true });
const idatChunkStart = 8 + 25;
const idatLength = truncatedFixture.readUInt32BE(idatChunkStart);
const truncatedIdat = truncatedFixture.subarray(0, idatChunkStart + 8 + Math.floor(idatLength / 2));
expectRejected('truncated IDAT payload', truncatedIdat, /malformed PNG chunk IDAT/);
const unsupportedCritical = fixture({ visible: true });
const ihdrEnd = 8 + 25;
const unknownCritical = chunk('ABCD', Buffer.from([1]));
expectRejected('unsupported critical chunk', Buffer.concat([
  unsupportedCritical.subarray(0, ihdrEnd),
  unknownCritical,
  unsupportedCritical.subarray(ihdrEnd),
]), /unsupported critical PNG chunk ABCD/);
expectRejected('corrupt IDAT stream', (() => {
  const png = fixture({ visible: true });
  const idatDataStart = 8 + 25 + 8;
  png[idatDataStart] ^= 0xff;
  const idatLength = png.readUInt32BE(8 + 25);
  const typeAndData = png.subarray(8 + 25 + 4, 8 + 25 + 8 + idatLength);
  png.writeUInt32BE(crc32(typeAndData), 8 + 25 + 8 + idatLength);
  return png;
})(), /incorrect header check|invalid block type|unexpected end|buffer|Error/);
expectRejected('invalid filter', fixture({ visible: true, filter: 5 }), /unsupported PNG filter/);
expectRejected('fully transparent alpha', fixture(), /entirely transparent/);

console.log('PNG integrity fixture checks passed (valid, CRC, truncated IDAT payload, unsupported critical chunk, corrupt IDAT, filter, transparent alpha).');
