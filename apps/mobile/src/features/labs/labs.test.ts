import { describe, expect, it } from '@jest/globals';

import {
  computeFlag,
  flagTone,
  formatRange,
  parseLabNumber,
  parseLabValue,
  parseRangeInput,
  type LabFlag,
} from './flags';
import { isUnreadableNumber, labsToReview, panelResultsLine, labSeriesGroups, parsePastedTable } from './logic';
import { analyteDef, ANALYTE_ORDER, LAB_PRESETS, rangeFor } from './presets';

describe('parseLabNumber', () => {
  it.each([
    ['4.1', 4.1],
    ['۱۲٫۵', 12.5],
    ['7,500', 7500],
    ['250,000', 250000],
    ['<0.01', 0.01],
    ['> 1000', 1000],
    ['≤5', 5],
    ['-3', -3],
  ])('reads %j as %d', (typed, value) => {
    expect(parseLabNumber(typed)).toBe(value);
  });

  // Text results stay text: they are displayed as typed and never plotted.
  it.each(['Positive', 'trace', '1+', '12,5', 'hemolyzed', '', null])('does not read %j as a number', (typed) => {
    expect(parseLabNumber(typed)).toBeNull();
  });
});

describe('computeFlag', () => {
  it('flags against the row’s own range', () => {
    expect(computeFlag(5.6, 3.5, 5.1)).toBe('high');
    expect(computeFlag(3.2, 3.5, 5.1)).toBe('low');
    expect(computeFlag(4.1, 3.5, 5.1)).toBe('normal');
    expect(computeFlag(5.1, 3.5, 5.1)).toBe('normal');
  });

  it('works with a one-sided range', () => {
    expect(computeFlag(1.5, null, 1.2)).toBe('high');
    expect(computeFlag(40, 35, null)).toBe('normal');
  });

  it('never flags without a value or a range, and never invents a critical flag', () => {
    expect(computeFlag(null, 3.5, 5.1)).toBeNull();
    expect(computeFlag(9.9, null, null)).toBeNull();
    // K 9.9 against 3.5–5.1 is "high", not "critical": critical thresholds
    // are the physician's call, not a multiple of the normal range.
    expect(computeFlag(9.9, 3.5, 5.1)).toBe('high');
  });

  // A bounded result is not the number it contains. Dropping the sign is how a
  // troponin reported as ">100" against an upper limit of 100 ends up green.
  it('keeps the comparator a lab reported the result with', () => {
    expect(parseLabValue('>100')).toEqual({ value: 100, comparator: '>' });
    expect(parseLabValue('≤ ۰٫۰۱')).toEqual({ value: 0.01, comparator: '<=' });
    expect(parseLabValue('4.1')).toEqual({ value: 4.1, comparator: null });
    expect(parseLabValue('Positive')).toBeNull();
  });

  /*
   * The reference interval is inclusive, so a bound that still allows a normal
   * value must not be flagged. A wrong flag on a lab table reads as a fact.
   */
  it.each([
    ['>100', 'high'],
    ['>=100', null],
    ['<3', 'low'],
    ['<=3', null],
    ['<5', null],
    ['>5', null],
    ['100', 'normal'],
    ['3', 'normal'],
  ])('reads %j against an inclusive 3–100 range as %s', (typed, expected) => {
    expect(computeFlag(parseLabValue(typed), 3, 100)).toBe(expected);
  });

  it('judges a bounded result by what the bound proves', () => {
    // At or above the upper limit: high, whatever the true value is.
    expect(computeFlag(parseLabValue('>100'), null, 100)).toBe('high');
    expect(computeFlag(parseLabValue('>=0.5'), null, 0.04)).toBe('high');
    // A lower bound inside the range proves nothing — no reassuring flag.
    expect(computeFlag(parseLabValue('>0.01'), null, 0.04)).toBeNull();
    // An upper bound at or below the lower limit is low; below the upper
    // limit it is genuinely not high.
    expect(computeFlag(parseLabValue('<3.5'), 3.5, 5.1)).toBe('low');
    expect(computeFlag(parseLabValue('<0.01'), null, 0.04)).toBe('normal');
    // ...but an upper bound above the upper limit says nothing either way.
    expect(computeFlag(parseLabValue('<200'), null, 100)).toBeNull();
  });

  it('maps flags to tones', () => {
    expect(flagTone('high')).toBe('warning');
    expect(flagTone('low')).toBe('info');
    expect(flagTone('critical_high')).toBe('danger');
    expect(flagTone('normal')).toBeNull();
  });
});

