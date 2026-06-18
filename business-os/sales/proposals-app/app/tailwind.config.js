/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Poppins"', "system-ui", "sans-serif"],
        sans: ['"Poppins"', "system-ui", "sans-serif"],
      },
      colors: {
        ink: "rgba(255,255,255,0.98)",
        paper: "#1C1C1A",
        muted: "rgba(255,255,255,0.60)",
        border: "rgba(255,255,255,0.10)",
        "border-dark": "rgba(255,255,255,0.18)",
        gold: "#21B9B2",
        "bg-subtle": "#242422",
        // Admin dark theme (matches hub)
        "admin-bg": "#0E0E0E",
        "admin-surface": "rgba(255,255,255,0.04)",
        "admin-border": "rgba(255,255,255,0.10)",
        "admin-text": "rgba(255,255,255,0.98)",
        "admin-muted": "rgba(255,255,255,0.60)",
      },
      spacing: {
        "section": "80px",
        "section-sm": "48px",
      },
      maxWidth: {
        "proposal": "700px",
        "admin": "1200px",
      },
      letterSpacing: {
        caps: "0.12em",
      },
    },
  },
  plugins: [],
};
