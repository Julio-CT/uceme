import * as React from 'react';

type Theme = 'light' | 'dark' | 'christmas';
type PreferredTheme = 'light' | 'dark';
type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: PreferredTheme) => void;
};

export function isChristmasPeriod(date: Date): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 10) || (month === 0 && day <= 6);
}

export function getEffectiveTheme(
  date: Date,
  preferredTheme: PreferredTheme
): Theme {
  return isChristmasPeriod(date) ? 'christmas' : preferredTheme;
}

export const ThemeContext = React.createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => undefined,
});

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [preferredTheme, setPreferredTheme] =
    React.useState<PreferredTheme>('light');
  const [currentDate, setCurrentDate] = React.useState(() => new Date());

  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const saved = window.localStorage.getItem('uceme-theme');
    setPreferredTheme(saved === 'dark' ? 'dark' : 'light');

    let midnightTimeout: number | undefined;
    const updateCurrentDate = () => {
      const now = new Date();
      setCurrentDate(now);
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1
      );
      midnightTimeout = window.setTimeout(
        updateCurrentDate,
        nextMidnight.getTime() - now.getTime()
      );
    };

    updateCurrentDate();
    return () => {
      if (midnightTimeout !== undefined) window.clearTimeout(midnightTimeout);
    };
  }, []);

  const theme = getEffectiveTheme(currentDate, preferredTheme);

  const setTheme = React.useCallback((next: PreferredTheme) => {
    setPreferredTheme(next);
    if (typeof window !== 'undefined')
      window.localStorage.setItem('uceme-theme', next);
  }, []);

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.remove('dark', 'christmas');
    if (theme === 'dark') document.documentElement.classList.add('dark');
    if (theme === 'christmas')
      document.documentElement.classList.add('christmas');
  }, [theme]);

  React.useEffect(() => {
    if (
      typeof document === 'undefined' ||
      document.getElementById('uceme-snow-layer')
    )
      return;
    const layer = document.createElement('div');
    layer.id = 'uceme-snow-layer';
    layer.setAttribute('aria-hidden', 'true');
    const glyphs = ['❄', '❅', '•'];
    for (let index = 0; index < 28; index += 1) {
      const flake = document.createElement('span');
      flake.className = 'uceme-snowflake';
      flake.textContent = glyphs[index % glyphs.length];
      flake.style.left = `${(index * 37) % 100}%`;
      flake.style.fontSize = `${10 + (index % 4) * 3}px`;
      flake.style.animationDuration = `${7 + (index % 5) * 2.2}s`;
      flake.style.animationDelay = `${-1 * ((index * 1.3) % 9)}s`;
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
  }, []);

  const value = React.useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
