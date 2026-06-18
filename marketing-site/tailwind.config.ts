import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#141414",
        "bg-elevated": "#1C1C1A",
        "bg-soft": "#242422",
        "bg-deep": "#0E0E0E",
        footer: "#0A0A0A",
        fg1: "rgba(255,255,255,0.98)",
        fg2: "rgba(255,255,255,0.82)",
        fg3: "rgba(255,255,255,0.60)",
        fg4: "rgba(255,255,255,0.40)",
        accent: "#21B9B2",
        "accent-hover": "#1CA19E",
        "accent-bright": "#2BE9D9",
        "accent-light": "#80F2E8",
        "accent-deep": "#094856",
        border: "rgba(255,255,255,0.10)",
        "border-strong": "rgba(255,255,255,0.18)",
        "accent-border": "rgba(43,233,217,0.4)",
      },
      fontFamily: {
        display: ["var(--font-poppins)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-poppins)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      letterSpacing: {
        display: "-0.04em",
        tighter: "-0.02em",
        tightest: "-0.02em",
        tight: "-0.01em",
        mono: "0.14em",
        pill: "0.18em",
      },
      maxWidth: {
        content: "1100px",
        wide: "1320px",
        narrow: "720px",
      },
      borderRadius: {
        sm: "2px",
        md: "6px",
        lg: "12px",
        pill: "999px",
      },
      fontSize: {
        display: ["clamp(60px,7vw,112px)", { lineHeight: "1.02" }],
        h1: ["clamp(48px,6vw,84px)", { lineHeight: "1.04" }],
        h2: ["clamp(38px,4.6vw,64px)", { lineHeight: "1.06" }],
        h3: ["clamp(26px,2.8vw,38px)", { lineHeight: "1.12" }],
        h4: ["clamp(20px,1.8vw,24px)", { lineHeight: "1.2" }],
        pull: ["clamp(24px,2.3vw,32px)", { lineHeight: "1.3" }],
        body: ["clamp(17px,1.3vw,20px)", { lineHeight: "1.6" }],
        label: ["clamp(12px,1vw,14px)", { lineHeight: "1.4" }],
        eyebrow: ["11px", { lineHeight: "1.4" }],
        hero: ["clamp(64px,10vw,160px)", { lineHeight: "0.98" }],
      },
      transitionTimingFunction: {
        brand: "cubic-bezier(0.16,1,0.3,1)",
        "brand-alt": "cubic-bezier(0.22,1,0.36,1)",
      },
    },
  },
  plugins: [],
};

export default config;