describe('reference ranges', () => {
  it('formats ranges in Latin digits', () => {
    expect(formatRange(135, 145)).toBe('135–145');
    expect(formatRange(null, 1.2)).toBe('≤ 1.2');
    expect(formatRange(40, null)).toBe('≥ 40');
    expect(formatRange(null, null)).toBe('');
  });

  it.each([
    ['135-145', { low: 135, high: 145 }],
    ['۱۳۵ - ۱۴۵', { low: 135, high: 145 }],
    ['3٫5–5٫1', { low: 3.5, high: 5.1 }],
    ['150,000 - 450,000', { low: 150000, high: 450000 }],
    ['-2 to +2', { low: -2, high: 2 }],
    ['۱۰ تا ۲۰', { low: 10, high: 20 }],
    ['≤5', { low: null, high: 5 }],
    ['<=5', { low: null, high: 5 }],
    ['≥ 40', { low: 40, high: null }],
    ['>= 40', { low: 40, high: null }],
    ['', { low: null, high: null }],
  ])('reads %j', (typed, range) => {
    expect(parseRangeInput(typed)).toEqual(range);
  });

  it.each(['<5', '>40', '145-135', 'normal', '5-', '<abc', '1,5-2'])('refuses %j', (typed) => {
    expect(parseRangeInput(typed)).toBeNull();
  });

  it('round-trips what it displays', () => {
    expect(parseRangeInput(formatRange(3.5, 5.1).replace('–', '-'))).toEqual({ low: 3.5, high: 5.1 });
    expect(parseRangeInput(formatRange(null, 1.2))).toEqual({ low: null, high: 1.2 });
    expect(parseRangeInput(formatRange(40, null))).toEqual({ low: 40, high: null });
    expect(computeFlag(1.2, null, 1.2)).toBe('normal');
    expect(computeFlag(40, 40, null)).toBe('normal');
  });
});

describe('presets', () => {
  const adultMale = { sex: 'male' as const, ageYears: 40 };
  const adultFemale = { sex: 'female' as const, ageYears: 40 };

  it('gives sex-specific ranges only when sex is known', () => {
    const hb = analyteDef('hb');
    expect(rangeFor(hb, adultMale)).toEqual({ low: 13.5, high: 17.5 });
    expect(rangeFor(hb, adultFemale)).toEqual({ low: 12, high: 15.5 });
    expect(rangeFor(hb, { sex: null, ageYears: 40 })).toBeNull();
  });

  it('gives no adult range to children or to an unknown age', () => {
    const wbc = analyteDef('WBC');
    expect(rangeFor(wbc, adultMale)).toEqual({ low: 4, high: 10 });
    expect(rangeFor(wbc, { sex: 'male', ageYears: 6 })).toBeNull();
    expect(rangeFor(wbc, { sex: 'male', ageYears: null })).toBeNull();
  });

  it('leaves method-dependent analytes and qualitative results without a range', () => {
    expect(rangeFor(analyteDef('ALP'), adultMale)).toBeNull();
    expect(rangeFor(analyteDef('Nitrite'), adultMale)).toBeNull();
    expect(rangeFor(undefined, adultMale)).toBeNull();
  });

  it('uses unique panel keys and consistent definitions for shared analytes', () => {
    expect(new Set(LAB_PRESETS.map((p) => p.key)).size).toBe(LAB_PRESETS.length);
    const definitions = LAB_PRESETS.flatMap((p) => p.analytes);
    expect(ANALYTE_ORDER.size).toBe(new Set(definitions.map((a) => a.analyte.toLowerCase())).size);
    for (const preset of LAB_PRESETS) {
      expect(new Set(preset.analytes.map((a) => a.analyte.toLowerCase())).size).toBe(preset.analytes.length);
      for (const a of preset.analytes) {
        expect(analyteDef(a.analyte)).toEqual(a);
        for (const range of [a.ref, a.refMale, a.refFemale]) {
          if (range?.low != null && range.high != null) expect(range.low).toBeLessThan(range.high);
        }
      }
    }
  });
  it.each(['abg', 'vbg'])('leaves %s reference ranges for the source report', (key) => {
    const panel = LAB_PRESETS.find((p) => p.key === key)!;
    expect(panel.analytes.some((a) => a.analyte === 'pH')).toBe(true);
    expect(panel.analytes.every((a) => !a.ref && !a.refMale && !a.refFemale)).toBe(true);
  });
});

