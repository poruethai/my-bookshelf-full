import { createContext, useContext, type PropsWithChildren } from 'react';
import { theme, type Theme } from './theme';

const ThemeContext = createContext<Theme>(theme);

/**
 * Single light "cozy library" theme for now.
 * Kept behind a context so a dark "night reading" theme can be added later
 * without touching components.
 */
export function ThemeProvider({ children }: PropsWithChildren) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
