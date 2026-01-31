import React from "react";

import {
  navigationDarkTheme,
  paperDarkTheme,
} from "../../constants/theme";

interface ThemeContextValue {
  paperTheme: typeof paperDarkTheme;
  navigationTheme: typeof navigationDarkTheme;
  mode: "dark";
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const value = React.useMemo<ThemeContextValue>(
    () => ({
      mode: "dark",
      paperTheme: paperDarkTheme,
      navigationTheme: navigationDarkTheme,
    }),
    []
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeMode(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useThemeMode must be used within ThemeProvider");
  return ctx;
}


