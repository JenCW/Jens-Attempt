export default function Website() {
  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-eyebrow text-brand-teal font-semibold">
          Phase 5 — placeholder
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-1">Website</h1>
        <p className="text-sm text-slate-600 mt-1">
          Landing page updates · SEO strategy · current website issues · content issues · technical SEO ·
          SERP status · keyword strategy · website update log. Wires to{" "}
          <code className="font-mono text-xs">/intelligence/market-landscape</code> for sitemap/robots
          health.
        </p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-500">
        Page scaffolded. Cards land in phase 5 (see{" "}
        <a className="text-brand-teal hover:underline" href="#daily">
          design doc
        </a>
        ).
      </div>
    </div>
  );
}
