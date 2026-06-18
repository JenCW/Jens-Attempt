"use client";

import { useState } from "react";
import { Download, CheckCircle, ArrowRight, FileText, Loader2 } from "lucide-react";

interface LeadMagnetProps {
  title: string;
  description: string;
  magnetType: "guide" | "checklist" | "calculator" | "consultation";
  source: string;
}

export default function LeadMagnet({ title, description, magnetType, source }: LeadMagnetProps) {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [referralSource, setReferralSource] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          leadType: "Lead Magnet", // Must match Airtable dropdown
          // loanType intentionally omitted to avoid invalid Airtable options (e.g., "guide")
          source: source,
          timeline: "exploring", // Lead magnets are typically exploratory
          message: referralSource ? `How did you hear about us: ${referralSource}` : undefined,
        }),
      });

      if (response.ok) {
        setIsSuccess(true);
        // Trigger download for guide type
        if (magnetType === "guide") {
          const link = document.createElement("a");
          link.href = "/downloads/2026-rate-forecast-buyers-guide.md";
          link.download = "2026-rate-forecast-buyers-guide.md";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const magnetIcons = {
    guide: FileText,
    checklist: CheckCircle,
    calculator: Download,
    consultation: ArrowRight,
  };

  const Icon = magnetIcons[magnetType];

  if (isSuccess) {
    return (
      <div className="bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 p-6 md:p-8 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 bg-primary/20 border border-primary/30 mb-4 md:mb-6">
          <CheckCircle className="w-6 h-6 md:w-8 md:h-8 text-primary" />
        </div>
        <h3 className="text-xl md:text-2xl font-bold text-white mb-3 md:mb-4">Check Your Email!</h3>
        <p className="text-zinc-300 mb-4 md:mb-6 text-sm md:text-base">
          We've sent your free {magnetType === "guide" ? "guide" : magnetType === "checklist" ? "checklist" : "resource"} to {email}.
        </p>
        <p className="text-zinc-400 text-xs md:text-sm">
          One of our loan officers will also reach out within 24 hours to answer any questions.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-800 border border-metallic-gold overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/20 to-primary/10 border-b border-primary/20 p-4 md:p-6">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-10 h-10 md:w-14 md:h-14 bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
            <Icon className="w-5 h-5 md:w-7 md:h-7 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-primary text-xs font-semibold uppercase tracking-wider">Free Download</span>
            <h3 className="text-lg md:text-xl font-bold text-white leading-tight">{title}</h3>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-3 md:space-y-4">
        <p className="text-zinc-400 text-xs md:text-sm">{description}</p>

        <div>
          <input
            type="text"
            placeholder="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            className="w-full bg-zinc-900 border border-metallic-gold text-white px-4 py-3 placeholder-zinc-500 focus:border-metallic-gold focus:outline-none transition-colors"
            data-testid="input-lead-first-name"
          />
        </div>

        <div>
          <input
            type="text"
            placeholder="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            className="w-full bg-zinc-900 border border-metallic-gold text-white px-4 py-3 placeholder-zinc-500 focus:border-metallic-gold focus:outline-none transition-colors"
            data-testid="input-lead-last-name"
          />
        </div>

        <div>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-zinc-900 border border-metallic-gold text-white px-4 py-3 placeholder-zinc-500 focus:border-metallic-gold focus:outline-none transition-colors"
            data-testid="input-lead-email"
          />
        </div>

        <div>
          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="w-full bg-zinc-900 border border-metallic-gold text-white px-4 py-3 placeholder-zinc-500 focus:border-metallic-gold focus:outline-none transition-colors"
            data-testid="input-lead-phone"
          />
        </div>

        <div>
          <select
            value={referralSource}
            onChange={(e) => setReferralSource(e.target.value)}
            className="w-full bg-zinc-900 border border-metallic-gold text-white px-4 py-3 placeholder-zinc-500 focus:border-metallic-gold focus:outline-none transition-colors"
            data-testid="input-referral-source"
          >
            <option value="">How did you hear about us? (Optional)</option>
            <option value="Google Search">Google Search</option>
            <option value="Social Media">Social Media</option>
            <option value="Friend/Family Referral">Friend/Family Referral</option>
            <option value="Real Estate Agent">Real Estate Agent</option>
            <option value="Online Advertisement">Online Advertisement</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 md:px-8 py-3 md:py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
          data-testid="button-lead-submit"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Download className="w-4 h-4 md:w-5 md:h-5" />
              Get Free {magnetType === "guide" ? "Guide" : magnetType === "checklist" ? "Checklist" : "Download"}
            </>
          )}
        </button>

        <p className="text-zinc-500 text-xs text-center">
          By submitting, you agree to receive communications from Enzo Maldini.
        </p>
      </form>
    </div>
  );
}