describe('parsePastedTable', () => {
  it('reads tab-separated rows from a spreadsheet', () => {
    expect(parsePastedTable('Na\t138\tmEq/L\nK\t4.1\tmEq/L')).toEqual([
      ['Na', '138', 'mEq/L'],
      ['K', '4.1', 'mEq/L'],
    ]);
  });

  it('reads CSV and space-aligned text, and skips a header row', () => {
    expect(parsePastedTable('Test,Result\nCr,1.1')).toEqual([['Cr', '1.1', undefined]]);
    expect(parsePastedTable('Hb    12.5    g/dL\r\nPlt   250')).toEqual([
      ['Hb', '12.5', 'g/dL'],
      ['Plt', '250', undefined],
    ]);
  });

  it('ignores lines without a name and a value', () => {
    expect(parsePastedTable('\nCBC\n\nWBC\t7.2\n')).toEqual([['WBC', '7.2', undefined]]);
  });

  // An empty cell used to be dropped, which slid every later column one to the
  // left: a row with no value took its unit as the result.
  it('keeps column positions when a cell is empty', () => {
    expect(parsePastedTable('Na\t\tmEq/L\nK\t4.1\tmEq/L')).toEqual([['K', '4.1', 'mEq/L']]);
    expect(parsePastedTable('Cr,,mg/dL\nCr,1.1,mg/dL')).toEqual([['Cr', '1.1', 'mg/dL']]);
  });

  it('reads a quoted CSV cell that contains the separator', () => {
    expect(parsePastedTable('Plt,"250,000",/µL')).toEqual([['Plt', '250,000', '/µL']]);
    expect(parseLabNumber('250,000')).toBe(250000);
  });
});

describe('labSeriesGroups', () => {
  const row = (
    unit: string | null,
    context: { specimen?: string; method?: string; title?: string; refHigh?: number; labName?: string } = {},
  ) => ({
    panelName: context.title ?? 'Chemistry',
    specimen: context.specimen,
    method: context.method,
    labName: context.labName,
    value: { analyte: 'Cr', unit, refHigh: context.refHigh },
  });

  it('never merges recorded units or assumes a unit for an unlabeled result', () => {
    const a = row('mg/dL'),
      b = row(' mg/dL '),
      c = row(null),
      d = row('Mg/dL');
    expect([...labSeriesGroups([a, b, c, d]).values()]).toEqual([[a, b], [c], [d]]);
  });

  it('separates specimen, method, source lab and reference band', () => {
    const a = row('mg/dL', { specimen: 'serum', method: 'Method A', refHigh: 1.2, labName: 'Lab A' });
    expect(
      labSeriesGroups([
        a,
        { ...a, specimen: 'urine' },
        { ...a, method: 'Method B' },
        { ...a, labName: 'Lab B' },
        { ...a, value: { ...a.value, refHigh: 1.3 } },
      ]).size,
    ).toBe(5);
  });

  it('keeps explicit mixed and unknown specimens out of the chart', () => {
    const ambiguous = ['arterial / venous', 'mixed blood', 'unknown', 'نامشخص'].map((specimen) => ({
      panelName: 'ABG',
      specimen,
      value: { analyte: 'pH', unit: null },
    }));
    expect(labSeriesGroups(ambiguous).size).toBe(0);
  });
});
describe('isUnreadableNumber', () => {
  /*
   * A potassium typed as "5,8" was stored as text, got no flag and sat in the
   * flowsheet looking normal. The entry screen now refuses it by name.
   */
  it('catches a decimal comma in an analyte that is always a number', () => {
    expect(isUnreadableNumber('5,8', true)).toBe(true);
    expect(isUnreadableNumber('۵٫۸', true)).toBe(false);
    expect(isUnreadableNumber('5.8', true)).toBe(false);
    expect(isUnreadableNumber('7,500', true)).toBe(false);
    expect(isUnreadableNumber('<0.01', true)).toBe(false);
    expect(isUnreadableNumber('hemolyzed', true)).toBe(true);
    expect(isUnreadableNumber('', true)).toBe(false);
  });

  it('lets a row the user named keep a text result, but not a broken number', () => {
    expect(isUnreadableNumber('negative', false)).toBe(false);
    expect(isUnreadableNumber('5,8', false)).toBe(true);
    expect(isUnreadableNumber('>1,2', false)).toBe(true);
  });
});

