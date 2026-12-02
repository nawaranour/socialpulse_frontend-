/** @type {import('tailwindcss').Config} */

// Couleurs qui changent entre le mode clair et le mode sombre.
// Leurs valeurs sont définies dans index.css (étape 2).
const themed = [
  "background", "surface", "surface-bright", "surface-dim", "surface-variant",
  "surface-container-lowest", "surface-container-low", "surface-container",
  "surface-container-high", "surface-container-highest",
  "on-surface", "on-background", "on-surface-variant", "outline", "outline-variant",
  "primary", "on-primary", "primary-fixed", "tertiary", "tertiary-fixed",
  "secondary", "on-secondary-fixed-variant", "error", "error-container", "on-error-container",
];
const themedColors = Object.fromEntries(
  themed.map((name) => [name, `rgb(var(--${name}) / <alpha-value>)`])
);

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ...themedColors,
        // Couleurs identiques dans les deux modes
        "on-secondary-fixed": "#001c37", "inverse-primary": "#ffb1c0", "on-secondary": "#ffffff",
        "on-tertiary-container": "#fffbff", "primary-fixed-dim": "#ffb1c0", "on-primary-fixed": "#3f0017",
        "inverse-on-surface": "#f3f0ef", "on-error": "#ffffff", "secondary-fixed-dim": "#a0caff",
        "on-primary-fixed-variant": "#90003d", "on-tertiary-fixed-variant": "#7c2e00",
        "on-tertiary-fixed": "#360f00", "tertiary-container": "#c35110", "on-secondary-container": "#003965",
        "on-primary-container": "#fffbff", "secondary-container": "#4aa4fe", "surface-tint": "#bb0452",
        "primary-container": "#da2a67", "secondary-fixed": "#d2e4ff", "tertiary-fixed-dim": "#ffb596",
        "inverse-surface": "#313030", "on-tertiary": "#ffffff",
      },
      borderRadius: { DEFAULT: "1rem", lg: "2rem", xl: "3rem", full: "9999px" },
      spacing: {
        margin: "2.5rem", "space-lg": "1.5rem", "space-md": "1rem", "space-sm": "0.5rem",
        "space-xl": "2.5rem", gutter: "1.5rem", "margin-mobile": "1rem", "gutter-mobile": "1rem",
        "space-xs": "0.25rem",
      },
      fontFamily: {
        display: ["Outfit", "sans-serif"],
        "headline-md": ["Outfit", "sans-serif"], "body-sm": ["Plus Jakarta Sans", "sans-serif"],
        "display-hero": ["Outfit", "sans-serif"], "headline-metric-lg": ["Outfit", "sans-serif"],
        "body-lg": ["Plus Jakarta Sans", "sans-serif"], "headline-lg": ["Outfit", "sans-serif"],
        "label-uppercase": ["Plus Jakarta Sans", "sans-serif"], "label-inline": ["Plus Jakarta Sans", "sans-serif"],
        "display-hero-mobile": ["Outfit", "sans-serif"], "headline-metric-md": ["Outfit", "sans-serif"],
        "body-md": ["Plus Jakarta Sans", "sans-serif"],
      },
      fontSize: {
        "headline-md": ["22px", { lineHeight: "28px", letterSpacing: "-0.01em", fontWeight: "400" }],
        "body-sm": ["12px", { lineHeight: "16px", letterSpacing: "0em", fontWeight: "400" }],
        "display-hero": ["56px", { lineHeight: "64px", letterSpacing: "-0.03em", fontWeight: "200" }],
        "headline-metric-lg": ["48px", { lineHeight: "52px", letterSpacing: "-0.03em", fontWeight: "200" }],
        "body-lg": ["16px", { lineHeight: "24px", letterSpacing: "-0.01em", fontWeight: "400" }],
        "headline-lg": ["28px", { lineHeight: "36px", letterSpacing: "-0.02em", fontWeight: "300" }],
        "label-uppercase": ["11px", { lineHeight: "14px", letterSpacing: "0.08em", fontWeight: "600" }],
        "label-inline": ["12px", { lineHeight: "16px", letterSpacing: "0em", fontWeight: "500" }],
        "display-hero-mobile": ["40px", { lineHeight: "48px", letterSpacing: "-0.02em", fontWeight: "300" }],
        "headline-metric-md": ["32px", { lineHeight: "36px", letterSpacing: "-0.02em", fontWeight: "300" }],
        "body-md": ["14px", { lineHeight: "20px", letterSpacing: "0em", fontWeight: "400" }],
      },
    },
  },
  plugins: [],
}