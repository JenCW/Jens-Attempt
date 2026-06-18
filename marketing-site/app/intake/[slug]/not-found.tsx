export default function IntakeNotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#141414",
        color: "rgba(255,255,255,0.82)",
        fontFamily: 'var(--font-poppins, "Poppins"), -apple-system, sans-serif',
        padding: "120px 24px",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 480, margin: "0 auto" }}>
        <p
          style={{
            fontFamily: 'ui-monospace, "JetBrains Mono", monospace',
            fontSize: 11,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.42)",
            margin: "0 0 16px 0",
          }}
        >
          404
        </p>
        <h1
          style={{
            fontWeight: 400,
            fontSize: "clamp(28px, 4vw, 40px)",
            letterSpacing: "-0.02em",
            margin: "0 0 16px 0",
          }}
        >
          That link isn&apos;t live.
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.55, margin: 0 }}>
          Double-check the URL, or write to{" "}
          <a href="mailto:jen@brandedflow.com" style={{ color: "#2BE9D9", textDecoration: "underline" }}>
            jen@brandedflow.com
          </a>{" "}
          for a fresh one.
        </p>
      </div>
    </main>
  );
}
