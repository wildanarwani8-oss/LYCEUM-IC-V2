import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPsdHeader, inspectPsdStructure, inspectPsdLayers } from './psdPreflight';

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

function makeLayeredPsd(layerCount: number) {
  const header = makeHeader();
  const records: Uint8Array[] = [];
  const channelData: Uint8Array[] = [];

  for (let index = 0; index < layerCount; index += 1) {
    const record = new Uint8Array(52);
    const view = new DataView(record.buffer);
    view.setInt32(0, 0, false); // top
    view.setInt32(4, 0, false); // left
    view.setInt32(8, 100, false); // bottom
    view.setInt32(12, 100, false); // right
    view.setUint16(16, 1, false); // one channel
    view.setInt16(18, 0, false); // composite channel
    view.setUint32(20, 3, false); // channel bytes include compression word
    record.set([0x38, 0x42, 0x49, 0x4d], 24); // 8BIM
    record.set([0x6e, 0x6f, 0x72, 0x6d], 28); // norm
    record[32] = 255; // opacity
    record[33] = 0; // clipping
    record[34] = 0; // flags
    record[35] = 0; // filler
    view.setUint32(36, 12, false); // extra data length
    view.setUint32(40, 0, false); // mask data length
    view.setUint32(44, 0, false); // blending ranges length
    record[48] = 1; // Pascal name length
    record[49] = 65 + (index % 26); // ASCII layer name
    records.push(record);
    channelData.push(new Uint8Array([0, 0, 0x7f])); // raw compression + one payload byte
  }

  const layerInfoLength = 2 + records.reduce((sum, item) => sum + item.length, 0)
    + channelData.reduce((sum, item) => sum + item.length, 0);
  const layerInfo = new Uint8Array(layerInfoLength);
  const layerInfoView = new DataView(layerInfo.buffer);
  layerInfoView.setInt16(0, layerCount, false);
  let offset = 2;
  for (const record of records) {
    layerInfo.set(record, offset);
    offset += record.length;
  }
  for (const data of channelData) {
    layerInfo.set(data, offset);
    offset += data.length;
  }

  const layerMaskPayload = new Uint8Array(4 + layerInfo.length + 4);
  const layerMaskView = new DataView(layerMaskPayload.buffer);
  layerMaskView.setUint32(0, layerInfo.length, false);
  layerMaskPayload.set(layerInfo, 4);
  layerMaskView.setUint32(4 + layerInfo.length, 0, false); // global layer mask length

  const output = new Uint8Array(26 + 4 + 4 + 4 + layerMaskPayload.length + 3);
  output.set(header, 0);
  const outputView = new DataView(output.buffer);
  outputView.setUint32(26, 0, false); // color mode data
  outputView.setUint32(30, 0, false); // image resources
  outputView.setUint32(34, layerMaskPayload.length, false);
  output.set(layerMaskPayload, 38);
  outputView.setUint16(38 + layerMaskPayload.length, 0, false); // composite raw compression
  output[40 + layerMaskPayload.length] = 0x7f;
  return output;
}

test('PSD layer inspection enumerates a synthetic 24-layer file without modifying it', () => {
  const fixture = makeLayeredPsd(24);
  const original = fixture.slice();
  const result = inspectPsdLayers(fixture);
  assert.equal(result.valid, true);
  if (!result.valid) return;
  assert.equal(result.declaredLayerCount, 24);
  assert.equal(result.layers.length, 24);
  assert.equal(result.layers[0].name, 'A');
  assert.equal(result.layers[0].bounds.right, 100);
  assert.equal(result.layers[0].channels[0].id, 0);
  assert.equal(result.layers[0].channels[0].compression, 'raw');
  assert.equal(result.layerContentsInspected, false);
  assert.equal(result.pixelDataDecoded, false);
  assert.equal(result.fileWrite, false);
  assert.deepEqual(fixture, original);
});

test('PSD layer inspection rejects malformed layer records and channel data', () => {
  const fixture = makeLayeredPsd(1);
  const malformedSignature = fixture.slice();
  malformedSignature[38 + 4 + 2 + 16 + 2 + 6] = 0;
  assert.equal(inspectPsdLayers(malformedSignature).valid, false);

  const malformedChannel = fixture.slice();
  // The first channel length is stored after the layer bounds and channel count.
  new DataView(malformedChannel.buffer).setUint32(38 + 4 + 2 + 16 + 2 + 2, 0xffffffff, false);
  assert.equal(inspectPsdLayers(malformedChannel).valid, false);
});
