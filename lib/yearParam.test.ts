import { yearParam } from './yearParam';

describe('yearParam', () => {
  it('turns a four-digit year into a number', () => {
    expect(yearParam.parse('2026')).toBe(2026);
  });

  it.each(['', 'abc', '26', '20260', '2026abc', '0x7EA', '2026.0', '1e3'])(
    'rejects %j',
    (value) => {
      expect(yearParam.safeParse(value).success).toBe(false);
    }
  );
});
