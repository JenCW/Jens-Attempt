"use client";

import { useState } from "react";
import { ArrowRight, Loader2, CheckCircle, TrendingDown } from "lucide-react";
import Link from "next/link";

export default function InstantRateQuoteForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    loanType: "",
    loanAmount: "",
    creditScore: "",
    propertyType: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const [result, setResult] = useState<{
    rate: number;
    apr: number;
    monthlyPayment: number;
    loanType: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const calculateRate = () => {
    const baseRates: Record<string, number> = {
      conventional: 6.5,
      fha: 6.25,
      va: 6.0,
      jumbo: 7.0,
    };

    let rate = baseRates[formData.loanType] || 6.5;

    // Adjust based on credit score
    const creditScore = parseInt(formData.creditScore);
    if (creditScore >= 740) rate -= 0.25;
    else if (creditScore >= 680) rate += 0;
    else if (creditScore >= 620) rate += 0.5;
    else rate += 1.0;

    // Adjust based on loan amount
    const loanAmount = parseFloat(formData.loanAmount.replace(/[$,]/g, '')) || 0;
    if (loanAmount > 766550) rate += 0.25; // Jumbo premium

    const apr = rate + 0.35;
    const monthlyRate = rate / 100 / 12;
    const numPayments = 360;
    const monthlyPayment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                          (Math.pow(1 + monthlyRate, numPayments) - 1);

    return { rate, apr, monthlyPayment, loanType: formData.loanType };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const calculatedResult = calculateRate();
    setResult(calculatedResult);

    // Submit to Airtable
    try {
      await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          leadType: "Rate Quote",
          source: "Instant Rate Quote Form",
          loanType: formData.loanType,
          loanAmount: parseFloat(formData.loanAmount.replace(/[$,]/g, '')) || 0,
          creditScore: formData.creditScore,
          message: `Instant rate quote: ${calculatedResult.rate.toFixed(2)}% rate, ${calculatedResult.apr.toFixed(2)}% APR`,
        }),
      });
    } catch (error) {
      console.error("Error submitting rate quote:", error);
    }

    setSubmitting(false);
    setStep(5);
  };

  if (result) {
    return (
      <div className="bg-zinc-900 border border-primary/30 rounded-xl p-8 md:p-12">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/20 border border-primary/30 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Your Personalized Rate Quote</h2>
          <p className="text-zinc-300">Based on your information, here's your estimated rate:</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 text-center">
            <p className="text-zinc-400 text-sm mb-2">Interest Rate</p>
            <p className="text-4xl font-bold text-primary">{result.rate.toFixed(2)}%</p>
          </div>
          <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 text-center">
            <p className="text-zinc-400 text-sm mb-2">APR</p>
            <p className="text-4xl font-bold text-primary">{result.apr.toFixed(2)}%</p>
          </div>
          <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 text-center">
            <p className="text-zinc-400 text-sm mb-2">Est. Monthly Payment</p>
            <p className="text-4xl font-bold text-primary">
              ${Math.round(result.monthlyPayment).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="bg-primary/10 border border-primary/30 rounded-lg p-6 mb-8">
          <p className="text-zinc-300 text-sm mb-4">
            <strong className="text-white">Important:</strong> This is an estimate based on the information provided. Your actual rate may vary based on credit history, property details, and market conditions. A loan officer will contact you within 15 minutes to provide your official rate quote.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/contact"
            className="btn-luxury inline-flex items-center justify-center gap-2 px-8 py-4 flex-1"
          >
            Get Official Pre-Approval <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/tools/calculator"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-zinc-600 text-zinc-300 font-semibold rounded hover:border-primary hover:text-primary transition-colors flex-1"
          >
            Use Full Calculator
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900 border-2 border-zinc-700 rounded-xl p-8 md:p-12">
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-white font-semibold mb-3">What type of loan are you looking for?</label>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "conventional", label: "Conventional" },
                { value: "fha", label: "FHA" },
                { value: "va", label: "VA" },
                { value: "jumbo", label: "Jumbo" },
              ].map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, loanType: type.value });
                    setStep(2);
                  }}
                  className={`p-4 border-2 rounded-lg font-semibold transition-all ${
                    formData.loanType === type.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-zinc-700 text-zinc-300 hover:border-primary/50"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <button type="button" onClick={() => setStep(1)} className="text-zinc-400 hover:text-white mb-4">
            ← Back
          </button>
          <div>
            <label className="block text-white font-semibold mb-3">Loan Amount</label>
            <input
              type="text"
              value={formData.loanAmount}
              onChange={(e) => setFormData({ ...formData, loanAmount: e.target.value })}
              placeholder="$500,000"
              className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-3 rounded focus:border-primary focus:outline-none"
              required
            />
          </div>
          <button
            type="button"
            onClick={() => setStep(3)}
            className="btn-luxury w-full py-4"
            disabled={!formData.loanAmount}
          >
            Continue <ArrowRight className="w-5 h-5 inline ml-2" />
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <button type="button" onClick={() => setStep(2)} className="text-zinc-400 hover:text-white mb-4">
            ← Back
          </button>
          <div>
            <label className="block text-white font-semibold mb-3">Credit Score Range</label>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "740", label: "740+" },
                { value: "680", label: "680-739" },
                { value: "620", label: "620-679" },
                { value: "580", label: "580-619" },
              ].map((score) => (
                <button
                  key={score.value}
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, creditScore: score.value });
                    setStep(4);
                  }}
                  className={`p-4 border-2 rounded-lg font-semibold transition-all ${
                    formData.creditScore === score.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-zinc-700 text-zinc-300 hover:border-primary/50"
                  }`}
                >
                  {score.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-6">
          <button type="button" onClick={() => setStep(3)} className="text-zinc-400 hover:text-white mb-4">
            ← Back
          </button>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white font-semibold mb-2">First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-3 rounded focus:border-primary focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-white font-semibold mb-2">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-3 rounded focus:border-primary focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-white font-semibold mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-3 rounded focus:border-primary focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-white font-semibold mb-2">Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-3 rounded focus:border-primary focus:outline-none"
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
                Calculating...
              </>
            ) : (
              <>
                Get My Rate Quote <ArrowRight className="w-5 h-5 inline ml-2" />
              </>
            )}
          </button>
        </div>
      )}
    </form>
  );
}
