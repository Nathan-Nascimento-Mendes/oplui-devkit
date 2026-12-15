import fs from 'node:fs';

// Exact limits from Open-PS2-Loader src/textures.c
export const OPL_MAX_TEX_DIM = 1024;
export const OPL_MAX_TEX_VRAM_BYTES = 720 * 512 * 4; // 1,474,560 bytes (~1.4 MB)
export const OPL_WARN_TEX_VRAM_BYTES = 512 * 1024;   // 512 KB warning threshold

export interface PngValidationResult {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  psmLabel: string;
  vramBytes: number;
  warnings: string[];
}

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/**
 * Validates a local PNG image file using the exact same rules as Open-PS2-Loader src/textures.c.
 * Throws an Error when OPL will refuse to load the file; returns warnings for heavy valid PNGs.
 */
export function validateOplPng(filePath: string, displayPath: string): PngValidationResult {
  const fd = fs.openSync(filePath, 'r');
  const header = Buffer.alloc(32);
  let bytesRead = 0;
  try {
    bytesRead = fs.readSync(fd, header, 0, 32, 0);
  } finally {
    fs.closeSync(fd);
  }

  if (bytesRead < 29 || !header.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error(
      `Image "${displayPath}" is not a valid PNG file. Open-PS2-Loader (texDiscoverLoad) only supports .png files.`,
    );
  }

  const chunkType = header.subarray(12, 16).toString('ascii');
  if (chunkType !== 'IHDR') {
    throw new Error(`Image "${displayPath}" has a corrupted PNG header (expected IHDR).`);
  }

  const width = header.readUInt32BE(16);
  const height = header.readUInt32BE(20);
  const bitDepth = header.readUInt8(24);
  const colorType = header.readUInt8(25);

  if (width < 1 || height < 1) {
    throw new Error(`Image "${displayPath}" has invalid dimensions (${width}x${height}). Minimum is 1x1.`);
  }

  if (width > OPL_MAX_TEX_DIM || height > OPL_MAX_TEX_DIM) {
    throw new Error(
      `Image "${displayPath}" is ${width}x${height}, exceeding PS2 GS hardware limit of ${OPL_MAX_TEX_DIM}x${OPL_MAX_TEX_DIM} (OPL will reject it).`,
    );
  }

  // Compute VRAM bytes matching textures.c / gsKit_texture_size(w, h, psm)
  let bytesPerPixel = 4;
  let clutBytes = 0;
  let psmLabel = 'CT32 (32-bit RGBA)';

  if (colorType === 3) {
    // Indexed palette
    if (bitDepth <= 4) {
      bytesPerPixel = 0.5;
      clutBytes = 64;
      psmLabel = 'T4 (4-bit indexed)';
    } else if (bitDepth === 8) {
      bytesPerPixel = 1;
      clutBytes = 1024;
      psmLabel = 'T8 (8-bit indexed)';
    } else {
      throw new Error(`Image "${displayPath}" has unsupported indexed PNG bit depth (${bitDepth}).`);
    }
  } else if (colorType === 2) {
    // RGB 24-bit (occupies 32-bit blocks in PS2 GS VRAM)
    bytesPerPixel = 4;
    psmLabel = 'CT24 (24-bit RGB, 4B/px in GS VRAM)';
  } else if (colorType === 6) {
    bytesPerPixel = 4;
    psmLabel = 'CT32 (32-bit RGBA)';
  } else {
    // Grayscale / Gray+Alpha expanded to 32-bit by libpng in textures.c
    bytesPerPixel = 4;
    psmLabel = 'CT32 (expanded grayscale)';
  }

  const vramBytes = Math.ceil(width * height * bytesPerPixel) + clutBytes;
  if (vramBytes > OPL_MAX_TEX_VRAM_BYTES) {
    const mb = (vramBytes / (1024 * 1024)).toFixed(2);
    const maxMb = (OPL_MAX_TEX_VRAM_BYTES / (1024 * 1024)).toFixed(2);
    throw new Error(
      `Image "${displayPath}" (${width}x${height}, ${psmLabel}) requires ${mb} MB in VRAM, exceeding OPL's ${maxMb} MB per-texture limit (720x512x4). Convert it to 8-bit indexed PNG or resize it.`,
    );
  }

  const warnings: string[] = [];
  if (vramBytes > OPL_WARN_TEX_VRAM_BYTES) {
    const kb = Math.round(vramBytes / 1024);
    warnings.push(
      `Image "${displayPath}" (${width}x${height}, ${psmLabel}) uses ~${kb} KB VRAM. Consider 8-bit indexed PNG or smaller dimensions to save PS2's 4 MB VRAM.`,
    );
  }

  return { width, height, bitDepth, colorType, psmLabel, vramBytes, warnings };
}
