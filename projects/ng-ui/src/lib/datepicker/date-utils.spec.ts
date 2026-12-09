import { formatDisplay, isSameDay, parseIso, parseText, toIso } from './date-utils';

describe('date-utils', () => {
  it('formats ISO dates for all patterns and handles empty/invalid', () => {
    expect(formatDisplay(null)).toBe('');
    expect(formatDisplay('invalid')).toBe('');
    expect(formatDisplay('2026-08-05', 'dd/MM/yyyy')).toBe('05/08/2026');
    expect(formatDisplay('2026-08-05', 'MM/dd/yyyy')).toBe('08/05/2026');
    expect(formatDisplay('2026-08-05', 'yyyy/MM/dd')).toBe('2026/08/05');
  });

  it('parses text across all patterns, 2-part dates, 2-digit years, and rejects invalid', () => {
    expect(parseText('')).toBeNull();
    expect(parseText('2026-02-30')).toBeNull();
    expect(parseText('2026/08/05', 'yyyy/MM/dd')).toBe('2026-08-05');
    expect(parseText('08/05/2026', 'MM/dd/yyyy')).toBe('2026-08-05');
    expect(parseText('05/08', 'dd/MM/yyyy')).toBe(`${new Date().getFullYear()}-08-05`);
    expect(parseText('08/05', 'MM/dd/yyyy')).toBe(`${new Date().getFullYear()}-08-05`);
    expect(parseText('05/08/26', 'dd/MM/yyyy')).toBe('2026-08-05');
    expect(parseText('05/08/99', 'dd/MM/yyyy')).toBe('1999-08-05');
    expect(parseText('05/08/123', 'dd/MM/yyyy')).toBeNull();
    expect(parseText('aa/bb/2026', 'dd/MM/yyyy')).toBeNull();
    expect(parseText('31/02/2026', 'dd/MM/yyyy')).toBeNull();
  });

  it('compares and converts dates with isSameDay, parseIso, and toIso', () => {
    const d = parseIso('2026-08-15');
    expect(toIso(d)).toBe('2026-08-15');
    expect(isSameDay(d, new Date(2026, 7, 15))).toBe(true);
    expect(isSameDay(d, new Date(2026, 7, 16))).toBe(false);
  });

  it('parses a 2-digit year as the leading part in yyyy/MM/dd', () => {
    // Bypasses the 4-digit ISO fast path so the yyyy/MM/dd branch runs.
    expect(parseText('26/08/05', 'yyyy/MM/dd')).toBe('2026-08-05');
  });

  it('returns null when the text has no recognizable date parts', () => {
    expect(parseText('2026')).toBeNull();
    expect(parseText('hello')).toBeNull();
  });
});
