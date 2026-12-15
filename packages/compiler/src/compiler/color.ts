import type { ColorValue } from '../sdk/types.js';

export type RGBA = [number, number, number, number];

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function parseColor(value: ColorValue | undefined, fallback: RGBA = [0, 0, 0, 0]): RGBA {
  if (value === undefined) return fallback;

  if (Array.isArray(value)) {
    const r = clampByte(value[0] ?? 0);
    const g = clampByte(value[1] ?? 0);
    const b = clampByte(value[2] ?? 0);
    const a = value.length >= 4 ? clampByte(value[3] ?? 255) : 255;
    return [r, g, b, a];
  }

  if (typeof value !== 'string') {
    throw new Error(`Invalid color value: ${String(value)}`);
  }

  const s = value.trim().toLowerCase();
  if (s === 'transparent') return [0, 0, 0, 0];
  if (s === 'white') return [255, 255, 255, 255];
  if (s === 'black') return [0, 0, 0, 255];

  if (s.startsWith('#')) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
        255,
      ];
    }
    if (hex.length === 4) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
        parseInt(hex[3] + hex[3], 16),
      ];
    }
    if (hex.length === 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        255,
      ];
    }
    if (hex.length === 8) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        parseInt(hex.slice(6, 8), 16),
      ];
    }
  }

  const rgbaMatch = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/);
  if (rgbaMatch) {
    const r = clampByte(Number(rgbaMatch[1]));
    const g = clampByte(Number(rgbaMatch[2]));
    const b = clampByte(Number(rgbaMatch[3]));
    const rawA = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
    const a = rawA <= 1 ? clampByte(rawA * 255) : clampByte(rawA);
    return [r, g, b, a];
  }

  throw new Error(`Unsupported color format: "${value}". Use #RGB, #RRGGBB, #RRGGBBAA, rgb(), rgba(), or [r,g,b,a].`);
}
