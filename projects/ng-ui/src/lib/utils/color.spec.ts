import {
  parseHexColor,
  relativeLuminance,
  contrastWithWhite,
  ensureContrast,
  parseColor,
  formatColor,
  rgbaToHsla,
  hslaToRgba,
} from './color';

describe('color utils', () => {
  it('parses hex colors', () => {
    expect(parseHexColor('#0b7064')).toEqual([11, 112, 100]);
    expect(parseHexColor('0b7064')).toEqual([11, 112, 100]);
    expect(parseHexColor('not-a-color')).toBeNull();
  });

  it('computes relative luminance', () => {
    expect(relativeLuminance([0, 0, 0])).toBe(0);
    expect(relativeLuminance([255, 255, 255])).toBe(1);
  });

  it('computes contrast against white', () => {
    expect(contrastWithWhite([0, 0, 0])).toBeCloseTo(21, 1);
    expect(contrastWithWhite([255, 255, 255])).toBeCloseTo(1, 1);
  });

  it('darkens light colors until white text passes 4.5:1', () => {
    const result = ensureContrast('#6f86c9');
    expect(parseHexColor(result)).not.toBeNull();
    expect(contrastWithWhite(parseHexColor(result)!)).toBeGreaterThanOrEqual(4.5);
  });

  it('leaves accessible colors unchanged', () => {
    expect(ensureContrast('#0b7064')).toBe('#0b7064');
    expect(ensureContrast('#7c3aed')).toBe('#7c3aed');
  });

  it('returns non-hex colors untouched', () => {
    expect(ensureContrast('rgb(111, 134, 201)')).toBe('rgb(111, 134, 201)');
  });

  it('keeps parseHexColor strict about six-digit hex only', () => {
    expect(parseHexColor('#abc')).toBeNull();
    expect(parseHexColor('#0b706480')).toBeNull();
    expect(parseHexColor('rgb(1, 2, 3)')).toBeNull();
  });
});

describe('parseColor', () => {
  it('parses six-digit hex as opaque', () => {
    expect(parseColor('#0b7064')).toEqual({ r: 11, g: 112, b: 100, a: 1 });
    expect(parseColor('0b7064')).toEqual({ r: 11, g: 112, b: 100, a: 1 });
  });

  it('expands three- and four-digit hex', () => {
    expect(parseColor('#abc')).toEqual({ r: 170, g: 187, b: 204, a: 1 });
    expect(parseColor('#abc8')).toEqual({ r: 170, g: 187, b: 204, a: 0.53 });
  });

  it('parses eight-digit hex alpha', () => {
    expect(parseColor('#0b706480')).toEqual({ r: 11, g: 112, b: 100, a: 0.5 });
    expect(parseColor('#0b706400')).toEqual({ r: 11, g: 112, b: 100, a: 0 });
  });

  it('parses rgb() and rgba()', () => {
    expect(parseColor('rgb(11, 112, 100)')).toEqual({ r: 11, g: 112, b: 100, a: 1 });
    expect(parseColor('rgba(11, 112, 100, 0.25)')).toEqual({
      r: 11,
      g: 112,
      b: 100,
      a: 0.25,
    });
    expect(parseColor('rgb(300, 0, 0)')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
  });

  it('parses hsl() and hsla()', () => {
    expect(parseColor('hsl(0, 100%, 50%)')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor('hsla(0, 100%, 50%, 0.5)')).toEqual({
      r: 255,
      g: 0,
      b: 0,
      a: 0.5,
    });
  });

  it('returns null for invalid input', () => {
    expect(parseColor('not-a-color')).toBeNull();
    expect(parseColor('#12')).toBeNull();
    expect(parseColor('')).toBeNull();
  });
});

describe('formatColor', () => {
  it('emits hex without alpha when opaque', () => {
    expect(formatColor({ r: 11, g: 112, b: 100, a: 1 }, 'hex')).toBe('#0b7064');
  });

  it('emits eight-digit hex when translucent', () => {
    expect(formatColor({ r: 11, g: 112, b: 100, a: 0.5 }, 'hex')).toBe('#0b706480');
  });

  it('emits rgb and rgba', () => {
    expect(formatColor({ r: 11, g: 112, b: 100, a: 1 }, 'rgb')).toBe('rgb(11, 112, 100)');
    expect(formatColor({ r: 11, g: 112, b: 100, a: 0.25 }, 'rgb')).toBe('rgba(11, 112, 100, 0.25)');
  });

  it('emits hsl and hsla', () => {
    expect(formatColor({ r: 255, g: 0, b: 0, a: 1 }, 'hsl')).toBe('hsl(0, 100%, 50%)');
    expect(formatColor({ r: 255, g: 0, b: 0, a: 0.5 }, 'hsl')).toBe('hsla(0, 100%, 50%, 0.5)');
  });
});

describe('hsl conversion', () => {
  it('round-trips rgba through hsla within one unit per channel', () => {
    for (const hex of ['#0b7064', '#7c3aed', '#000000', '#ffffff', '#ff5733', '#15a18b']) {
      const rgba = parseColor(hex)!;
      const back = hslaToRgba(rgbaToHsla(rgba));
      expect(Math.abs(back.r - rgba.r)).toBeLessThanOrEqual(1);
      expect(Math.abs(back.g - rgba.g)).toBeLessThanOrEqual(1);
      expect(Math.abs(back.b - rgba.b)).toBeLessThanOrEqual(1);
      expect(back.a).toBe(rgba.a);
    }
  });

  it('describes primary colors in degrees', () => {
    expect(rgbaToHsla({ r: 255, g: 0, b: 0, a: 1 })).toEqual({ h: 0, s: 100, l: 50, a: 1 });
    expect(rgbaToHsla({ r: 0, g: 255, b: 0, a: 1 })).toEqual({ h: 120, s: 100, l: 50, a: 1 });
    expect(rgbaToHsla({ r: 0, g: 0, b: 255, a: 1 })).toEqual({ h: 240, s: 100, l: 50, a: 1 });
  });
});
