/**
 * Read-only PSD preflight parser.
 *
 * Accepts bytes supplied by a caller; it never opens paths, writes files,
 * changes artwork, or claims to inspect layer contents. Full PSD/PSB parsing
 * and round-trip editing remain out of scope until a reviewed adapter exists.
 */
export type PsdColorMode =
  | 'bitmap'
  | 'grayscale'
  | 'indexed'
  | 'rgb'
  | 'cmyk'
  | 'multichannel'
  | 'duotone'
  | 'lab';

export interface PsdPreflight {
  valid: true;
  format: 'PSD';
  version: 1;
  width: number;
  height: number;
  channels: number;
  depth: 1 | 8 | 16 | 32;
  colorMode: PsdColorMode;
  layerInspection: false;
  fileWrite: false;
}

export interface PsdPreflightFailure {
  valid: false;
  reason: string;
}

const COLOR_MODES: Record<number, PsdColorMode> = {
  0: 'bitmap',
  1: 'grayscale',
  2: 'indexed',
  3: 'rgb',
  4: 'cmyk',
  7: 'multichannel',
  8: 'duotone',
  9: 'lab',
};

// PSD v1 is limited to 30,000 px per side. PSB uses a separate format/version.
const MAX_PSD_DIMENSION = 30_000;

export function inspectPsdHeader(input: Uint8Array): PsdPreflight | PsdPreflightFailure {
  if (!(input instanceof Uint8Array) || input.byteLength < 26) {
    return { valid: false, reason: 'PSD header is incomplete (26 bytes required).' };
  }

  const view = new DataView(input.buffer, input.byteOffset, input.byteLength);
  const signature = String.fromCharCode(input[0], input[1], input[2], input[3]);
  if (signature !== '8BPS') {
    return { valid: false, reason: 'Invalid Photoshop signature; expected 8BPS.' };
  }

  const version = view.getUint16(4, false);
  if (version !== 1) {
    return { valid: false, reason: 'Only PSD version 1 is supported by this preflight; PSB is not yet supported.' };
  }

  for (let i = 6; i < 12; i += 1) {
    if (input[i] !== 0) {
      return { valid: false, reason: 'PSD reserved header bytes must be zero.' };
    }
  }

  const channels = view.getUint16(12, false);
  const height = view.getUint32(14, false);
  const width = view.getUint32(18, false);
  const depth = view.getUint16(22, false);
  const colorModeValue = view.getUint16(24, false);
  const colorMode = COLOR_MODES[colorModeValue];

  if (channels < 1 || channels > 56) {
    return { valid: false, reason: 'PSD channel count must be between 1 and 56.' };
  }
  if (width < 1 || height < 1 || width > MAX_PSD_DIMENSION || height > MAX_PSD_DIMENSION) {
    return { valid: false, reason: 'PSD dimensions are outside the supported header range.' };
  }
  if (depth !== 1 && depth !== 8 && depth !== 16 && depth !== 32) {
    return { valid: false, reason: 'Unsupported PSD bit depth.' };
  }
  if (!colorMode) {
    return { valid: false, reason: 'Unsupported PSD color mode.' };
  }

  return {
    valid: true,
    format: 'PSD',
    version: 1,
    width,
    height,
    channels,
    depth,
    colorMode,
    layerInspection: false,
    fileWrite: false,
  };
}


export type PsdCompression = 'raw' | 'rle' | 'zip' | 'zip_prediction';

export interface PsdStructurePreflight {
  valid: true;
  header: PsdPreflight;
  sections: {
    colorModeData: { offset: number; length: number };
    imageResources: { offset: number; length: number };
    layerAndMask: { offset: number; length: number };
    imageData: { offset: number; compression: PsdCompression };
  };
  layerContentsInspected: false;
  pixelDataDecoded: false;
  fileWrite: false;
}

/**
 * Validates PSD v1 top-level section boundaries without decoding section
 * contents. This is a structural sanity check, not a layer parser.
 */
