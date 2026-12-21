import { describe, expect, it } from '@jest/globals';

import {
  addJalaliMonths,
  ageInYears,
  daysBetween,
  daysUntilJalaliOccurrence,
  formatAge,
  formatJalali,
  formatJalaliDateTime,
  formatJalaliLong,
  formatJalaliWithWeekday,
  formatRelative,
  formatRelativeTime,
  fromIsoDate,
  fromJalali,
  isValidJalali,
  jalaliMonthLength,
  nextJalaliOccurrence,
  parseJalaliInput,
  toIsoDate,
  toJalali,
} from './jalali';

// Dates are built with local-time constructors throughout, so the tests hold
// in any time zone.
const d = (y: number, m: number, day: number, h = 0, min = 0) => new Date(y, m - 1, day, h, min);

describe('conversion', () => {
  it('knows Nowruz', () => {
    expect(toJalali(d(2024, 3, 20))).toEqual({ jy: 1403, jm: 1, jd: 1 });
    expect(fromJalali(1403, 1, 1)).toEqual(d(2024, 3, 20));
  });

  it('round-trips every day of a leap year', () => {
    for (
      let day = d(2024, 3, 20);
      day < d(2025, 3, 21);
      day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)
    ) {
      const { jy, jm, jd } = toJalali(day);
      expect(fromJalali(jy, jm, jd)).toEqual(day);
    }
  });

  it('knows which Esfand has 30 days', () => {
    expect(jalaliMonthLength(1403, 12)).toBe(30);
    expect(jalaliMonthLength(1404, 12)).toBe(29);
    expect(jalaliMonthLength(1404, 1)).toBe(31);
    expect(jalaliMonthLength(1404, 7)).toBe(30);
  });
});

describe('ISO dates', () => {
  it('writes and reads local calendar dates', () => {
    expect(toIsoDate(d(2024, 1, 5))).toBe('2024-01-05');
    expect(fromIsoDate('2024-01-05')).toEqual(d(2024, 1, 5));
  });

  it('rejects impossible and malformed dates', () => {
    expect(fromIsoDate('2024-02-29')).toEqual(d(2024, 2, 29));
    expect(fromIsoDate('2023-02-29')).toBeNull();
    expect(fromIsoDate('2024-13-01')).toBeNull();
    expect(fromIsoDate('2024-1-5')).toBeNull();
    expect(fromIsoDate('')).toBeNull();
  });

  it('round-trips a four-digit Gregorian year below 100 without a century offset', () => {
    expect(toIsoDate(fromIsoDate('0042-06-11')!)).toBe('0042-06-11');
  });
});

it('uses actual Jalali month lengths, clamping Esfand and crossing Nowruz', () => {
  expect(addJalaliMonths(fromJalali(1403, 11, 30), 1)).toEqual(fromJalali(1403, 12, 30));
  expect(addJalaliMonths(fromJalali(1404, 11, 30), 1)).toEqual(fromJalali(1404, 12, 29));
  expect(addJalaliMonths(fromJalali(1404, 10, 30), 3)).toEqual(fromJalali(1405, 1, 30));
});

describe('parseJalaliInput', () => {
  const now = fromJalali(1405, 6, 28);

  it('reads the ways a date is typed', () => {
    expect(parseJalaliInput('1403/05/12', now)).toEqual(fromJalali(1403, 5, 12));
    expect(parseJalaliInput('۱۴۰۳-۵-۱۲', now)).toEqual(fromJalali(1403, 5, 12));
    expect(parseJalaliInput(' 1403.5.12 ', now)).toEqual(fromJalali(1403, 5, 12));
  });

  it('reads a two-digit year as the nearest plausible one', () => {
    expect(parseJalaliInput('03/5/12', now)).toEqual(fromJalali(1403, 5, 12));
    expect(parseJalaliInput('65/3/12', now)).toEqual(fromJalali(1365, 3, 12));
    // Next year is still plausible (a follow-up date); the year after is not.
    expect(parseJalaliInput('06/1/15', now)).toEqual(fromJalali(1406, 1, 15));
    expect(parseJalaliInput('07/1/15', now)).toEqual(fromJalali(1307, 1, 15));
  });

  it('accepts Esfand 30 only in a leap year', () => {
    expect(parseJalaliInput('1403/12/30', now)).toEqual(fromJalali(1403, 12, 30));
    expect(parseJalaliInput('1404/12/30', now)).toBeNull();
  });

  it('handles the century boundary only on abbreviated years', () => {
    expect(parseJalaliInput('۰۰/۰۱/۰۱', fromJalali(1399, 12, 29))).toEqual(fromJalali(1400, 1, 1));
    expect(parseJalaliInput('0042/01/01', now)).toBeNull();
  });

  it('rejects anything that is not exactly a day, month and year', () => {
    for (const bad of ['1403/13/01', '1403/05', '1403/05/12/08', '403/05/12', '12/05/1403', '', 'فردا']) {
      expect(parseJalaliInput(bad, now)).toBeNull();
    }
  });

  it.each(['-1403/5/12', '1403/5/-12', '+1403/5/12', '1403abc5xyz12', 'date:1403/5/12', '1403/5/12?', '1403//5/12'])(
    'never strips malformed date text into a valid date (%s)',
    (text) => {
      expect(parseJalaliInput(text, now)).toBeNull();
    },
  );

  it('accepts Arabic digits and whitespace around separators', () => {
    expect(parseJalaliInput('١٤٠٣ / ٥ / ١٢', now)).toEqual(fromJalali(1403, 5, 12));
  });
});

