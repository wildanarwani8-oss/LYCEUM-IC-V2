import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPsdLayers } from './psdLayers';

function makeLayeredPsd(): Uint8Array {
  const bytes = new Uint8Array(100);
  bytes.set([0x38, 0x42, 0x50, 0x53]); // 8BPS
  const view = new DataView(bytes.buffer);
  view.setUint16(4, 1, false);
  view.setUint16(12, 3, false);
  view.setUint32(14, 1080, false);
  view.setUint32(18, 1920, false);
  view.setUint16(22, 8, false);
  view.setUint16(24, 3, false);

  view.setUint32(26, 0, false); // color mode section
  view.setUint32(30, 0, false); // image resources section
  view.setUint32(34, 60, false); // layer and mask section
  view.setUint32(38, 56, false); // layer info section
  view.setInt16(42, 1, false); // one layer

  view.setInt32(44, 10, false); // top
  view.setInt32(48, 20, false); // left
  view.setInt32(52, 110, false); // bottom
  view.setInt32(56, 220, false); // right
  view.setUint16(60, 1, false); // one channel
  view.setInt16(62, -1, false); // transparency channel
  view.setUint32(64, 2, false); // channel payload length
  bytes.set([0x38, 0x42, 0x49, 0x4d], 68); // 8BIM
  bytes.set([0x6e, 0x6f, 0x72, 0x6d], 72); // norm
  bytes[76] = 255; // opacity
  bytes[77] = 0; // clipping
  bytes[78] = 0; // flags
  bytes[79] = 0; // filler
  view.setUint32(80, 12, false); // extra data length
  view.setUint32(84, 0, false); // layer mask data length
  view.setUint32(88, 0, false); // blending ranges length
  bytes[92] = 3; // Pascal name length
  bytes.set([0x41, 0x49, 0x44], 93); // AID
  view.setUint16(96, 0, false); // raw channel compression
  view.setUint16(98, 0, false); // composite image compression
  return bytes;
}

test('PSD layer parser reads names, bounds, blend metadata and channel offsets read-only', () => {
  const result = inspectPsdLayers(makeLayeredPsd());
  assert.equal(result.valid, true);
  if (!result.valid) return;
  assert.equal(result.layerCount, 1);
  assert.equal(result.mergedTransparency, false);
  assert.equal(result.layers[0].name, 'AID');
  assert.deepEqual(result.layers[0].bounds, { top: 10, left: 20, bottom: 110, right: 220 });
  assert.equal(result.layers[0].blendMode, 'norm');
  assert.equal(result.layers[0].opacity, 255);
  assert.equal(result.layers[0].channels[0].id, -1);
  assert.equal(result.layers[0].channels[0].dataOffset, 96);
  assert.equal(result.layerPixelsDecoded, false);
  assert.equal(result.compositePixelsDecoded, false);
  assert.equal(result.fileWrite, false);
});

test('PSD layer parser rejects invalid layer bounds and channel payload overflow', () => {
  const inverted = makeLayeredPsd();
  new DataView(inverted.buffer).setInt32(52, 5, false);
  assert.equal(inspectPsdLayers(inverted).valid, false);

  const overflow = makeLayeredPsd();
  new DataView(overflow.buffer).setUint32(64, 0xffffffff, false);
  assert.equal(inspectPsdLayers(overflow).valid, false);
});

test('PSD layer parser rejects malformed blend signature and truncated layer names', () => {
  const badBlend = makeLayeredPsd();
  badBlend.set([0x42, 0x41, 0x44, 0x21], 68);
  assert.equal(inspectPsdLayers(badBlend).valid, false);

  const badName = makeLayeredPsd();
  badName[92] = 200;
  assert.equal(inspectPsdLayers(badName).valid, false);
});

test('PSD layer parser handles an empty layer-and-mask section', () => {
  const bytes = makeLayeredPsd();
  new DataView(bytes.buffer).setUint32(34, 0, false);
  // Remove the old layer section bytes while retaining a valid composite compression field.
  const compact = new Uint8Array(40);
  compact.set(bytes.subarray(0, 34));
  new DataView(compact.buffer).setUint32(34, 0, false);
  new DataView(compact.buffer).setUint16(38, 0, false);
  const result = inspectPsdLayers(compact);
  assert.equal(result.valid, true);
  if (result.valid) assert.equal(result.layerCount, 0);
});

test('PSD layer parser accepts an empty layer-info section', () => {
  const bytes = makeLayeredPsd();
  // Layer-and-mask contains a zero-length layer-info block and a global mask length.
  const compact = new Uint8Array(44);
  compact.set(bytes.subarray(0, 34));
  const view = new DataView(compact.buffer);
  view.setUint32(34, 8, false); // enclosing layer-and-mask section
  view.setUint32(38, 0, false); // empty layer-info section
  view.setUint32(42, 0, false); // zero-length global layer mask
  // Add the image-data compression field after the layer-and-mask section.
  const complete = new Uint8Array(48);
  complete.set(compact);
  new DataView(complete.buffer).setUint16(46, 0, false);
  const result = inspectPsdLayers(complete);
  assert.equal(result.valid, true);
  if (result.valid) assert.equal(result.layerCount, 0);
});
