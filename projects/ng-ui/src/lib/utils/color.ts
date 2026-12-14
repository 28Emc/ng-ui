export function parseHexColor(color: string): [number, number, number] | null {
  const trimmed = color.trim();
  const match = /^#?([0-9a-f]{6})$/i.exec(trimmed);
  if (!match) return null;
  const hex = match[1];
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl';

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface Hsla {
  h: number;
  s: number;
  l: number;
  a: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const round2 = (value: number): number => Math.round(value * 100) / 100;

const toHexByte = (value: number): string =>
  Math.round(clamp(value, 0, 255))
    .toString(16)
    .padStart(2, '0');

function splitArgs(args: string): string[] {
  return args
    .replace(/\//g, ' ')
    .split(/[\s,]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function parseHexValue(input: string): Rgba | null {
  const match = /^#?([0-9a-f]+)$/i.exec(input.trim());
  if (!match) return null;
  const hex = match[1].toLowerCase();
  const expand = (value: string): number =>
    parseInt(value.length === 1 ? value + value : value, 16);

  if (hex.length === 3 || hex.length === 4) {
    return {
      r: expand(hex[0]),
      g: expand(hex[1]),
      b: expand(hex[2]),
      a: hex.length === 4 ? round2(expand(hex[3]) / 255) : 1,
    };
  }
  if (hex.length === 6 || hex.length === 8) {
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: hex.length === 8 ? round2(parseInt(hex.slice(6, 8), 16) / 255) : 1,
    };
  }
  return null;
}

export function hslaToRgba(color: Hsla): Rgba {
  const h = ((color.h % 360) + 360) % 360;
  const s = clamp(color.s, 0, 100) / 100;
  const l = clamp(color.l, 0, 100) / 100;
  const a = round2(clamp(color.a, 0, 1));

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (h < 60) {
    rp = c;
    gp = x;
  } else if (h < 120) {
    rp = x;
    gp = c;
  } else if (h < 180) {
    gp = c;
    bp = x;
  } else if (h < 240) {
    gp = x;
    bp = c;
  } else if (h < 300) {
    rp = x;
    bp = c;
  } else {
    rp = c;
    bp = x;
  }

  return {
    r: Math.round(clamp((rp + m) * 255, 0, 255)),
    g: Math.round(clamp((gp + m) * 255, 0, 255)),
    b: Math.round(clamp((bp + m) * 255, 0, 255)),
    a,
  };
}

export function rgbaToHsla(color: Rgba): Hsla {
  const r = clamp(color.r, 0, 255) / 255;
  const g = clamp(color.g, 0, 255) / 255;
  const b = clamp(color.b, 0, 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const delta = max - min;

  let h = 0;
  let s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === r) {
      h = ((g - b) / delta) % 6;
    } else if (max === g) {
      h = (b - r) / delta + 2;
    } else {
      h = (r - g) / delta + 4;
    }
    h *= 60;
    if (h < 0) {
      h += 360;
    }
  }

  return { h, s: s * 100, l: l * 100, a: round2(clamp(color.a, 0, 1)) };
}

export function parseColor(input: string): Rgba | null {
  const value = input.trim();
  if (!value) return null;

  if (value.startsWith('#') || /^[0-9a-f]{3,8}$/i.test(value)) {
    return parseHexValue(value);
  }

  const rgb = /^rgba?\((.*)\)$/i.exec(value);
  if (rgb) {
    const parts = splitArgs(rgb[1]);
    if (parts.length < 3 || parts.length > 4) return null;
    const [r, g, b, a = '1'] = parts;
    const channels = [Number(r), Number(g), Number(b), Number(a)];
    if (channels.some((channel) => Number.isNaN(channel))) return null;
    return {
      r: Math.round(clamp(channels[0], 0, 255)),
      g: Math.round(clamp(channels[1], 0, 255)),
      b: Math.round(clamp(channels[2], 0, 255)),
      a: round2(clamp(channels[3], 0, 1)),
    };
  }

  const hsl = /^hsla?\((.*)\)$/i.exec(value);
  if (hsl) {
    const parts = splitArgs(hsl[1]);
    if (parts.length < 3 || parts.length > 4) return null;
    const h = Number(parts[0].replace(/deg$/i, ''));
    const s = Number(parts[1].replace(/%$/, ''));
    const l = Number(parts[2].replace(/%$/, ''));
    const a = parts.length === 4 ? Number(parts[3].replace(/%$/, '')) : 1;
    if ([h, s, l, a].some((channel) => Number.isNaN(channel))) return null;
    const alpha = parts.length === 4 && parts[3].includes('%') ? a / 100 : a;
    return hslaToRgba({ h, s, l, a: alpha });
  }

  return null;
}

export function formatColor(color: Rgba, format: ColorFormat): string {
  const alpha = round2(clamp(color.a, 0, 1));
  const translucent = alpha < 1;

  if (format === 'rgb') {
    const base = `${Math.round(clamp(color.r, 0, 255))}, ${Math.round(
      clamp(color.g, 0, 255),
    )}, ${Math.round(clamp(color.b, 0, 255))}`;
    return translucent ? `rgba(${base}, ${alpha})` : `rgb(${base})`;
  }

  if (format === 'hsl') {
    const hsla = rgbaToHsla({ ...color, a: alpha });
    const base = `${Math.round(hsla.h) % 360}, ${Math.round(hsla.s)}%, ${Math.round(hsla.l)}%`;
    return translucent ? `hsla(${base}, ${alpha})` : `hsl(${base})`;
  }

  const hex = `#${toHexByte(color.r)}${toHexByte(color.g)}${toHexByte(color.b)}`;
  return translucent ? `${hex}${toHexByte(alpha * 255)}` : hex;
}

export function relativeLuminance([r, g, b]: [number, number, number]): number {
  const channel = (value: number): number => {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastWithWhite(rgb: [number, number, number]): number {
  return 1.05 / (relativeLuminance(rgb) + 0.05);
}

export function ensureContrast(color: string, target = 4.5, maxIterations = 40): string {
  const rgb = parseHexColor(color);
  if (!rgb) return color;
  if (contrastWithWhite(rgb) >= target) return color;

  let [r, g, b] = rgb;
  let contrast = contrastWithWhite([r, g, b]);
  let iterations = 0;
  while (contrast < target && iterations < maxIterations) {
    r = Math.round(r * 0.9);
    g = Math.round(g * 0.9);
    b = Math.round(b * 0.9);
    contrast = contrastWithWhite([r, g, b]);
    iterations++;
  }
  const toHex = (value: number): string => value.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
