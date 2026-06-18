import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thanks — branded+flow",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#141414",
        color: "rgba(255,255,255,0.92)",
        fontFamily: 'var(--font-poppins, "Poppins"), -apple-system, sans-serif',
        padding: "120px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ maxWidth: 580, textAlign: "left" }}>
        <p
          style={{
            fontFamily: 'ui-monospace, "JetBrains Mono", monospace',
            fontSize: 11,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#2BE9D9",
            margin: "0 0 24px 0",
          }}
        >
          Received
        </p>
        <h1
          style={{
            fontWeight: 400,
            fontSize: "clamp(40px, 6vw, 64px)",
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            margin: "0 0 32px 0",
          }}
        >
          That&apos;s it.
        </h1>
        <p
          style={{
            fontWeight: 300,
            fontSize: 18,
            lineHeight: 1.55,
            margin: "0 0 24px 0",
            color: "rgba(255,255,255,0.82)",
          }}
        >
          Thanks for the time. I&apos;ll come back to our next conversation with how I&apos;d
          brand, build, and automate for you specifically. That&apos;s the real start.
        </p>
        <p
          style={{
            fontWeight: 300,
            fontSize: 16,
            color: "rgba(255,255,255,0.66)",
            margin: 0,
          }}
        >
          — Jen
        </p>
      </div>
    </main>
  );
}
