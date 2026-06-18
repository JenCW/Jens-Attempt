/** @type {import('tailwindcss').Config} */
// Brand v3 — dark editorial, teal accent, Poppins.
// Class names are preserved from v1/v2 to keep mobile layout intact.
// Color *values* now point at v3 tokens (see _platform/foundation/brand/tokens.css).
//   cream  → dark canvas (was light canvas in v1/v2)
//   ink    → light contrast (was dark in v1/v2) — used for text on dark + light pill buttons
//   turquoise → v3 accent
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // v3 semantic remap (existing class names kept)
        cream: "#141414",          // page canvas (dark)
        ink: "#F5F0E8",            // text + light surface contrast
        turquoise: "#21B9B2",      // v3 accent
        turquoiseDark: "#1CA19E",  // v3 accent hover
        warmBorder: "rgba(255,255,255,0.10)", // v3 border on dark
        // v3 additions for new use sites
        surface: "#1C1C1A",        // elevated surface
        elevated: "#242422",       // soft surface
        deep: "#0E0E0E",           // deepest bg
        accentBright: "#2BE9D9",   // bright accent
        accentDeep: "#094856",     // deep accent shadow
      },
      fontFamily: {
        display: ['Poppins', "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        body: ['Poppins', "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        lift: "0 20px 48px rgba(0, 0, 0, 0.40)",
      },
    },
  },
  plugins: [],
};
