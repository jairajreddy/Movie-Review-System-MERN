import { describe, expect, it } from 'vitest';
import { formatShowDate, formatShowTime, getLocalDateValue } from './dateLabels';

describe('show date labels', () => {
  it('formats today, tomorrow, and ordinal day numbers', () => {
    const now = new Date(2026, 11, 6, 12);

    expect(formatShowDate(new Date(2026, 11, 6, 18), now)).toBe('6th DEC 2026 (TODAY)');
    expect(formatShowDate(new Date(2026, 11, 7, 18), now)).toBe('7th DEC 2026 (TOMORROW)');
    expect(formatShowDate(new Date(2026, 11, 11, 18), now)).toContain('11th DEC 2026');
  });

  it('formats local date input values and show times', () => {
    expect(getLocalDateValue(new Date(2026, 11, 6, 12))).toBe('2026-12-06');
    expect(formatShowTime(new Date(2026, 11, 6, 19, 30))).toBe('7:30 PM');
  });
});
