import { inspectPsdStructure, type PsdPreflightFailure } from './psdPreflight.ts';

export interface PsdLayerChannel {
  id: number;
  dataLength: number;
  dataOffset: number;
}

export interface PsdLayerMetadata {
  index: number;
  bounds: { top: number; left: number; bottom: number; right: number };
  name: string;
  opacity: number;
  clipping: number;
  flags: number;
  blendMode: string;
  channels: PsdLayerChannel[];
  extraDataLength: number;
}

export interface PsdLayerInspection {
  valid: true;
  format: 'PSD';
  version: 1;
  layerCount: number;
  mergedTransparency: boolean;
  layers: PsdLayerMetadata[];
  layerPixelsDecoded: false;
  compositePixelsDecoded: false;
  fileWrite: false;
}

const MAX_LAYERS = 10_000;
const MAX_CHANNELS_PER_LAYER = 56;

function failure(reason: string): PsdPreflightFailure {
  return { valid: false, reason };
}

function readPascalName(bytes: Uint8Array, offset: number, end: number): { name: string; next: number } | null {
  if (offset >= end) return null;
  const length = bytes[offset];
  const rawEnd = offset + 1 + length;
  if (rawEnd > end) return null;
  const name = String.fromCharCode(...bytes.subarray(offset + 1, rawEnd));
  const consumed = 1 + length;
  const padded = consumed + ((4 - (consumed % 4)) % 4);
  if (offset + padded > end) return null;
  return { name, next: offset + padded };
}

/**
 * Reads PSD v1 layer-record metadata only. It deliberately skips channel pixel
 * payloads and additional layer-info payloads; it never decodes or writes art.
 */
