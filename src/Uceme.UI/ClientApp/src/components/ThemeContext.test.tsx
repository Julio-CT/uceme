import { getEffectiveTheme, isChristmasPeriod } from './ThemeContext';

test.each([
  ['December 9', new Date(2026, 11, 9, 12), false],
  ['December 10', new Date(2026, 11, 10, 12), true],
  ['January 6', new Date(2027, 0, 6, 12), true],
  ['January 7', new Date(2027, 0, 7, 12), false],
])('Christmas period boundary: %s', (_label, date, expected) => {
  expect(isChristmasPeriod(date)).toBe(expected);
});

test('Christmas mode overrides the saved preference during the season', () => {
  expect(getEffectiveTheme(new Date(2026, 11, 20, 12), 'dark')).toBe(
    'christmas'
  );
});

test('uses the saved preference outside the Christmas period', () => {
  expect(getEffectiveTheme(new Date(2027, 0, 7, 12), 'dark')).toBe('dark');
});