describe('formatting', () => {
  const day = d(2024, 8, 2, 14, 30); // 12 Mordad 1403, a Friday

  it('formats dates in Persian digits', () => {
    expect(formatJalali(day)).toBe('۱۴۰۳/۰۵/۱۲');
    expect(formatJalaliLong(day)).toBe('۱۲ مرداد ۱۴۰۳');
    expect(formatJalaliWithWeekday(day)).toBe('جمعه ۱۲ مرداد');
    expect(formatJalaliDateTime(day)).toBe('۱۲ مرداد ۱۴۰۳، ۱۴:۳۰');
  });

  it('accepts the storage formats: Date, unix ms, ISO date, ISO date-time', () => {
    expect(formatJalali(day.getTime())).toBe('۱۴۰۳/۰۵/۱۲');
    expect(formatJalali('2024-08-02')).toBe('۱۴۰۳/۰۵/۱۲');
    expect(formatJalali(day.toISOString())).toBe('۱۴۰۳/۰۵/۱۲');
  });

  it('accepts valid ISO date-times with local and offset clocks', () => {
    const local = '2024-08-02T14:30:00';
    expect(formatJalali(local)).toBe('۱۴۰۳/۰۵/۱۲');
    expect(formatJalaliDateTime(local)).toBe('۱۲ مرداد ۱۴۰۳، ۱۴:۳۰');

    const offset = '2024-08-02T14:30:00+03:30';
    expect(formatJalaliDateTime(offset)).toBe(formatJalaliDateTime(new Date(offset)));
  });

  it('rejects impossible ISO date-times instead of normalizing them', () => {
    for (const invalid of [
      '2024-02-30T12:00:00.000Z',
      '2023-02-29T12:00:00Z',
      '2024-04-31T12:00:00Z',
      '2024-08-02T24:00:00Z',
      '2024-08-02T12:60:00Z',
      '2024-08-02T12:00:60Z',
      '2024-08-02T12:00:00+14:01',
      '2024-08-02T12:00:00.1234Z',
      '2024-08-02T12:00:00Zjunk',
    ]) {
      expect(formatJalali(invalid)).toBe('—');
      expect(formatJalaliDateTime(invalid)).toBe('—');
    }
  });

  it('never guesses at anything else', () => {
    // new Date('1403/05/12') would read this as the Gregorian year 1403.
    expect(formatJalali('1403/05/12')).toBe('—');
    expect(formatJalali('yesterday')).toBe('—');
    expect(formatJalali(null)).toBe('—');
    expect(formatJalali(new Date(Number.NaN))).toBe('—');
    expect(() => formatJalali('9999-01-01')).not.toThrow();
    expect(formatJalali('9999-01-01')).toBe('—');
  });
});

describe('calendar input boundaries', () => {
  it.each([
    [1403.5, 1, 1],
    [1403, 1.5, 1],
    [1403, 1, 1.5],
    [Number.NaN, 1, 1],
    [3178, 1, 1],
  ])('rejects non-integer or unsupported dates (%s, %s, %s)', (year, month, day) => {
    expect(isValidJalali(year, month, day)).toBe(false);
  });

  it('never rolls an impossible date into another day', () => {
    expect(() => fromJalali(1404, 12, 30)).toThrow();
    expect(() => nextJalaliOccurrence(7, 31, fromJalali(1405, 1, 1))).toThrow();
  });

  it('matches the independent ICU Persian calendar for every month boundary from 1300 through 1500', () => {
    const independent = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      numberingSystem: 'latn',
    });
    for (let year = 1300; year <= 1500; year++) {
      for (let month = 1; month <= 12; month++) {
        for (const day of [1, jalaliMonthLength(year, month)]) {
          const date = fromJalali(year, month, day);
          const parts = independent.formatToParts(date);
          expect(parts.find((p) => p.type === 'year')?.value).toBe(String(year));
          expect(parts.find((p) => p.type === 'month')?.value).toBe(String(month));
          expect(parts.find((p) => p.type === 'day')?.value).toBe(String(day));
          expect(toJalali(date)).toEqual({ jy: year, jm: month, jd: day });
        }
      }
    }
  });
});

