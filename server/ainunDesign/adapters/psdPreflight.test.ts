import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPsdHeader, inspectPsdStructure } from './psdPreflight';

function makeHeader({
  width = 1920,
  height = 1080,
  channels = 3,
  depth = 8,
  colorMode = 3,
  version = 1,
}: {
  width?: number;
  height?: number;
  channels?: number;
  depth?: number;
  colorMode?: number;
  version?: number;
} = {}) {
  const bytes = new Uint8Array(26);
  bytes.set([0x38, 0x42, 0x50, 0x53]);
  const view = new DataView(bytes.buffer);
  view.setUint16(4, version, false);
  view.setUint16(12, channels, false);
  view.setUint32(14, height, false);
  view.setUint32(18, width, false);
  view.setUint16(22, depth, false);
  view.setUint16(24, colorMode, false);
  return bytes;
}

test('PSD preflight reads a valid PSD v1 header without inspecting layers or writing', () => {
  const result = inspectPsdHeader(makeHeader());
  assert.equal(result.valid, true);
  if (!result.valid) return;
  assert.equal(result.format, 'PSD');
  assert.equal(result.width, 1920);
  assert.equal(result.height, 1080);
  assert.equal(result.channels, 3);
  assert.equal(result.depth, 8);
  assert.equal(result.colorMode, 'rgb');
  assert.equal(result.layerInspection, false);
  assert.equal(result.fileWrite, false);
});

test('PSD preflight respects a Uint8Array view offset', () => {
  const header = makeHeader({ width: 2048, height: 2048 });
  const wrapped = new Uint8Array(header.length + 12);
  wrapped.set(header, 7);
  const view = wrapped.subarray(7, 7 + header.length);
  const result = inspectPsdHeader(view);
  assert.equal(result.valid, true);
  if (result.valid) assert.equal(result.width, 2048);
});

test('PSD preflight rejects truncated headers and invalid signatures', () => {
  assert.equal(inspectPsdHeader(new Uint8Array(25)).valid, false);
  assert.equal(inspectPsdHeader(new Uint8Array(26)).valid, false);
});

test('PSD preflight rejects PSB and non-zero reserved bytes', () => {
  assert.equal(inspectPsdHeader(makeHeader({ version: 2 })).valid, false);
  const reserved = makeHeader();
  reserved[6] = 1;
  assert.equal(inspectPsdHeader(reserved).valid, false);
});

test('PSD v1 dimensions are limited to 30,000 pixels per side', () => {
  assert.equal(inspectPsdHeader(makeHeader({ width: 30_000, height: 30_000 })).valid, true);
  assert.equal(inspectPsdHeader(makeHeader({ width: 30_001 })).valid, false);
  assert.equal(inspectPsdHeader(makeHeader({ height: 30_001 })).valid, false);
  assert.equal(inspectPsdHeader(makeHeader({ width: 0 })).valid, false);
});

test('PSD preflight rejects invalid channels, bit depth, and color mode', () => {
  assert.equal(inspectPsdHeader(makeHeader({ channels: 0 })).valid, false);
  assert.equal(inspectPsdHeader(makeHeader({ channels: 57 })).valid, false);
  assert.equal(inspectPsdHeader(makeHeader({ depth: 4 })).valid, false);
  assert.equal(inspectPsdHeader(makeHeader({ colorMode: 5 })).valid, false);
});

function makeMinimalStructure(compression = 0) {
  const bytes = new Uint8Array(40);
  bytes.set(makeHeader());
  const view = new DataView(bytes.buffer);
  view.setUint32(26, 0, false); // color mode data length
  view.setUint32(30, 0, false); // image resources length
  view.setUint32(34, 0, false); // layer and mask length
  view.setUint16(38, compression, false);
  return bytes;
}

test('PSD structure preflight validates top-level section boundaries without parsing layers', () => {
  const result = inspectPsdStructure(makeMinimalStructure(2));
  assert.equal(result.valid, true);
  if (!result.valid) return;
  assert.equal(result.sections.colorModeData.length, 0);
  assert.equal(result.sections.imageResources.length, 0);
  assert.equal(result.sections.layerAndMask.length, 0);
  assert.equal(result.sections.imageData.compression, 'zip');
  assert.equal(result.sections.imageData.offset, 40);
  assert.equal(result.layerContentsInspected, false);
  assert.equal(result.pixelDataDecoded, false);
  assert.equal(result.fileWrite, false);
});

test('PSD structure preflight rejects truncated and out-of-bounds sections', () => {
  assert.equal(inspectPsdStructure(makeHeader()).valid, false);
  const malformed = makeMinimalStructure();
  new DataView(malformed.buffer).setUint32(26, 10, false);
  assert.equal(inspectPsdStructure(malformed).valid, false);
});

test('PSD structure preflight rejects unknown compression values', () => {
  assert.equal(inspectPsdStructure(makeMinimalStructure(9)).valid, false);
});
