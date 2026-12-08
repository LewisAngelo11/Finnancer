"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Theme = "dark" | "light";

const THEME_COOKIE = "finnancer-theme";

const THEME_COLORS: Record<Theme, string> = {
  dark: "#000000",
  light: "#f6f6f7",
};

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  initialTheme: Theme;
  children: ReactNode;
};

function applyThemeChrome(theme: Theme) {
  if (typeof document === "undefined") return;

  const color = THEME_COLORS[theme];
  let meta = document.querySelector('meta[name="theme-color"]:not([media])');

  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    document.head.appendChild(meta);
  }

  meta.setAttribute("content", color);

  // Media-specific tags from Next metadata: keep them in sync for OS preference
  // when the user hasn't forced a theme in-app, but override with an explicit tag.
  document
    .querySelectorAll('meta[name="theme-color"][media]')
    .forEach((node) => {
      node.setAttribute("content", color);
    });

  let statusBar = document.querySelector(
    'meta[name="apple-mobile-web-app-status-bar-style"]',
  );
  if (!statusBar) {
    statusBar = document.createElement("meta");
    statusBar.setAttribute("name", "apple-mobile-web-app-status-bar-style");
    document.head.appendChild(statusBar);
  }
  statusBar.setAttribute(
    "content",
    theme === "light" ? "default" : "black-translucent",
  );
}

export function ThemeProvider({ initialTheme, children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  useEffect(() => {
    applyThemeChrome(theme);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    document.cookie = `${THEME_COOKIE}=${next};path=/;max-age=31536000;SameSite=Lax`;
    applyThemeChrome(next);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme debe usarse dentro de un ThemeProvider");
  }
  return context;
}