describe('labsToReview', () => {
  const at = (day: number) => new Date(2026, 8, day, 8, 0);
  const row = (analyte: string, value: string, flag: LabFlag | null, day: number) => ({
    value: { analyte, value, valueNum: parseLabNumber(value), flag },
    collectedAt: at(day),
  });

  it('lets the newest result of each analyte decide, newest first', () => {
    const result = labsToReview([
      row('K', '4.2', 'normal', 3),
      row('Cr', '1.9', 'high', 3),
      row('k', '5.8', 'high', 2),
      row('Cr', '1.0', 'normal', 2),
      row('Na', '128', 'low', 1),
    ]);
    // Yesterday's high potassium is not news once this morning's is normal.
    expect(result.rows.map((r) => `${r.value.analyte} ${r.value.value}`)).toEqual(['Cr 1.9', 'Na 128']);
    expect(result.analytes).toBe(3);
    expect(result.latestAt).toEqual(at(3));
  });

  it('keeps every flagged result tied for newest, regardless of query order', () => {
    const normal = row('K', '4.2', 'normal', 3);
    const high = row('K', '5.8', 'high', 3);
    for (const tied of [
      [normal, high],
      [high, normal],
    ]) {
      const result = labsToReview([...tied, row('K', '5.9', 'high', 2)]);
      expect(result.rows).toEqual([high]);
      expect(result.analytes).toBe(1);
      expect(labsToReview([...tied, row('K', '4.1', 'normal', 4)]).rows).toEqual([]);
    }
  });

  it('keeps simultaneous flags from unclassified observations in the same report', () => {
    const first = { ...row('pH', '7.1', 'low', 1), panelId: 'mixed' };
    const second = { ...row('pH', '7.8', 'high', 1), panelId: 'mixed' };
    expect(labsToReview([first, second]).rows).toEqual([first, second]);
  });

  it('shows a number it cannot read, and says nothing about a result without a range', () => {
    const result = labsToReview([row('K', '5,8', null, 2), row('Troponin', '0.8', null, 2)]);
    expect(result.rows.map((r) => r.value.analyte)).toEqual(['K']);
    expect(result.analytes).toBe(2);
  });

  it('has nothing to say about no results', () => {
    expect(labsToReview([])).toEqual({ rows: [], analytes: 0, latestAt: null });
  });
});

describe('panelResultsLine', () => {
  const value = (analyte: string, text: string, flag: LabFlag | null = null) => ({
    analyte,
    value: text,
    valueNum: parseLabNumber(text),
    flag,
  });

  it('puts what needs a look first, and keeps the rest in entry order', () => {
    expect(
      panelResultsLine([
        value('Na', '138', 'normal'),
        value('K', '5,8'),
        value('Cr', '1.9', 'high'),
        value('BUN', '18', 'normal'),
        value('Troponin', ''),
      ]),
    ).toBe('K 5,8 ? · Cr 1.9 H · Na 138 · BUN 18');
  });
});
