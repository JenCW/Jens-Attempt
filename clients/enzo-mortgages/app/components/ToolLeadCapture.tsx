"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle, Loader2 } from "lucide-react";

interface ToolLeadCaptureProps {
  source: string;
  title?: string;
  description?: string;
  leadType?: "Purchase" | "Refinance" | "Home Purchase" | "Cash-Out Refinance";
  message?: string;
}

const splitName = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
};

const normalizePhone = (value: string) => {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) {
    return digits.slice(1);
  }
  return digits;
};

export default function ToolLeadCapture({
  source,
  title = "Get Your Personalized Results",
  description = "Leave your info and we'll follow up with tailored options.",
  leadType = "Purchase",
  message,
}: ToolLeadCaptureProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const { firstName, lastName } = splitName(name);
    const normalizedPhone = normalizePhone(phone);

    try {
      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone: normalizedPhone,
          leadType,
          timeline: "exploring",
          source,
          message,
        }),
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.success !== false) {
        setSubmitted(true);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 px-6 bg-zinc-900 border-t border-metallic-gold">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 uppercase tracking-wide">
            {title}
          </h2>
          <p className="text-zinc-400">{description}</p>
        </div>

        {submitted ? (
          <div className="bg-zinc-900 border border-metallic-gold p-8 text-center">
            <CheckCircle className="w-12 h-12 text-primary mx-auto mb-4" />
            <p className="text-white font-semibold">Thanks! We’ll reach out shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-zinc-900 border border-metallic-gold p-8 space-y-4">
            {error ? (
              <div className="p-3 bg-red-950/50 border border-red-700 text-red-200 text-sm rounded">
                {error}
              </div>
            ) : null}
            <div className="grid md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-4 bg-zinc-800 border border-metallic-gold text-white placeholder-zinc-500 focus:border-metallic-gold focus:outline-none"
              />
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-4 bg-zinc-800 border border-metallic-gold text-white placeholder-zinc-500 focus:border-metallic-gold focus:outline-none"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full px-4 py-4 bg-zinc-800 border border-metallic-gold text-white placeholder-zinc-500 focus:border-metallic-gold focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors w-full justify-center disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  Get My Results <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
            <p className="text-zinc-500 text-xs text-center">
              We’ll only contact you about your results. No spam.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
