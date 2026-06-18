import { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency } from "@/lib/utils";

interface Props {
  clientName: string;
  depositAmount: number;
  onSigned: (clientSecret: string | null, depositAmount: number) => void;
}

export default function SignatureBlock({ clientName, depositAmount, onSigned }: Props) {
  const [tab, setTab] = useState<"draw" | "type">("draw");
  const [typedName, setTypedName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [hasDrawn, setHasDrawn] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.strokeStyle = "rgba(255,255,255,0.98)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  function getPos(e: PointerEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    const canvas = canvasRef.current!;
    canvas.setPointerCapture(e.pointerId);
    isDrawing.current = true;
    lastPoint.current = getPos(e.nativeEvent, canvas);
    setHasDrawn(true);
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawing.current) return;
    e.preventDefault();
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const pt = getPos(e.nativeEvent, canvas);

    if (lastPoint.current) {
      // Slight pressure simulation via pointer velocity
      const dx = pt.x - lastPoint.current.x;
      const dy = pt.y - lastPoint.current.y;
      const velocity = Math.sqrt(dx * dx + dy * dy);
      ctx.lineWidth = Math.max(1, Math.min(3, 3 - velocity * 0.05));

      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    lastPoint.current = pt;
  }

  function onPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    isDrawing.current = false;
    lastPoint.current = null;
  }

  function clearCanvas() {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  }

  async function handleSign() {
    setError("");
    setIsSubmitting(true);

    try {
      let sigType: "drawn" | "typed";
      let sigData: string;

      if (tab === "draw") {
        if (!hasDrawn) { setError("Please sign before continuing."); setIsSubmitting(false); return; }
        sigData = canvasRef.current!.toDataURL("image/png");
        sigType = "drawn";
      } else {
        if (!typedName.trim()) { setError("Please type your name."); setIsSubmitting(false); return; }
        sigData = typedName.trim();
        sigType = "typed";
      }

      const slug = window.location.pathname.split("/p/")[1];
      const res = await fetch(`${import.meta.env.VITE_API_URL || ""}/p/${slug}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: sigType, data: sigData }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Sign failed" }));
        throw new Error(err.error || "Failed to sign");
      }

      const { clientSecret, depositAmount: deposit } = await res.json();
      onSigned(clientSecret, deposit);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="px-8 md:px-16 py-section border-t border-border">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-5%" }}
        transition={{ duration: 0.7 }}
        className="max-w-proposal"
      >
        <p className="text-caps text-muted mb-2">Sign & Accept</p>
        <p className="font-serif text-3xl text-ink mb-2">Ready to move forward?</p>
        <p className="text-sm text-muted mb-8">
          Sign below to accept this {depositAmount > 0 ? "and pay the deposit of " : ""}
          {depositAmount > 0 && <span className="text-ink font-medium">{formatCurrency(depositAmount)}</span>}
          {depositAmount > 0 ? " to get started." : "and we'll be in touch to schedule a kickoff."}
        </p>

        {/* Tab toggle */}
        <div className="flex gap-1 border border-border rounded p-1 w-fit mb-6">
          {(["draw", "type"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 text-sm capitalize transition-colors rounded-sm ${
                tab === t
                  ? "bg-ink text-paper"
                  : "text-muted hover:text-ink"
              }`}
            >
              {t === "draw" ? "Draw" : "Type name"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === "draw" ? (
            <motion.div
              key="draw"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              <div className="relative border border-border rounded bg-paper overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={180}
                  className="signature-canvas w-full"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                />
                {!hasDrawn && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-muted/40 font-serif text-2xl italic">Sign here</p>
                  </div>
                )}
              </div>
              {hasDrawn && (
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="text-xs text-muted hover:text-ink transition-colors mt-2"
                >
                  Clear
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="type"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="border border-border rounded p-4">
                <input
                  type="text"
                  placeholder={clientName}
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  className="w-full font-serif text-3xl italic text-ink bg-transparent outline-none placeholder-muted/30"
                  style={{ fontFamily: '"Poppins", system-ui, sans-serif' }}
                />
              </div>
              <p className="text-xs text-muted mt-2">Type your full legal name</p>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <p className="text-red-500 text-sm mt-4">{error}</p>
        )}

        <motion.button
          onClick={handleSign}
          disabled={isSubmitting}
          className="mt-6 w-full bg-ink text-paper py-4 text-sm font-medium hover:bg-ink/90 transition-colors disabled:opacity-50"
          whileTap={{ scale: 0.99 }}
        >
          {isSubmitting
            ? "Processing..."
            : depositAmount > 0
            ? `Accept & Pay ${formatCurrency(depositAmount)}`
            : "Accept Proposal"}
        </motion.button>

        <p className="text-xs text-muted mt-3 text-center">
          By signing, you agree to the terms and conditions above.
        </p>
      </motion.div>
    </section>
  );
}
