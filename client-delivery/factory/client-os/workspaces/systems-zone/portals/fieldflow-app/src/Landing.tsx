import { openLogin } from "./lib/auth";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-ink flex items-center justify-center mb-8 shadow-lift">
        <svg viewBox="0 0 32 32" className="w-9 h-9">
          <path d="M16 7 L23 22 L9 22 Z" fill="#21B9B2" />
          <circle cx="16" cy="18" r="2" fill="#141414" />
        </svg>
      </div>
      <p className="text-[11px] tracking-[0.25em] uppercase text-ink/50 mb-4">branded+flow</p>
      <h1 className="text-5xl mb-4">FieldFlow</h1>
      <p className="text-ink/70 max-w-xs mb-12 leading-relaxed">
        The quiet way to run your job site.
      </p>
      <button
        onClick={openLogin}
        className="px-8 py-4 bg-ink text-cream rounded-full text-sm tracking-wide hover:bg-ink/90 transition shadow-lift"
      >
        Sign in
      </button>
      <p className="text-xs text-ink/40 mt-8 max-w-xs">
        Add to Home Screen from Safari (iOS) or Chrome (Android) to install.
      </p>
    </div>
  );
}
