"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Check, Loader2 } from "lucide-react";

interface MultiStepLoanFormProps {
  pageType: "va" | "buying" | "cash-out" | "refinance" | "investment";
  animationComponent?: React.ComponentType<{ onAnimationComplete?: () => void }>;
  defaultLoanGoal?: string;
  showAnimation?: boolean;
  onComplete?: (data: FormData) => void;
}

interface FormData {
  loanGoal: string;
  propertyType: string;
  propertyValue: string;
  loanType: string;
  timeline: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

const LOAN_GOALS = [
  { value: "purchase", label: "Buy a Home", icon: "🏡" },
  { value: "refinance", label: "Refinance", icon: "🔄" },
  { value: "cash-out", label: "Cash-Out Refi", icon: "💰" },
  { value: "investment", label: "Investment Property", icon: "🏢" }
];

const PROPERTY_TYPES = [
  { value: "single-family", label: "Single Family", icon: "🏠" },
  { value: "condo", label: "Condo", icon: "🏙️" },
  { value: "townhome", label: "Townhome", icon: "🏘️" },
  { value: "multi-unit", label: "Multi-Unit (2-4)", icon: "🏢" },
  { value: "other", label: "Other", icon: "📋" }
];

const PROPERTY_VALUES = [
  { value: "under-300k", label: "Under $300K" },
  { value: "300k-500k", label: "$300K - $500K" },
  { value: "500k-750k", label: "$500K - $750K" },
  { value: "750k-1m", label: "$750K - $1M" },
  { value: "over-1m", label: "Over $1M" }
];

const LOAN_TYPES = [
  { value: "va", label: "VA Loan", icon: "🇺🇸", badge: "0% Down" },
  { value: "fha", label: "FHA Loan", icon: "🏦", badge: "3.5% Down" },
  { value: "conventional", label: "Conventional", icon: "🏛️", badge: "Popular" },
  { value: "jumbo", label: "Jumbo", icon: "💎", badge: "$750K+" },
  { value: "non-qm", label: "Non-QM", icon: "✨", badge: "Flexible" },
  { value: "not-sure", label: "Not Sure", icon: "🤔", badge: "Help Me" }
];

const TIMELINES = [
  { value: "asap", label: "ASAP", subtitle: "Ready to move fast", icon: "⚡" },
  { value: "1-3months", label: "1-3 Months", subtitle: "Planning ahead", icon: "📅" },
  { value: "3-6months", label: "3-6 Months", subtitle: "Taking time", icon: "🗓️" },
  { value: "6plus", label: "6+ Months", subtitle: "Long-term planning", icon: "📆" },
  { value: "exploring", label: "Just Exploring", subtitle: "Gathering info", icon: "🔍" }
];

export default function MultiStepLoanForm({
  pageType,
  animationComponent: AnimationComponent,
  defaultLoanGoal,
  showAnimation = true,
  onComplete
}: MultiStepLoanFormProps) {
  const [step, setStep] = useState(1);
  const [showAnimationScreen, setShowAnimationScreen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<FormData>>({
    loanGoal: defaultLoanGoal || ""
  });

  const totalSteps = 6; // 5 qualification steps + 1 contact info step

  const handleSelection = async (field: keyof FormData, value: string) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);

    // Show animation before moving to next step (between steps 2-3 for most pages)
    if (showAnimation && AnimationComponent && step === 2 && field === "propertyType") {
      setShowAnimationScreen(true);
      // Animation will auto-advance after completion
    } else {
      // Auto-advance to next step
      setTimeout(() => {
        if (step < totalSteps - 1) {
          setStep(step + 1);
        }
      }, 300);
    }
  };