export function inspectPsdStructure(input: Uint8Array): PsdStructurePreflight | PsdPreflightFailure {
  const header = inspectPsdHeader(input);
  if (!header.valid) return header;

  const view = new DataView(input.buffer, input.byteOffset, input.byteLength);
  let cursor = 26;

  const readSection = (name: string): { offset: number; length: number } | PsdPreflightFailure => {
    if (cursor + 4 > input.byteLength) {
      return { valid: false, reason: `PSD ${name} length field is truncated.` };
    }
    const length = view.getUint32(cursor, false);
    cursor += 4;
    if (length > input.byteLength - cursor) {
      return { valid: false, reason: `PSD ${name} section exceeds the available file data.` };
    }
    const section = { offset: cursor, length };
    cursor += length;
    return section;
  };

  const colorModeData = readSection('color mode data');
  if ('valid' in colorModeData) return colorModeData;
  const imageResources = readSection('image resources');
  if ('valid' in imageResources) return imageResources;
  const layerAndMask = readSection('layer and mask');
  if ('valid' in layerAndMask) return layerAndMask;

  if (cursor + 2 > input.byteLength) {
    return { valid: false, reason: 'PSD image data compression field is truncated.' };
  }
  const compressionValue = view.getUint16(cursor, false);
  const compressionByValue: Record<number, PsdCompression> = {
    0: 'raw',
    1: 'rle',
    2: 'zip',
    3: 'zip_prediction',
  };
  const compression = compressionByValue[compressionValue];
  if (!compression) {
    return { valid: false, reason: 'PSD image data uses an unsupported compression value.' };
  }

  return {
    valid: true,
    header,
    sections: {
      colorModeData,
      imageResources,
      layerAndMask,
      imageData: { offset: cursor + 2, compression },
    },
    layerContentsInspected: false,
    pixelDataDecoded: false,
    fileWrite: false,
  };
}


export interface PsdLayerSummary {
  index: number;
  name: string;
  bounds: { top: number; left: number; bottom: number; right: number };
  blendMode: string;
  opacity: number;
  channels: Array<{ id: number; byteLength: number; compression: PsdCompression }>;
}

export interface PsdLayerInspection {
  valid: true;
  format: 'PSD';
  declaredLayerCount: number;
  layers: PsdLayerSummary[];
  layerContentsInspected: false;
  pixelDataDecoded: false;
  fileWrite: false;
}

const readAscii = (input: Uint8Array, offset: number, length: number) =>
  String.fromCharCode(...input.subarray(offset, offset + length));

/**
 * Read-only PSD v1 layer-record metadata inspection.
 * It validates record and channel-data boundaries, but does not decode pixels,
 * masks, effects, smart objects, or Unicode layer-name tagged blocks.
 */