export function inspectPsdLayers(input: Uint8Array): PsdLayerInspection | PsdPreflightFailure {
  const structure = inspectPsdStructure(input);
  if (!structure.valid) return structure;

  const section = structure.sections.layerAndMask;
  if (section.length === 0) {
    return { valid: true, format: 'PSD', version: 1, layerCount: 0, mergedTransparency: false, layers: [], layerPixelsDecoded: false, compositePixelsDecoded: false, fileWrite: false };
  }
  if (section.length < 4) return failure('PSD layer-and-mask section is too short to contain the layer-info length.');
  const view = new DataView(input.buffer, input.byteOffset, input.byteLength);
  const sectionStart = section.offset;
  const layerInfoLength = view.getUint32(sectionStart, false);
  if (layerInfoLength > section.length - 4) {
    return failure('PSD layer-info section exceeds the enclosing layer-and-mask section.');
  }
  if (layerInfoLength === 0) {
    return { valid: true, format: 'PSD', version: 1, layerCount: 0, mergedTransparency: false, layers: [], layerPixelsDecoded: false, compositePixelsDecoded: false, fileWrite: false };
  }
  if (layerInfoLength < 2) return failure('PSD layer-info section is too short to contain the layer count.');

  const layerInfoStart = sectionStart + 4;
  const layerInfoEnd = layerInfoStart + layerInfoLength;
  let cursor = layerInfoStart;
  const signedLayerCount = view.getInt16(cursor, false);
  cursor += 2;
  const layerCount = Math.abs(signedLayerCount);
  if (layerCount > MAX_LAYERS) return failure('PSD layer count exceeds the safety limit.');

  const layers: PsdLayerMetadata[] = [];
  const channelLengths: number[] = [];

  for (let index = 0; index < layerCount; index += 1) {
    if (cursor + 18 > layerInfoEnd) return failure(`PSD layer record ${index} is truncated before its channel table.`);
    const top = view.getInt32(cursor, false);
    const left = view.getInt32(cursor + 4, false);
    const bottom = view.getInt32(cursor + 8, false);
    const right = view.getInt32(cursor + 12, false);
    cursor += 16;
    if (bottom < top || right < left) return failure(`PSD layer record ${index} has inverted bounds.`);

    const channelCount = view.getUint16(cursor, false);
    cursor += 2;
    if (channelCount > MAX_CHANNELS_PER_LAYER) return failure(`PSD layer record ${index} exceeds the channel-count limit.`);
    if (channelCount * 6 > layerInfoEnd - cursor) return failure(`PSD layer record ${index} has a truncated channel table.`);

    const pendingChannels: Array<{ id: number; dataLength: number }> = [];
    for (let channel = 0; channel < channelCount; channel += 1) {
      const id = view.getInt16(cursor, false);
      const dataLength = view.getUint32(cursor + 2, false);
      cursor += 6;
      if (dataLength < 2) return failure(`PSD layer record ${index} has a channel payload shorter than its compression field.`);
      pendingChannels.push({ id, dataLength });
    }

    if (cursor + 16 > layerInfoEnd) return failure(`PSD layer record ${index} is truncated before blend and extra-data metadata.`);
    const blendSignature = String.fromCharCode(...input.subarray(cursor, cursor + 4));
    const blendMode = String.fromCharCode(...input.subarray(cursor + 4, cursor + 8));
    if (blendSignature !== '8BIM') return failure(`PSD layer record ${index} has an invalid blend-mode signature.`);
    const opacity = input[cursor + 8];
    const clipping = input[cursor + 9];
    const flags = input[cursor + 10];
    cursor += 12;
    const extraDataLength = view.getUint32(cursor, false);
    cursor += 4;
    if (extraDataLength > layerInfoEnd - cursor) return failure(`PSD layer record ${index} extra data exceeds the layer-info section.`);

    const extraEnd = cursor + extraDataLength;
    if (cursor + 4 > extraEnd) return failure(`PSD layer record ${index} extra data lacks layer-mask length.`);
    const maskLength = view.getUint32(cursor, false);
    cursor += 4;
    if (maskLength > extraEnd - cursor) return failure(`PSD layer record ${index} layer-mask data exceeds extra data.`);
    cursor += maskLength;

    if (cursor + 4 > extraEnd) return failure(`PSD layer record ${index} extra data lacks blending-ranges length.`);
    const rangesLength = view.getUint32(cursor, false);
    cursor += 4;
    if (rangesLength > extraEnd - cursor) return failure(`PSD layer record ${index} blending-ranges data exceeds extra data.`);
    cursor += rangesLength;

    const parsedName = readPascalName(input, cursor, extraEnd);
    if (!parsedName) return failure(`PSD layer record ${index} has an invalid or truncated Pascal layer name.`);
    cursor = extraEnd;

    layers.push({
      index,
      bounds: { top, left, bottom, right },
      name: parsedName.name,
      opacity,
      clipping,
      flags,
      blendMode,
      channels: pendingChannels.map(channel => ({ ...channel, dataOffset: -1 })),
      extraDataLength,
    });
    channelLengths.push(...pendingChannels.map(channel => channel.dataLength));
  }

  // Validate the aggregate channel payload before calculating individual offsets.
  const totalChannelBytes = channelLengths.reduce((sum, length) => sum + length, 0);
  if (totalChannelBytes > layerInfoEnd - cursor) return failure('PSD layer channel payloads exceed the layer-info section.');

  // Layer channel pixel data follows all layer records in record/channel order.
  let channelCursor = cursor;
  let lengthIndex = 0;
  for (const layer of layers) {
    layer.channels = layer.channels.map(channel => {
      const dataLength = channelLengths[lengthIndex++];
      const result = { ...channel, dataOffset: channelCursor };
      channelCursor += dataLength;
      return result;
    });
  }
  if (channelCursor > layerInfoEnd) return failure('PSD layer channel payloads exceed the layer-info section.');

  return {
    valid: true,
    format: 'PSD',
    version: 1,
    layerCount,
    mergedTransparency: signedLayerCount < 0,
    layers,
    layerPixelsDecoded: false,
    compositePixelsDecoded: false,
    fileWrite: false,
  };
}
