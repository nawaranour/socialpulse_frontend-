import { createContext, createElement, useContext, useEffect, useState } from "react";

// Thème partagé par toute l'application (en-tête, page Profil…).
// Au premier chargement : le choix enregistré, sinon la préférence du système.
function getInitialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // localStorage indisponible : on ignore
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  // À chaque changement : ajoute ou retire la classe "dark" sur <html> et mémorise le choix
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  return createElement(ThemeContext.Provider, { value: [theme, setTheme] }, children);
}

export default function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme doit être utilisé dans <ThemeProvider>.");
  return ctx;
}
