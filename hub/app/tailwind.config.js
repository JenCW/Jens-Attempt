/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["'JetBrains Mono'", "'Courier New'", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        mono: "0.14em",
        pill: "0.18em",
        eyebrow: "0.32em",
      },
      colors: {
        brand: {
          deep: "#0E0E0E",
          teal: "#21B9B2",
          "teal-hover": "#1CA19E",
          "teal-bright": "#2BE9D9",
          "teal-light": "#80F2E8",
        },
      },
    },
  },
  plugins: [],
};
