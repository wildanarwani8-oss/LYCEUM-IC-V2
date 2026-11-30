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

// PSD v1 is limited to 30,000 px per side. PSB uses a separate format/version.\nconst MAX_PSD_DIMENSION = 30_000;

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
