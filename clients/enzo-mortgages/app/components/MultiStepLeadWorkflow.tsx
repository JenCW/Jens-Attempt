"use client";

import { useState } from "react";
import { ArrowRight, ArrowLeft, Home, TrendingDown, CreditCard, MapPin, CheckCircle, Loader2, Phone, Mail } from "lucide-react";
import Link from "next/link";

interface FormData {
  goal: "" | "buy" | "refinance" | "cashout" | "investor";
  creditScore: "" | "excellent" | "good" | "fair" | "rebuilding";
  zipCode: "";
  firstName: "";
  lastName: "";
  email: "";
  phone: "";
}

export default function MultiStepLeadWorkflow() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    goal: "",
    creditScore: "",
    zipCode: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          leadType: "Lead Magnet",
          source: "Multi-Step Lead Workflow",
          loanType: formData.goal === "buy" ? "Purchase" : formData.goal === "refinance" ? "Refinance" : formData.goal === "cashout" ? "Cash-Out" : formData.goal === "investor" ? "Investment" : undefined,
          creditScore: formData.creditScore === "excellent" ? 740 : formData.creditScore === "good" ? 680 : formData.creditScore === "fair" ? 620 : 600,
          message: `Goal: ${formData.goal}, Credit: ${formData.creditScore}, Zip: ${formData.zipCode}`,
        }),
      });

      if (response.ok) {
        setSubmitted(true);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  if (submitted) {
    return (
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-primary/30 rounded-2xl p-8 md:p-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/20 border border-primary/30 rounded-full mb-6">
          <CheckCircle className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-4">Thank You!</h3>
        <p className="text-zinc-300 mb-6">
          We've received your information. One of our loan experts will contact you within 15 minutes to discuss your options.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="tel:+19495220606" className="btn-luxury inline-flex items-center gap-2 px-6 py-3">
            <Phone className="w-5 h-5" />
            Call Now: (949) 522-0606
          </Link>
        </div>
      </div>
    );
  }

  return (
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-metallic-gold rounded-2xl p-6 md:p-10 shadow-2xl">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-zinc-400 text-sm">Step {step} of 4</span>
          <span className="text-zinc-400 text-sm">{Math.round((step / 4) * 100)}%</span>
        </div>
        <div className="w-full bg-zinc-800 rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Step 1: Goal */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                <Home className="w-6 h-6 text-primary" />
                What's your goal?
              </h3>
              <p className="text-zinc-400 mb-6">This helps us personalize your experience</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "buy", label: "Buy a Home", icon: Home },
                { value: "refinance", label: "Refinance", icon: TrendingDown },
                { value: "cashout", label: "Cash-Out", icon: CreditCard },
                { value: "investor", label: "Investment", icon: Home },
              ].map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      updateFormData("goal", option.value);
                      setTimeout(nextStep, 300);
                    }}
                    className={`p-6 border-2 rounded-xl text-left transition-all duration-300 card-interactive ${
                      formData.goal === option.value
                        ? "border-primary bg-primary/10 scale-105"
                        : "border-metallic-gold bg-zinc-800 hover:border-metallic-gold"
                    }`}
                  >
                    <Icon className={`w-8 h-8 mb-3 ${formData.goal === option.value ? "text-primary" : "text-zinc-400"}`} />
                    <p className={`font-semibold ${formData.goal === option.value ? "text-white" : "text-zinc-300"}`}>
                      {option.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Credit Score */}
        {step === 2 && (
          <div className="space-y-6">
            <button type="button" onClick={prevStep} className="text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div>
              <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                <CreditCard className="w-6 h-6 text-primary" />
                Estimated Credit Score?
              </h3>
              <p className="text-zinc-400 mb-6">Don't worry if you're not sure—we can help you find out</p>
            </div>
            <div className="space-y-3">
              {[
                { value: "excellent", label: "Excellent (740+)", description: "Best rates available" },
                { value: "good", label: "Good (680-739)", description: "Great rates" },
                { value: "fair", label: "Fair (620-679)", description: "Still qualify for most loans" },
                { value: "rebuilding", label: "Rebuilding (<620)", description: "We have programs for you" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    updateFormData("creditScore", option.value);
                    setTimeout(nextStep, 300);
                  }}
                  className={`w-full p-4 border-2 rounded-lg text-left transition-all duration-300 card-interactive ${
                    formData.creditScore === option.value
                      ? "border-primary bg-primary/10"
                      : "border-zinc-700 bg-zinc-800 hover:border-primary/50"
                  }`}
                >
                  <p className={`font-semibold mb-1 ${formData.creditScore === option.value ? "text-white" : "text-zinc-300"}`}>
                    {option.label}
                  </p>
                  <p className="text-zinc-500 text-sm">{option.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Zip Code */}
        {step === 3 && (
          <div className="space-y-6">
            <button type="button" onClick={prevStep} className="text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div>
              <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                <MapPin className="w-6 h-6 text-primary" />
                Property Zip Code?
              </h3>
              <p className="text-zinc-400 mb-6">Where are you looking to buy or refinance?</p>
            </div>
            <div>
              <input
                type="text"
                value={formData.zipCode}
                onChange={(e) => updateFormData("zipCode", e.target.value)}
                placeholder="92602 (Irvine)"
                  className="w-full bg-zinc-800 border border-metallic-gold text-white px-6 py-4 rounded-lg focus:border-metallic-gold focus:outline-none text-lg"
                required
              />
              <p className="text-zinc-500 text-sm mt-2">We serve all of Orange County, CA</p>
            </div>
            <button
              type="button"
              onClick={nextStep}
              disabled={!formData.zipCode}
              className="btn-luxury w-full py-4 disabled:bg-zinc-700 disabled:cursor-not-allowed disabled:animate-none disabled:opacity-50"
            >
              Continue <ArrowRight className="w-5 h-5 inline ml-2" />
            </button>
          </div>
        )}

        {/* Step 4: Contact Info */}
        {step === 4 && (
          <div className="space-y-6">
            <button type="button" onClick={prevStep} className="text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Almost Done!</h3>
              <p className="text-zinc-400 mb-6">Just a few details to get you your personalized rate quote</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-300 text-sm mb-2">First Name</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => updateFormData("firstName", e.target.value)}
                  className="w-full bg-zinc-800 border border-metallic-gold text-white px-4 py-3 rounded-lg focus:border-metallic-gold focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-zinc-300 text-sm mb-2">Last Name</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => updateFormData("lastName", e.target.value)}
                  className="w-full bg-zinc-800 border border-metallic-gold text-white px-4 py-3 rounded-lg focus:border-metallic-gold focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-zinc-300 text-sm mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateFormData("email", e.target.value)}
                  className="w-full bg-zinc-800 border border-metallic-gold text-white px-4 py-3 rounded-lg focus:border-metallic-gold focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-zinc-300 text-sm mb-2">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => updateFormData("phone", e.target.value)}
                  className="w-full bg-zinc-800 border border-metallic-gold text-white px-4 py-3 rounded-lg focus:border-metallic-gold focus:outline-none"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting || !formData.firstName || !formData.lastName || !formData.email || !formData.phone}
              className="btn-luxury w-full py-4 disabled:bg-zinc-700 disabled:cursor-not-allowed disabled:animate-none disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  Get My Personalized Rate Quote <ArrowRight className="w-5 h-5 inline ml-2" />
                </>
              )}
            </button>
            <p className="text-zinc-500 text-xs text-center">
              By submitting, you agree to receive communications from Enzo Maldini.
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