export function inspectPsdLayers(input: Uint8Array): PsdLayerInspection | PsdPreflightFailure {
  const structure = inspectPsdStructure(input);
  if (!structure.valid) return structure;

  const layerSection = structure.sections.layerAndMask;
  const outerStart = layerSection.offset;
  const outerEnd = outerStart + layerSection.length;
  const view = new DataView(input.buffer, input.byteOffset, input.byteLength);

  if (outerStart + 4 > outerEnd) {
    return { valid: false, reason: 'PSD layer and mask section is missing its layer-info length.' };
  }

  const layerInfoLength = view.getUint32(outerStart, false);
  const layerInfoStart = outerStart + 4;
  const layerInfoEnd = layerInfoStart + layerInfoLength;
  if (layerInfoEnd > outerEnd) {
    return { valid: false, reason: 'PSD layer-info section exceeds its enclosing section.' };
  }

  const layers: PsdLayerSummary[] = [];
  const pendingChannels: Array<Array<{ id: number; byteLength: number }>> = [];
  let cursor = layerInfoStart;
  let declaredLayerCount = 0;

  if (layerInfoLength > 0) {
    if (cursor + 2 > layerInfoEnd) {
      return { valid: false, reason: 'PSD layer count is truncated.' };
    }
    const signedLayerCount = view.getInt16(cursor, false);
    declaredLayerCount = Math.abs(signedLayerCount);
    cursor += 2;

    for (let index = 0; index < declaredLayerCount; index += 1) {
      if (cursor + 18 > layerInfoEnd) {
        return { valid: false, reason: `PSD layer record ${index + 1} is truncated.` };
      }

      const top = view.getInt32(cursor, false);
      const left = view.getInt32(cursor + 4, false);
      const bottom = view.getInt32(cursor + 8, false);
      const right = view.getInt32(cursor + 12, false);
      cursor += 16;
      if (bottom < top || right < left) {
        return { valid: false, reason: `PSD layer record ${index + 1} has invalid bounds.` };
      }

      const channelCount = view.getUint16(cursor, false);
      cursor += 2;
      const channelInfos: Array<{ id: number; byteLength: number }> = [];
      for (let channel = 0; channel < channelCount; channel += 1) {
        if (cursor + 6 > layerInfoEnd) {
          return { valid: false, reason: `PSD layer record ${index + 1} has truncated channel metadata.` };
        }
        channelInfos.push({
          id: view.getInt16(cursor, false),
          byteLength: view.getUint32(cursor + 2, false),
        });
        cursor += 6;
      }

      if (cursor + 16 > layerInfoEnd) {
        return { valid: false, reason: `PSD layer record ${index + 1} is missing blend metadata.` };
      }
      const blendSignature = readAscii(input, cursor, 4);
      const blendMode = readAscii(input, cursor + 4, 4);
      if (blendSignature !== '8BIM') {
        return { valid: false, reason: `PSD layer record ${index + 1} has an invalid blend signature.` };
      }
      const opacity = input[cursor + 8];
      cursor += 12; // signature, blend key, opacity, clipping, flags, filler

      const extraLength = view.getUint32(cursor, false);
      cursor += 4;
      const extraStart = cursor;
      const extraEnd = extraStart + extraLength;
      if (extraEnd > layerInfoEnd || extraLength < 12) {
        return { valid: false, reason: `PSD layer record ${index + 1} has invalid extra-data bounds.` };
      }

      let extraCursor = extraStart;
      const maskLength = view.getUint32(extraCursor, false);
      extraCursor += 4;
      if (maskLength > extraEnd - extraCursor) {
        return { valid: false, reason: `PSD layer record ${index + 1} has truncated mask data.` };
      }
      extraCursor += maskLength;

      if (extraCursor + 4 > extraEnd) {
        return { valid: false, reason: `PSD layer record ${index + 1} has truncated blending-range metadata.` };
      }
      const blendingRangesLength = view.getUint32(extraCursor, false);
      extraCursor += 4;
      if (blendingRangesLength > extraEnd - extraCursor) {
        return { valid: false, reason: `PSD layer record ${index + 1} has truncated blending ranges.` };
      }
      extraCursor += blendingRangesLength;

      if (extraCursor + 1 > extraEnd) {
        return { valid: false, reason: `PSD layer record ${index + 1} has no Pascal layer name.` };
      }
      const nameLength = input[extraCursor];
      const paddedNameLength = Math.ceil((nameLength + 1) / 4) * 4;
      if (paddedNameLength > extraEnd - extraCursor) {
        return { valid: false, reason: `PSD layer record ${index + 1} has a truncated Pascal layer name.` };
      }
      const name = readAscii(input, extraCursor + 1, nameLength);
      cursor = extraEnd;

      layers.push({
        index,
        name,
        bounds: { top, left, bottom, right },
        blendMode,
        opacity,
        channels: [],
      });
      pendingChannels.push(channelInfos);
    }
  }

  for (let layerIndex = 0; layerIndex < pendingChannels.length; layerIndex += 1) {
    for (const channel of pendingChannels[layerIndex]) {
      if (channel.byteLength < 2 || channel.byteLength > layerInfoEnd - cursor) {
        return { valid: false, reason: `PSD layer ${layerIndex + 1} channel data is truncated or out of bounds.` };
      }
      const compressionValue = view.getUint16(cursor, false);
      const compressionByValue: Record<number, PsdCompression> = {
        0: 'raw',
        1: 'rle',
        2: 'zip',
        3: 'zip_prediction',
      };
      const compression = compressionByValue[compressionValue];
      if (!compression) {
        return { valid: false, reason: `PSD layer ${layerIndex + 1} uses an unsupported channel compression value.` };
      }
      layers[layerIndex].channels.push({
        id: channel.id,
        byteLength: channel.byteLength,
        compression,
      });
      cursor += channel.byteLength;
    }
  }

  if (cursor > layerInfoEnd || layerInfoEnd + 4 > outerEnd) {
    return { valid: false, reason: 'PSD layer-info data overlaps or omits the global layer-mask length.' };
  }
  const globalMaskLength = view.getUint32(layerInfoEnd, false);
  if (globalMaskLength > outerEnd - (layerInfoEnd + 4)) {
    return { valid: false, reason: 'PSD global layer-mask data exceeds the enclosing section.' };
  }

  return {
    valid: true,
    format: 'PSD',
    declaredLayerCount,
    layers,
    layerContentsInspected: false,
    pixelDataDecoded: false,
    fileWrite: false,
  };
}
