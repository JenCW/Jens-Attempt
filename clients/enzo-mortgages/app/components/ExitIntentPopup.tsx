"use client";

import { useState, useEffect, useRef } from "react";
import { X, Clock, ArrowRight, Loader2, CheckCircle } from "lucide-react";

interface ExitIntentPopupProps {
  onClose: () => void;
  onComplete: (data: any) => void;
}

export default function ExitIntentPopup({ onClose, onComplete }: ExitIntentPopupProps) {
  const [step, setStep] = useState<"intro" | "qualifier" | "complete">("intro");
  const [timeLeft, setTimeLeft] = useState(60);
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    goal: "" as "buy" | "refinance" | "cashout" | "investor" | "",
    creditScore: "" as "excellent" | "good" | "fair" | "rebuilding" | "",
    timeline: "" as "immediately" | "1-3months" | "3-6months" | "6months+" | "",
    propertyValue: "",
    loanAmount: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Countdown timer
  useEffect(() => {
    if (step === "qualifier" && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Auto-submit when time runs out
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [step, timeLeft]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const calculateUrgency = () => {
    let urgency = "Low";
    
    if (formData.timeline === "immediately") urgency = "Hot";
    else if (formData.timeline === "1-3months") urgency = "Hot";
    else if (formData.timeline === "3-6months") urgency = "Medium";
    else urgency = "Low";

    // Boost urgency for high-value loans
    const loanAmount = parseFloat(formData.loanAmount.replace(/[$,]/g, '')) || 0;
    if (loanAmount > 500000) {
      if (urgency === "Low") urgency = "Medium";
      else if (urgency === "Medium") urgency = "Hot";
    }

    return urgency;
  };

  const segmentLead = () => {
    const segments = [];
    
    if (formData.goal === "investor") segments.push("Investor");
    if (formData.goal === "cashout") segments.push("Cash-Out");
    if (formData.creditScore === "excellent" || formData.creditScore === "good") segments.push("Prime Borrower");
    if (formData.creditScore === "fair" || formData.creditScore === "rebuilding") segments.push("Credit Repair");
    if (formData.timeline === "immediately" || formData.timeline === "1-3months") segments.push("Hot Lead");
    
    const loanAmount = parseFloat(formData.loanAmount.replace(/[$,]/g, '')) || 0;
    if (loanAmount > 766550) segments.push("Jumbo");
    if (loanAmount > 1000000) segments.push("High-Value");
    
    return segments.join(", ") || "General";
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.firstName || !formData.lastName) {
      setError("Please complete all required fields");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const urgency = calculateUrgency();
      const segments = segmentLead();

      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone || undefined,
          leadType: "Quick Lead",
          source: "Exit Intent Popup",
          urgency: urgency,
          loanType: formData.goal === "buy" ? "Purchase" : formData.goal === "refinance" ? "Refinance" : formData.goal === "cashout" ? "Cash-Out" : formData.goal === "investor" ? "Investment" : undefined,
          creditScore: formData.creditScore === "excellent" ? 740 : formData.creditScore === "good" ? 680 : formData.creditScore === "fair" ? 620 : 600,
          timeline: formData.timeline,
          loanAmount: formData.loanAmount ? parseFloat(formData.loanAmount.replace(/[$,]/g, '')) : undefined,
          propertyValue: formData.propertyValue ? parseFloat(formData.propertyValue.replace(/[$,]/g, '')) : undefined,
          message: `Segments: ${segments}. Completed 60-second qualifier.`,
        }),
      });

      if (response.ok) {
        setStep("complete");
        onComplete({
          urgency,
          segments,
          formData,
        });
      } else {
        const errorData = await response.json().catch(() => null);
        setError(errorData?.error || "Something went wrong. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "complete") {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="bg-zinc-900 border border-primary/30 rounded-2xl p-6 md:p-8 max-w-md w-full text-center my-auto max-h-[90vh] overflow-y-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/20 border border-primary/30 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">Thank You!</h3>
          <p className="text-zinc-300 mb-6">
            We've received your information. One of our loan experts will contact you within 15 minutes to discuss your options.
          </p>
          <button
            onClick={onClose}
            className="btn-luxury inline-flex items-center gap-2 px-8 py-3"
          >
            Close <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  if (step === "intro") {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="bg-zinc-900 border border-primary/30 rounded-xl p-4 sm:p-6 md:p-8 max-w-lg w-full relative my-4 max-h-[85vh] overflow-y-auto">
          <button
            onClick={onClose}
            className="absolute top-2 right-2 sm:top-4 sm:right-4 p-2 text-zinc-400 hover:text-white transition-colors z-20 rounded-full hover:bg-zinc-800 bg-zinc-900/80"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-white mb-2">Wait! Before You Go...</h3>
            <p className="text-primary font-semibold mb-3 text-lg">Download: 2026 Rate Forecast + Buyer's Guide</p>
            <p className="text-zinc-300">
              Get our exclusive 2026 mortgage rate predictions plus a comprehensive buyer's guide. Plus, get a personalized rate quote in just 60 seconds.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
              <p className="text-white font-semibold mb-2">What You'll Get:</p>
              <ul className="text-zinc-300 text-sm space-y-1">
                <li>✓ 2026 Rate Forecast PDF</li>
                <li>✓ Complete Buyer's Guide</li>
                <li>✓ Personalized rate quote</li>
                <li>✓ Loan program recommendations</li>
                <li>✓ Expert guidance from Enzo</li>
                <li>✓ No obligation, completely free</li>
              </ul>
            </div>

            <button
              onClick={() => setStep("qualifier")}
              className="btn-luxury w-full py-4 text-lg"
            >
              Get My Rate Quote <ArrowRight className="w-5 h-5 inline ml-2" />
            </button>

            <button
              onClick={onClose}
              className="w-full py-3 text-zinc-400 hover:text-white transition-colors text-sm"
            >
              No thanks, I'll browse
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-primary/30 rounded-xl p-4 sm:p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto relative my-4">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 sm:top-4 sm:right-4 p-2 text-zinc-400 hover:text-white transition-colors z-20 rounded-full hover:bg-zinc-800 bg-zinc-900/80"
          aria-label="Close"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Timer */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-primary" />
          <span className="text-primary font-bold text-lg">{timeLeft}s</span>
          <span className="text-zinc-400 text-sm">remaining</span>
        </div>

        <h3 className="text-2xl font-bold text-white mb-2 text-center">Quick Rate Qualifier</h3>
        <p className="text-zinc-400 text-sm text-center mb-6">Answer a few quick questions to get your personalized rate quote</p>

        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
          {/* Contact Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-300 text-sm mb-2">First Name *</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => handleInputChange("firstName", e.target.value)}
                required
                className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
                placeholder="John"
              />
            </div>
            <div>
              <label className="block text-zinc-300 text-sm mb-2">Last Name *</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => handleInputChange("lastName", e.target.value)}
                required
                className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
                placeholder="Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-300 text-sm mb-2">Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              required
              className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-zinc-300 text-sm mb-2">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleInputChange("phone", e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
              placeholder="(555) 123-4567"
            />
          </div>

          {/* Qualifier Questions */}
          <div>
            <label className="block text-zinc-300 text-sm mb-2">What's your goal? *</label>
            <select
              value={formData.goal}
              onChange={(e) => handleInputChange("goal", e.target.value)}
              required
              className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
            >
              <option value="">Select...</option>
              <option value="buy">Buy a Home</option>
              <option value="refinance">Refinance</option>
              <option value="cashout">Cash-Out Refinance</option>
              <option value="investor">Investment Property</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-300 text-sm mb-2">Credit Score Range *</label>
            <select
              value={formData.creditScore}
              onChange={(e) => handleInputChange("creditScore", e.target.value)}
              required
              className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
            >
              <option value="">Select...</option>
              <option value="excellent">Excellent (740+)</option>
              <option value="good">Good (680-739)</option>
              <option value="fair">Fair (620-679)</option>
              <option value="rebuilding">Rebuilding (&lt;620)</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-300 text-sm mb-2">Timeline *</label>
            <select
              value={formData.timeline}
              onChange={(e) => handleInputChange("timeline", e.target.value)}
              required
              className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
            >
              <option value="">Select...</option>
              <option value="immediately">Immediately</option>
              <option value="1-3months">1-3 Months</option>
              <option value="3-6months">3-6 Months</option>
              <option value="6months+">6+ Months</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-300 text-sm mb-2">Loan Amount</label>
              <input
                type="text"
                value={formData.loanAmount}
                onChange={(e) => handleInputChange("loanAmount", e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
                placeholder="$500,000"
              />
            </div>
            <div>
              <label className="block text-zinc-300 text-sm mb-2">Property Value</label>
              <input
                type="text"
                value={formData.propertyValue}
                onChange={(e) => handleInputChange("propertyValue", e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
                placeholder="$600,000"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-400 p-3 rounded text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || timeLeft === 0}
            className="btn-luxury w-full py-4 disabled:bg-zinc-700 disabled:cursor-not-allowed disabled:animate-none disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                Submitting...
              </>
            ) : (
              <>
                Get My Rate Quote <ArrowRight className="w-5 h-5 inline ml-2" />
              </>
            )}
          </button>

          <p className="text-zinc-500 text-xs text-center">
            By submitting, you agree to receive communications from Enzo Maldini.
          </p>
        </form>
      </div>
    </div>
  );
}