  const handleAnimationComplete = () => {
    setShowAnimationScreen(false);
    setTimeout(() => {
      setStep(step + 1);
    }, 200);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const leadType = formData.loanGoal === "refinance"
        ? "Refinance"
        : formData.loanGoal === "cash-out"
        ? "Cash-Out Refinance"
        : "Purchase";
      const details: string[] = [];
      if (formData.loanGoal) details.push(`Loan goal: ${formData.loanGoal}`);
      if (formData.propertyType) details.push(`Property type: ${formData.propertyType}`);
      if (formData.propertyValue) details.push(`Property value: ${formData.propertyValue}`);

      const { propertyType, propertyValue, ...safeData } = formData;
      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...safeData,
          source: `landing-${pageType}`,
          leadType,
          message: details.length ? details.join(" | ") : undefined
        })
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.success !== false) {
        onComplete?.(formData as FormData);

        // Show success message
        setStep(totalSteps + 1);
      } else {
        setSubmitError("Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setSubmitError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate progress percentage
  const progress = (step / totalSteps) * 100;

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* Progress Bar */}
      {step <= totalSteps && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-zinc-400">
              Step {step} of {totalSteps}
            </span>
            <span className="text-sm text-primary font-semibold">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-primary/70"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>
      )}

      {/* Animation Screen */}
      <AnimatePresence mode="wait">
        {showAnimationScreen && AnimationComponent && (
          <motion.div
            key="animation"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.3 }}
            className="w-full h-96 rounded-lg overflow-hidden"
          >
            <AnimationComponent onAnimationComplete={handleAnimationComplete} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Steps */}
      {!showAnimationScreen && (
        <AnimatePresence mode="wait">
          {/* Step 1: Loan Goal */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">
                What's your loan goal?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {LOAN_GOALS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelection("loanGoal", option.value)}
                    className={`p-6 rounded-lg border-2 transition-all duration-300 text-left ${
                      formData.loanGoal === option.value
                        ? "border-primary bg-primary/10"
                        : "border-zinc-700 hover:border-primary/50 bg-zinc-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{option.icon}</span>
                      <span className="text-lg font-semibold text-white">
                        {option.label}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 2: Property Type */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-zinc-400 hover:text-primary transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <h2 className="text-2xl font-bold text-white mb-6">
                What type of property?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROPERTY_TYPES.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelection("propertyType", option.value)}
                    className={`p-6 rounded-lg border-2 transition-all duration-300 text-left ${
                      formData.propertyType === option.value
                        ? "border-primary bg-primary/10"
                        : "border-zinc-700 hover:border-primary/50 bg-zinc-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{option.icon}</span>
                      <span className="text-lg font-semibold text-white">
                        {option.label}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 3: Property Value */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-zinc-400 hover:text-primary transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <h2 className="text-2xl font-bold text-white mb-6">
                What's the property value?
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {PROPERTY_VALUES.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelection("propertyValue", option.value)}
                    className={`p-5 rounded-lg border-2 transition-all duration-300 text-left ${
                      formData.propertyValue === option.value
                        ? "border-primary bg-primary/10"
                        : "border-zinc-700 hover:border-primary/50 bg-zinc-900"
                    }`}
                  >
                    <span className="text-lg font-semibold text-white">
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 4: Loan Type */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-zinc-400 hover:text-primary transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <h2 className="text-2xl font-bold text-white mb-6">
                Which loan type interests you?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {LOAN_TYPES.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelection("loanType", option.value)}
                    className={`p-5 rounded-lg border-2 transition-all duration-300 text-left relative ${
                      formData.loanType === option.value
                        ? "border-primary bg-primary/10"
                        : "border-zinc-700 hover:border-primary/50 bg-zinc-900"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-2xl">{option.icon}</span>
                      <span className="text-lg font-semibold text-white">
                        {option.label}
                      </span>
                    </div>
                    <span className="text-xs text-primary font-semibold">
                      {option.badge}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 5: Timeline */}
          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-zinc-400 hover:text-primary transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <h2 className="text-2xl font-bold text-white mb-6">
                What's your timeline?
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {TIMELINES.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelection("timeline", option.value)}
                    className={`p-5 rounded-lg border-2 transition-all duration-300 text-left ${
                      formData.timeline === option.value
                        ? "border-primary bg-primary/10"
                        : "border-zinc-700 hover:border-primary/50 bg-zinc-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{option.icon}</span>
                      <div>
                        <div className="text-lg font-semibold text-white">
                          {option.label}
                        </div>
                        <div className="text-sm text-zinc-400">
                          {option.subtitle}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 6: Contact Information */}
          {step === 6 && (
            <motion.div
              key="step6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-zinc-400 hover:text-primary transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <h2 className="text-2xl font-bold text-white mb-2">
                Last step! How can we reach you?
              </h2>
              <p className="text-zinc-400 mb-6">
                We'll send you a personalized quote based on your selections.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="First Name"
                    value={formData.firstName || ""}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                    className="px-4 py-3 bg-zinc-900 border-2 border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:border-primary focus:outline-none transition-colors"
                  />
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={formData.lastName || ""}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                    className="px-4 py-3 bg-zinc-900 border-2 border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={formData.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="w-full px-4 py-3 bg-zinc-900 border-2 border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:border-primary focus:outline-none transition-colors"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  className="w-full px-4 py-3 bg-zinc-900 border-2 border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:border-primary focus:outline-none transition-colors"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Get My Options
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
                {submitError ? (
                  <p className="text-sm text-red-400 text-center">{submitError}</p>
                ) : null}

                <p className="text-xs text-zinc-500 text-center mt-4">
                  By submitting, you agree to receive calls and texts from Enzo Maldini.
                  Your information is secure and never shared.
                </p>
              </form>
            </motion.div>
          )}

          {/* Success Screen */}
          {step === totalSteps + 1 && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center py-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Check className="w-10 h-10 text-primary" />
              </motion.div>
              <h2 className="text-3xl font-bold text-white mb-4">
                Thank You!
              </h2>
              <p className="text-xl text-zinc-300 mb-2">
                Your information has been received.
              </p>
              <p className="text-zinc-400 mb-8">
                Enzo will reach out to you within 5 minutes during business hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="tel:+15551234567"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
                >
                  Call Now: (555) 123-4567
                </a>
                <a
                  href="/"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border border-primary text-primary font-semibold rounded hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  Back to Home
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