describe('relative days', () => {
  const now = d(2024, 6, 10, 15, 0);

  it('counts calendar days, not 24-hour periods', () => {
    expect(daysBetween(d(2024, 6, 11, 0, 5), d(2024, 6, 10, 23, 55))).toBe(1);
    expect(daysBetween(d(2024, 6, 10, 23, 59), d(2024, 6, 10, 0, 0))).toBe(0);
  });

  it.each([
    [0, 'امروز'],
    [1, 'فردا'],
    [-1, 'دیروز'],
    [2, 'پس‌فردا'],
    [-2, 'پریروز'],
    [5, '۵ روز دیگر'],
    [-10, '۱۰ روز پیش'],
  ])('describes %d days away as %j', (offset, text) => {
    expect(formatRelative(d(2024, 6, 10 + offset, 9, 0), now)).toBe(text);
  });

  it('falls back to the date beyond two weeks', () => {
    expect(formatRelative(d(2024, 5, 1), now)).toBe(formatJalaliLong(d(2024, 5, 1)));
  });

  it('uses minutes and hours for today', () => {
    expect(formatRelativeTime(new Date(now.getTime() - 20_000), now)).toBe('همین الان');
    expect(formatRelativeTime(new Date(now.getTime() - 5 * 60_000), now)).toBe('۵ دقیقه پیش');
    expect(formatRelativeTime(d(2024, 6, 10, 12, 0), now)).toBe('۳ ساعت پیش');
    expect(formatRelativeTime(d(2024, 6, 9, 20, 0), now)).toBe('دیروز');
  });

  it.each([
    [-20, 'امروز'],
    [35, 'همین الان'],
    [60, '۱ دقیقه پیش'],
    [3_580, '۵۹ دقیقه پیش'],
    [3_600, '۱ ساعت پیش'],
    [5_400, '۱ ساعت پیش'],
  ])('reports completed elapsed units for %s seconds', (seconds, expected) => {
    expect(formatRelativeTime(new Date(now.getTime() - seconds * 1000), now)).toBe(expected);
  });
});

describe('age', () => {
  const now = d(2024, 6, 1);

  it('states age the way it is said clinically', () => {
    expect(formatAge('2020-01-15', null, now)).toBe('۴ ساله');
    expect(formatAge('2023-06-01', null, now)).toBe('۱۲ ماهه');
    expect(formatAge('2024-03-27', null, now)).toBe('۲ ماه و ۵ روز');
    expect(formatAge('2024-04-01', null, now)).toBe('۲ ماهه');
    expect(formatAge('2024-05-01', null, now)).toBe('۳۱ روزه');
  });

  it('falls back to a recorded age in years', () => {
    expect(formatAge(null, 40, now)).toBe('حدود ۴۰ ساله');
    expect(formatAge(null, null, now)).toBe('—');
  });

  it('counts whole years up to the birthday', () => {
    expect(ageInYears('2000-06-02', null, now)).toBe(23);
    expect(ageInYears('2000-06-01', null, now)).toBe(24);
    expect(ageInYears(null, 30, now)).toBe(30);
  });

  it('withholds age from a future imported birth date without substituting a fallback', () => {
    const current = d(2026, 10, 12, 10, 0);
    expect(formatAge('2026-10-13', 42, current)).toBe('—');
    expect(ageInYears('2026-10-13', 42, current)).toBeNull();
  });

  it('withholds a calculated age when the supplied clock is invalid', () => {
    expect(formatAge('2026-10-01', null, new Date(NaN))).toBe('—');
    expect(ageInYears('2026-10-01', null, new Date(NaN))).toBeNull();
  });

  it('uses the birth civil date without inferring its unknown hour', () => {
    const current = d(2026, 10, 12, 10, 0);
    const sameDate = d(2026, 10, 12, 20, 0);
    expect(formatAge(sameDate, null, current)).toBe('۰ روزه');
    expect(ageInYears(sameDate, null, current)).toBe(0);
  });

  it('preserves a leap-day birthday and recorded-age fallback at the boundaries', () => {
    expect(ageInYears('2000-02-29', null, d(2025, 2, 28))).toBe(24);
    expect(ageInYears('2000-02-29', null, d(2025, 3, 1))).toBe(25);
    expect(formatAge(null, 40, new Date(NaN))).toBe('حدود ۴۰ ساله');
    expect(ageInYears(null, 40, new Date(NaN))).toBe(40);
  });
});

describe('recurring Jalali occasions', () => {
  it('finds this year’s occurrence, today included', () => {
    const from = fromJalali(1403, 5, 1);
    expect(nextJalaliOccurrence(5, 1, new Date(from.getTime() + 15 * 3_600_000))).toEqual(from);
    expect(nextJalaliOccurrence(5, 3, from)).toEqual(fromJalali(1403, 5, 3));
    expect(daysUntilJalaliOccurrence(5, 3, from)).toBe(2);
  });

  it('moves to next year once the day has passed', () => {
    expect(nextJalaliOccurrence(1, 1, fromJalali(1403, 5, 1))).toEqual(fromJalali(1404, 1, 1));
  });

  it('keeps an Esfand 30 birthday in non-leap years, on Esfand 29', () => {
    expect(nextJalaliOccurrence(12, 30, fromJalali(1403, 1, 10))).toEqual(fromJalali(1403, 12, 30));
    expect(nextJalaliOccurrence(12, 30, fromJalali(1404, 1, 10))).toEqual(fromJalali(1404, 12, 29));
  });
});
