"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Mail, MapPin, CheckCircle, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";

type LoanType = "purchase" | "refinance" | "";
type Goal = "buy-home" | "buy-investment" | "refinance" | "cash-out" | "lower-payment" | "";
type Timeline = "0-3months" | "3-6months" | "6plus" | "exploring" | "";
type CreditScore = "excellent" | "good" | "fair" | "poor" | "not-sure" | "";
type PriceRange = "0-200k" | "200-400k" | "400-600k" | "600k-plus" | "";
type SpecialStatus = "veteran" | "foreign-national" | "first-time" | "none" | "";
type PropertyValue = "0-200k" | "200-400k" | "400-600k" | "600k-plus" | "";
type LoanAmount = "0-200k" | "200-400k" | "400-600k" | "600k-plus" | "";
type InterestRate = "under-3" | "3-4" | "4-5" | "5-6" | "6-plus" | "";
type CashOutAmount = "25k" | "50k" | "75k" | "100k-plus" | "";

export default function ApplyPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [loanType, setLoanType] = useState<LoanType>("");
  const [formData, setFormData] = useState({
    goal: "" as Goal,
    timeline: "" as Timeline,
    creditScore: "" as CreditScore,
    priceRange: "" as PriceRange,
    downPayment: "", // Dollar amount as string
    specialStatus: "" as SpecialStatus,
    propertyValue: "" as PropertyValue,
    cashOutAmount: "" as CashOutAmount,
    currentLoanAmount: "" as LoanAmount,
    currentInterestRate: "" as InterestRate,
    propertyStreet: "",
    propertyCity: "",
    propertyState: "",
    propertyZip: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [downPaymentInput, setDownPaymentInput] = useState("");

  const totalSteps = () => {
    if (loanType === "purchase") return 8; // Added downPayment step
    if (loanType === "refinance") {
      return formData.goal === "cash-out" ? 9 : 8;
    }
    return 1;
  };

  const handleSelection = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Auto-advance after selection (delay for visual feedback)
    setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, 300);
  };

  const handleLoanTypeSelection = (type: LoanType, goal?: Goal) => {
    setLoanType(type);
    if (goal) {
      setFormData((prev) => ({ ...prev, goal: goal }));
      // Skip goal selection step (step 2) if goal is pre-selected, go to timeline step (step 3)
      setTimeout(() => {
        setCurrentStep(3);
      }, 300);
    } else {
      setFormData((prev) => ({ ...prev, goal: "" as Goal }));
      setTimeout(() => {
        setCurrentStep(2);
      }, 300);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateFinalStep = () => {
    const newErrors: Record<string, string> = {};
    const emailValid = /\S+@\S+\.\S+/.test(formData.email.trim());
    const phoneDigits = formData.phone.replace(/\D/g, "");

    if (!formData.propertyStreet.trim()) newErrors.propertyStreet = "Required";
    if (!formData.propertyCity.trim()) newErrors.propertyCity = "Required";
    if (!formData.propertyState.trim()) newErrors.propertyState = "Required";
    if (!formData.propertyZip.trim()) newErrors.propertyZip = "Required";
    if (!formData.firstName.trim()) newErrors.firstName = "Required";
    if (!formData.lastName.trim()) newErrors.lastName = "Required";
    if (!formData.email.trim()) newErrors.email = "Required";
    else if (!emailValid) newErrors.email = "Enter a valid email";
    if (!formData.phone.trim()) newErrors.phone = "Required";
    else if (phoneDigits.length < 7) newErrors.phone = "Enter a valid phone";
    if (formData.propertyState.trim() && formData.propertyState.trim().length !== 2) {
      newErrors.propertyState = "Use 2-letter state";
    }
    if (formData.propertyZip.trim() && formData.propertyZip.trim().length < 5) {
      newErrors.propertyZip = "Use 5-digit ZIP";
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submit triggered", { currentStep, loanType, formData });
    const validationErrors = validateFinalStep();
    if (Object.keys(validationErrors).length > 0) {
      console.log("Validation errors:", validationErrors);
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    setSubmitError("");
    console.log("Submitting form...");

    try {
      // Map to correct leadType (must match Airtable dropdown)
      // Valid values: Quick Lead, Lead Magnet, Valuation, Investment Property, Pre-Approval, Rate Quote, Contact
      // Legacy: Purchase, Refinance, Home Purchase, Cash-Out Refinance
      const leadType = loanType === "purchase"
        ? (formData.goal === "buy-investment" ? "Investment Property" : "Purchase")
        : (formData.goal === "cash-out" ? "Cash-Out Refinance" : "Refinance");

      // Combine address fields into single address string
      const address = `${formData.propertyStreet}, ${formData.propertyCity}, ${formData.propertyState} ${formData.propertyZip}`.trim();

      // Map form data to API schema
      // Map timeline to backend schema (zod enum)
      const timelineMap: Record<string, string | undefined> = {
        "0-3months": "1-3months",
        "1-3months": "1-3months", // Also accept already-mapped value
        "3-6months": "3-6months",
        "6plus": "6plus",
        "exploring": "exploring",
        "asap": "asap", // Add ASAP option
        "": undefined,
      };

      const normalizedState = formData.propertyState.trim().toUpperCase();
      const sanitizedPhone = formData.phone.replace(/\D/g, "");

      // Normalize zip to 5 digits to avoid Airtable/master base type issues (Zip Code is number)
      const rawZip = formData.propertyZip.trim().replace(/\D/g, "");
      const normalizedZip = rawZip.length >= 5 ? rawZip.slice(0, 5) : formData.propertyZip.trim();

      const addressParts = [
        formData.propertyStreet.trim(),
        formData.propertyCity.trim(),
        normalizedState.length === 2 ? normalizedState : "",
        normalizedZip,
      ].filter(Boolean);
      const combinedAddress = addressParts.join(", ");

      const apiPayload: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: sanitizedPhone.length >= 7 ? sanitizedPhone : undefined,
        address: combinedAddress.length >= 5 ? combinedAddress : undefined,
        city: formData.propertyCity.trim() || undefined,
        zip: normalizedZip.length >= 5 ? normalizedZip : undefined,
        leadType: leadType,
        source: "Apply Now",
        timeline: timelineMap[formData.timeline] || undefined,
        state: normalizedState.length === 2 ? normalizedState : undefined,
        message: formData.message.trim() || undefined,
      };

      // Capture UTM params from page URL so they reach master base (route only sees API URL otherwise)
      if (typeof window !== "undefined" && window.location?.search) {
        const params = new URLSearchParams(window.location.search);
        ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => {
          const val = params.get(key);
          if (val) apiPayload[key] = val;
        });
      }

      // Add loan-specific fields based on loan type
      if (loanType === "purchase") {
        let priceValue: number | undefined;
        if (formData.priceRange) {
          // Convert price range to numeric value for API
          const priceMap: Record<string, number> = {
            "0-200k": 200000,
            "200-400k": 400000,
            "400-600k": 600000,
            // Do not cap high-end; use larger representative value
            "600k-plus": 1500000,
          };
          priceValue = priceMap[formData.priceRange] || undefined;
          apiPayload.purchasePrice = priceValue;
        }
        // Down payment: treat as dollar amount (currency). Sanitize and send directly.
        if (formData.downPayment) {
          const dpSanitized = formData.downPayment.replace(/[^0-9.]/g, "");
          const dpValue = parseFloat(dpSanitized);
          if (!Number.isNaN(dpValue) && dpValue > 0) {
            apiPayload.downPayment = Math.round(dpValue);
          }
        }
      } else if (loanType === "refinance") {
        if (formData.propertyValue) {
          const valueMap: Record<string, number> = {
            "0-200k": 200000,
            "200-400k": 400000,
            "400-600k": 600000,
            "600k-plus": 800000,
          };
          apiPayload.propertyValue = valueMap[formData.propertyValue] || undefined;
          apiPayload.homeValue = valueMap[formData.propertyValue] || undefined;
        }
        if (formData.currentLoanAmount) {
          const loanMap: Record<string, number> = {
            "0-200k": 200000,
            "200-400k": 400000,
            "400-600k": 600000,
            "600k-plus": 800000,
          };
          apiPayload.loanBalance = loanMap[formData.currentLoanAmount] || undefined;
        }
        if (formData.currentInterestRate) {
          const rateMap: Record<string, number> = {
            "under-3": 2.5,
            "3-4": 3.5,
            "4-5": 4.5,
            "5-6": 5.5,
            "6-plus": 7.0,
          };
          apiPayload.currentRate = rateMap[formData.currentInterestRate] || undefined;
        }
        if (formData.goal) {
          apiPayload.refinanceGoal = formData.goal;
        }
      }

      // Add credit score if provided
      if (formData.creditScore) {
        const creditMap: Record<string, number> = {
          "excellent": 750,
          "good": 700,
          "fair": 650,
          "poor": 550,
          "not-sure": 0,
        };
        const score = creditMap[formData.creditScore];
        if (score > 0) {
          apiPayload.creditScore = score;
        }
      }

      // Remove empty/undefined/NaN values to avoid schema rejects
      Object.keys(apiPayload).forEach((key) => {
        const value = apiPayload[key];
        if (
          value === undefined ||
          value === "" ||
          (typeof value === "number" && Number.isNaN(value))
        ) {
          delete apiPayload[key];
        }
      });

      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(apiPayload),
      });

      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        console.error("Failed to parse response:", parseError);
        setSubmitError(`Server error (${response.status}). Please call us at (949) 522-0606.`);
        setSubmitting(false);
        return;
      }

      if (response.ok && data?.success !== false) {
        setSubmitted(true);
      } else {
        // Extract detailed error message and surface validation issues
        let errorMessage = "Something went wrong. Please try again or call us at (949) 522-0606.";
        if (data?.error) {
          errorMessage = data.error;
        } else if (data?.details?.error) {
          errorMessage =
            typeof data.details.error === "string"
              ? data.details.error
              : data.details.error.message || errorMessage;
        } else if (data?.details?.errors || data?.details) {
          // Zod validation errors come back in details.errors
          const details = data.details.errors || data.details;
          errorMessage = "Invalid information. Please check your entries and try again.";
          console.warn("Validation details:", details);
        } else if (response.status === 400) {
          errorMessage = "Invalid information. Please check your entries and try again.";
        } else if (response.status === 500 || response.status === 502) {
          errorMessage = data?.message ?? "Server error. Please call us directly at (949) 522-0606 for immediate assistance.";
          if (data?.message) console.warn("Lead service error (502):", data.message);
        }
        console.error("Form submission failed:", {
          status: response.status,
          error: data,
          payload: apiPayload,
        });
        setSubmitError(errorMessage);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmitError(`Network error: ${error instanceof Error ? error.message : "Unknown error"}. Please try again or call (949) 522-0606.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const inputClass = "w-full px-4 py-3 bg-zinc-800 border-2 border-zinc-700 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-primary rounded-lg transition-colors";
  const labelClass = "block text-sm font-medium text-zinc-300 mb-2";
  const errorClass = "text-sm text-red-400 mt-1";

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Minimal Hero Section */}
      <section className="relative bg-zinc-950 py-12 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 uppercase tracking-wide">
            See Your Real Numbers
          </h1>
          <p className="text-zinc-300 text-base mb-2">
            Fill out this form in 60 seconds, then we'll call you back within 15 minutes
          </p>
          <p className="text-zinc-400 text-sm">
            No credit pull • Or schedule a time that works for you
          </p>
        </div>
      </section>

      {/* Multi-Step Application Form Section */}
      <section className="relative bg-zinc-950 py-24">
        <div className="max-w-4xl mx-auto px-6">
          {/* Progress Bar */}
          {!submitted && loanType && (
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-zinc-400">Step {currentStep - 1} of {totalSteps()}</span>
                <span className="text-sm text-zinc-400">{Math.round(((currentStep - 1) / totalSteps()) * 100)}% Complete</span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentStep - 1) / totalSteps()) * 100}%` }}
                />
              </div>
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-zinc-900/95 backdrop-blur-sm border border-zinc-700 rounded-2xl p-8 shadow-2xl"
          >
            {!submitted ? (
              <AnimatePresence mode="wait">
                {/* Step 1: Loan Type Selection */}
                {currentStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <h3 className="text-2xl font-bold text-white mb-3">
                      Let's get started
                    </h3>
                    <p className="text-zinc-400 mb-6 leading-relaxed">
                      We'll guide you through a quick questionnaire to understand your situation. This takes about 60 seconds and won't affect your credit score. Once you submit, we'll review your information and call you back within 15 minutes—or you can schedule a time that works better for you.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => handleLoanTypeSelection("purchase", "buy-home")}
                        className="p-8 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group"
                      >
                        <div className="text-center">
                          <span className="text-5xl mb-4 block">🏡</span>
                          <span className="text-xl font-semibold text-white group-hover:text-primary transition-colors">
                            Becoming a Homeowner
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoanTypeSelection("refinance", "refinance")}
                        className="p-8 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group"
                      >
                        <div className="text-center">
                          <span className="text-5xl mb-4 block">🔄</span>
                          <span className="text-xl font-semibold text-white group-hover:text-primary transition-colors">
                            Refinance
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoanTypeSelection("refinance", "cash-out")}
                        className="p-8 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group"
                      >
                        <div className="text-center">
                          <span className="text-5xl mb-4 block">💰</span>
                          <span className="text-xl font-semibold text-white group-hover:text-primary transition-colors">
                            Cash Out Equity
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoanTypeSelection("purchase", "buy-investment")}
                        className="p-8 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group"
                      >
                        <div className="text-center">
                          <span className="text-5xl mb-4 block">🏢</span>
                          <span className="text-xl font-semibold text-white group-hover:text-primary transition-colors">
                            Primary Investment
                          </span>
                        </div>
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* PURCHASE FLOW */}
                {loanType === "purchase" && (
                  <>
                    {/* Step 2: Purchase Goal */}
                    {currentStep === 2 && (
                      <motion.div
                        key="purchase-goal"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">What's your goal?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button
                            type="button"
                            onClick={() => handleSelection("goal", "buy-home")}
                            className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group"
                          >
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">
                              Becoming a Homeowner
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelection("goal", "buy-investment")}
                            className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group"
                          >
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">
                              Primary Investment
                            </span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 3: Purchase Timeline */}
                    {currentStep === 3 && (
                      <motion.div
                        key="purchase-timeline"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">When are you looking to buy?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("timeline", "0-3months")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">0-3 months</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("timeline", "3-6months")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">3-6 months</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("timeline", "6plus")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">6+ months</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("timeline", "exploring")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Just browsing</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 4: Credit Score */}
                    {currentStep === 4 && (
                      <motion.div
                        key="purchase-credit"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">What's your credit score range?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("creditScore", "excellent")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Excellent (740+)</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("creditScore", "good")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Good (700-739)</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("creditScore", "fair")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Fair (650-699)</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("creditScore", "poor")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Poor (&lt;650)</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("creditScore", "not-sure")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Not sure</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 5: Price Range */}
                    {currentStep === 5 && (
                      <motion.div
                        key="purchase-price"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">What's your target price range?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("priceRange", "0-200k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$0 - $200k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("priceRange", "200-400k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$200k - $400k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("priceRange", "400-600k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$400k - $600k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("priceRange", "600k-plus")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$600k+</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 6: Down Payment */}
                    {currentStep === 6 && (
                      <motion.div
                        key="purchase-down-payment"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-2">What's your down payment amount?</h3>
                        <p className="text-zinc-400 mb-4">Enter the dollars you plan to put down (estimate is fine).</p>
                        <div className="space-y-3">
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="$20,000"
                            value={downPaymentInput}
                            onChange={(e) => {
                              setDownPaymentInput(e.target.value);
                              setFormData((prev) => ({ ...prev, downPayment: e.target.value }));
                              if (errors.downPayment) {
                                setErrors((prev) => ({ ...prev, downPayment: "" }));
                              }
                            }}
                            className="w-full px-4 py-3 bg-zinc-800 border-2 border-zinc-700 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-primary rounded-lg transition-colors"
                          />
                          {errors.downPayment && <p className="text-sm text-red-400">{errors.downPayment}</p>}
                          <button
                            type="button"
                            onClick={() => {
                              const raw = downPaymentInput || formData.downPayment || "";
                              const numeric = raw.replace(/[^0-9.]/g, "");
                              const value = parseFloat(numeric);
                              if (!numeric || Number.isNaN(value) || value <= 0) {
                                setErrors((prev) => ({ ...prev, downPayment: "Enter a dollar amount greater than 0" }));
                                return;
                              }
                              setErrors((prev) => ({ ...prev, downPayment: "" }));
                              handleSelection("downPayment", numeric);
                            }}
                            className="w-full inline-flex justify-center items-center px-4 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
                          >
                            Continue
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 7: Special Status */}
                    {currentStep === 7 && (
                      <motion.div
                        key="purchase-status"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">Are you a...</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("specialStatus", "veteran")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Veteran</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("specialStatus", "foreign-national")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Foreign National</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("specialStatus", "first-time")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">First-time Buyer</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("specialStatus", "none")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">None of these</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 8: Property Address & Contact Info */}
                    {currentStep === 8 && (
                      <motion.div
                        key="purchase-final"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-2">Let's finish up!</h3>
                        <p className="text-zinc-400 mb-6">We'll use this to prepare your pre-approval letter.</p>

                        <form onSubmit={handleSubmit} className="space-y-6">
                          {submitError && (
                            <div className="p-3 bg-red-950/50 border border-red-700 text-red-200 text-sm rounded">
                              {submitError}
                            </div>
                          )}

                          {/* Property Address */}
                          <div>
                            <h4 className="text-lg font-semibold text-white mb-4">Property Address</h4>
                            <div className="space-y-4">
                              <div>
                                <label htmlFor="propertyStreet" className={labelClass}>Street Address *</label>
                                <input type="text" id="propertyStreet" name="propertyStreet" value={formData.propertyStreet} onChange={handleChange} className={inputClass} placeholder="123 Main St" />
                                {errors.propertyStreet && <p className={errorClass}>{errors.propertyStreet}</p>}
                              </div>
                              <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                  <label htmlFor="propertyCity" className={labelClass}>City *</label>
                                  <input type="text" id="propertyCity" name="propertyCity" value={formData.propertyCity} onChange={handleChange} className={inputClass} placeholder="Los Angeles" />
                                  {errors.propertyCity && <p className={errorClass}>{errors.propertyCity}</p>}
                                </div>
                                <div>
                                  <label htmlFor="propertyState" className={labelClass}>State *</label>
                                  <input type="text" id="propertyState" name="propertyState" value={formData.propertyState} onChange={handleChange} className={inputClass} placeholder="CA" />
                                  {errors.propertyState && <p className={errorClass}>{errors.propertyState}</p>}
                                </div>
                                <div>
                                  <label htmlFor="propertyZip" className={labelClass}>Zip *</label>
                                  <input type="text" id="propertyZip" name="propertyZip" value={formData.propertyZip} onChange={handleChange} className={inputClass} placeholder="90210" />
                                  {errors.propertyZip && <p className={errorClass}>{errors.propertyZip}</p>}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Contact Info */}
                          <div>
                            <h4 className="text-lg font-semibold text-white mb-4">Your Contact Info</h4>
                            <div className="space-y-4">
                              <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                  <label htmlFor="firstName" className={labelClass}>First Name *</label>
                                  <input type="text" id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} className={inputClass} placeholder="John" />
                                  {errors.firstName && <p className={errorClass}>{errors.firstName}</p>}
                                </div>
                                <div>
                                  <label htmlFor="lastName" className={labelClass}>Last Name *</label>
                                  <input type="text" id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} className={inputClass} placeholder="Smith" />
                                  {errors.lastName && <p className={errorClass}>{errors.lastName}</p>}
                                </div>
                              </div>
                              <div>
                                <label htmlFor="email" className={labelClass}>Email *</label>
                                <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} className={inputClass} placeholder="john@example.com" />
                                {errors.email && <p className={errorClass}>{errors.email}</p>}
                              </div>
                              <div>
                                <label htmlFor="phone" className={labelClass}>Phone *</label>
                                <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className={inputClass} placeholder="(555) 123-4567" />
                                {errors.phone && <p className={errorClass}>{errors.phone}</p>}
                              </div>
                              <div>
                                <label htmlFor="message" className={labelClass}>Anything else? (optional)</label>
                                <textarea id="message" name="message" value={formData.message} onChange={handleChange} className={inputClass} placeholder="Notes, questions, or timing preferences" rows={3} />
                              </div>
                            </div>
                          </div>

                          <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            {submitting ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                Get Pre-Approved
                                <ArrowRight className="w-5 h-5" />
                              </>
                            )}
                          </button>

                          <p className="text-xs text-zinc-500 text-center mt-4">
                            By submitting, you agree to receive calls and texts from Enzo Maldini. Your information is secure and never shared.
                          </p>
                        </form>
                      </motion.div>
                    )}
                  </>
                )}

                {/* REFINANCE FLOW */}
                {loanType === "refinance" && (
                  <>
                    {/* Step 2: Refinance Goal */}
                    {currentStep === 2 && (
                      <motion.div
                        key="refinance-goal"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">What's your goal?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("goal", "refinance")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Refinance</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("goal", "cash-out")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Cash Out</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("goal", "lower-payment")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Lower Monthly Payment</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 3: Refinance Timeline */}
                    {currentStep === 3 && (
                      <motion.div
                        key="refinance-timeline"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">When are you looking to refinance?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("timeline", "0-3months")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">0-3 months</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("timeline", "3-6months")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">3-6 months</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("timeline", "6plus")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">6+ months</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("timeline", "exploring")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Just browsing</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 4: Property Value */}
                    {currentStep === 4 && (
                      <motion.div
                        key="refinance-property-value"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">What's your property value?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("propertyValue", "0-200k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$0 - $200k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("propertyValue", "200-400k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$200k - $400k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("propertyValue", "400-600k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$400k - $600k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("propertyValue", "600k-plus")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$600k+</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 5: Cash Out Amount (conditional) */}
                    {currentStep === 5 && formData.goal === "cash-out" && (
                      <motion.div
                        key="refinance-cash-out"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">How much cash do you need?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("cashOutAmount", "25k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$25,000</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("cashOutAmount", "50k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$50,000</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("cashOutAmount", "75k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$75,000</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("cashOutAmount", "100k-plus")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$100,000+</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 6/5: Current Loan Amount */}
                    {((currentStep === 5 && formData.goal !== "cash-out") || (currentStep === 6 && formData.goal === "cash-out")) && (
                      <motion.div
                        key="refinance-loan-amount"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">What's your current loan amount?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("currentLoanAmount", "0-200k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$0 - $200k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("currentLoanAmount", "200-400k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$200k - $400k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("currentLoanAmount", "400-600k")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$400k - $600k</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("currentLoanAmount", "600k-plus")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">$600k+</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 7/6: Current Interest Rate */}
                    {((currentStep === 6 && formData.goal !== "cash-out") || (currentStep === 7 && formData.goal === "cash-out")) && (
                      <motion.div
                        key="refinance-rate"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">What's your current interest rate?</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("currentInterestRate", "under-3")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">&lt;3%</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("currentInterestRate", "3-4")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">3-4%</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("currentInterestRate", "4-5")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">4-5%</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("currentInterestRate", "5-6")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">5-6%</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("currentInterestRate", "6-plus")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">6%+</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 8/7: Special Status */}
                    {((currentStep === 7 && formData.goal !== "cash-out") || (currentStep === 8 && formData.goal === "cash-out")) && (
                      <motion.div
                        key="refinance-status"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-6">Are you a...</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <button type="button" onClick={() => handleSelection("specialStatus", "veteran")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Veteran</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("specialStatus", "foreign-national")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">Foreign National</span>
                          </button>
                          <button type="button" onClick={() => handleSelection("specialStatus", "none")} className="p-6 rounded-lg border-2 border-zinc-700 hover:border-primary bg-zinc-800 hover:bg-zinc-800/80 transition-all duration-300 text-left group">
                            <span className="text-lg font-semibold text-white group-hover:text-primary transition-colors">None of these</span>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 9/8: Property Address & Contact Info */}
                    {((currentStep === 8 && formData.goal !== "cash-out") || (currentStep === 9 && formData.goal === "cash-out")) && (
                      <motion.div
                        key="refinance-final"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <button onClick={handleBack} className="text-zinc-400 hover:text-primary transition-colors mb-4 inline-flex items-center gap-2">
                          <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <h3 className="text-2xl font-bold text-white mb-2">Let's finish up!</h3>
                        <p className="text-zinc-400 mb-6">We'll use this to prepare your refinance options.</p>

                        <form onSubmit={handleSubmit} className="space-y-6">
                          {submitError && (
                            <div className="p-3 bg-red-950/50 border border-red-700 text-red-200 text-sm rounded">
                              {submitError}
                            </div>
                          )}

                          {/* Property Address */}
                          <div>
                            <h4 className="text-lg font-semibold text-white mb-4">Property Address</h4>
                            <div className="space-y-4">
                              <div>
                                <label htmlFor="propertyStreet" className={labelClass}>Street Address *</label>
                                <input type="text" id="propertyStreet" name="propertyStreet" value={formData.propertyStreet} onChange={handleChange} className={inputClass} placeholder="123 Main St" />
                                {errors.propertyStreet && <p className={errorClass}>{errors.propertyStreet}</p>}
                              </div>
                              <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                  <label htmlFor="propertyCity" className={labelClass}>City *</label>
                                  <input type="text" id="propertyCity" name="propertyCity" value={formData.propertyCity} onChange={handleChange} className={inputClass} placeholder="Los Angeles" />
                                  {errors.propertyCity && <p className={errorClass}>{errors.propertyCity}</p>}
                                </div>
                                <div>
                                  <label htmlFor="propertyState" className={labelClass}>State *</label>
                                  <input type="text" id="propertyState" name="propertyState" value={formData.propertyState} onChange={handleChange} className={inputClass} placeholder="CA" />
                                  {errors.propertyState && <p className={errorClass}>{errors.propertyState}</p>}
                                </div>
                                <div>
                                  <label htmlFor="propertyZip" className={labelClass}>Zip *</label>
                                  <input type="text" id="propertyZip" name="propertyZip" value={formData.propertyZip} onChange={handleChange} className={inputClass} placeholder="90210" />
                                  {errors.propertyZip && <p className={errorClass}>{errors.propertyZip}</p>}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Contact Info */}
                          <div>
                            <h4 className="text-lg font-semibold text-white mb-4">Your Contact Info</h4>
                            <div className="space-y-4">
                              <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                  <label htmlFor="firstName" className={labelClass}>First Name *</label>
                                  <input type="text" id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} className={inputClass} placeholder="John" />
                                  {errors.firstName && <p className={errorClass}>{errors.firstName}</p>}
                                </div>
                                <div>
                                  <label htmlFor="lastName" className={labelClass}>Last Name *</label>
                                  <input type="text" id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} className={inputClass} placeholder="Smith" />
                                  {errors.lastName && <p className={errorClass}>{errors.lastName}</p>}
                                </div>
                              </div>
                              <div>
                                <label htmlFor="email" className={labelClass}>Email *</label>
                                <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} className={inputClass} placeholder="john@example.com" />
                                {errors.email && <p className={errorClass}>{errors.email}</p>}
                              </div>
                              <div>
                                <label htmlFor="phone-refinance" className={labelClass}>Phone *</label>
                                <input type="tel" id="phone-refinance" name="phone" value={formData.phone} onChange={handleChange} className={inputClass} placeholder="(555) 123-4567" />
                                {errors.phone && <p className={errorClass}>{errors.phone}</p>}
                              </div>
                              <div>
                                <label htmlFor="message-refinance" className={labelClass}>Anything else? (optional)</label>
                                <textarea id="message-refinance" name="message" value={formData.message} onChange={handleChange} className={inputClass} placeholder="Notes, questions, or timing preferences" rows={3} />
                              </div>
                            </div>
                          </div>

                          <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            {submitting ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                Get Your Options
                                <ArrowRight className="w-5 h-5" />
                              </>
                            )}
                          </button>

                          <p className="text-xs text-zinc-500 text-center mt-4">
                            By submitting, you agree to receive calls and texts from Enzo Maldini. Your information is secure and never shared.
                          </p>
                        </form>
                      </motion.div>
                    )}
                  </>
                )}
              </AnimatePresence>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-4">
                  Application Submitted!
                </h3>
                <p className="text-xl text-zinc-300 mb-2">
                  Thank you for your application.
                </p>
                <p className="text-zinc-400 mb-8">
                  Enzo will review your application and contact you within 15 minutes during business hours.
                </p>
                <a
                  href="tel:+19495220606"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
                >
                  <Phone className="w-5 h-5" />
                  Or Call Now: (949) 522-0606
                </a>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="bg-zinc-900 py-24 border-t border-zinc-800">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 uppercase tracking-wide">
              Other Ways to Reach Us
            </h2>
            <p className="text-lg text-zinc-300">
              Choose whatever works best for you
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.a
              href="tel:+19495220606"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-zinc-800 border border-zinc-700 rounded-lg p-8 text-center hover:border-primary transition-all duration-300 hover:shadow-[0_0_30px_rgba(47,169,159,0.15)] group"
            >
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/30 transition-colors">
                <Phone className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Call Us</h3>
              <p className="text-primary text-lg font-semibold mb-2">(949) 522-0606</p>
              <p className="text-sm text-zinc-400">Mon-Fri: 8am-8pm | Sat: 9am-5pm</p>
            </motion.a>

            <motion.a
              href="mailto:enzo@enzomortgages.com"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-zinc-800 border border-zinc-700 rounded-lg p-8 text-center hover:border-primary transition-all duration-300 hover:shadow-[0_0_30px_rgba(47,169,159,0.15)] group"
            >
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/30 transition-colors">
                <Mail className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Email Us</h3>
              <p className="text-primary text-lg font-semibold mb-2">enzo@enzomortgages.com</p>
              <p className="text-sm text-zinc-400">We respond within 24 hours</p>
            </motion.a>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-zinc-800 border border-zinc-700 rounded-lg p-8 text-center hover:border-primary transition-all duration-300 hover:shadow-[0_0_30px_rgba(47,169,159,0.15)]"
            >
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Location</h3>
              <p className="text-zinc-300 mb-2">Serving all of California</p>
              <p className="text-sm text-zinc-400">NMLS #1984772</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-zinc-950 py-24 border-t border-zinc-800">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 uppercase tracking-wide">
              What Clients Say About Working with Enzo
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-zinc-900 border border-zinc-700 rounded-lg p-6"
            >
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-primary text-xl">★</span>
                ))}
              </div>
              <p className="text-zinc-300 mb-4 italic">
                "Enzo called me back in 3 minutes! I've never experienced that level of responsiveness from any lender. He genuinely cares."
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">Sarah M.</p>
                  <p className="text-sm text-zinc-500">First-Time Buyer</p>
                </div>
                <div className="bg-primary/20 px-3 py-1 rounded-full">
                  <span className="text-primary text-sm font-semibold">3-Min Response</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-zinc-900 border border-zinc-700 rounded-lg p-6"
            >
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-primary text-xl">★</span>
                ))}
              </div>
              <p className="text-zinc-300 mb-4 italic">
                "Working with Enzo felt like working with a friend. No pressure, just honest advice. He was available whenever I had questions."
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">Marcus T.</p>
                  <p className="text-sm text-zinc-500">Refinance Client</p>
                </div>
                <div className="bg-primary/20 px-3 py-1 rounded-full">
                  <span className="text-primary text-sm font-semibold">Always Available</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-zinc-900 border border-zinc-700 rounded-lg p-6"
            >
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-primary text-xl">★</span>
                ))}
              </div>
              <p className="text-zinc-300 mb-4 italic">
                "I reached out on a Saturday and Enzo responded within 10 minutes. Closed in 18 days. Best experience I've ever had with a lender."
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">Jennifer L.</p>
                  <p className="text-sm text-zinc-500">VA Loan</p>
                </div>
                <div className="bg-primary/20 px-3 py-1 rounded-full">
                  <span className="text-primary text-sm font-semibold">18-Day Close</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-zinc-900 py-24 border-t border-zinc-800">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 uppercase tracking-wide">
              Common Questions
            </h2>
          </div>

          <div className="space-y-4">
            <details className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 hover:border-primary transition-colors group">
              <summary className="text-lg font-semibold text-white cursor-pointer list-none flex justify-between items-center">
                What happens after I submit this form?
                <span className="text-primary group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-zinc-400 mt-4">
                Enzo will personally reach out to you within 15 minutes during business hours (Mon-Sat, 8am-8pm). He'll ask a few questions to understand your situation and provide honest guidance on your options. No sales pitch, no pressure.
              </p>
            </details>

            <details className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 hover:border-primary transition-colors group">
              <summary className="text-lg font-semibold text-white cursor-pointer list-none flex justify-between items-center">
                Is this a hard credit pull?
                <span className="text-primary group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-zinc-400 mt-4">
                No! Just reaching out doesn't trigger any credit checks. Enzo will only run your credit when you're ready to move forward with a specific loan, and he'll always ask for your permission first.
              </p>
            </details>

            <details className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 hover:border-primary transition-colors group">
              <summary className="text-lg font-semibold text-white cursor-pointer list-none flex justify-between items-center">
                Do I need to prepare anything before contacting Enzo?
                <span className="text-primary group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-zinc-400 mt-4">
                Nope! Just reach out. Enzo will guide you through everything. If you have questions about what you can afford, what loan type is best, or just want to explore your options, he's here to help.
              </p>
            </details>

            <details className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 hover:border-primary transition-colors group">
              <summary className="text-lg font-semibold text-white cursor-pointer list-none flex justify-between items-center">
                What if I contact you after hours?
                <span className="text-primary group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-zinc-400 mt-4">
                Enzo will respond first thing the next business day. If it's urgent, feel free to call his cell directly at (949) 522-0606—he's often available evenings and weekends too.
              </p>
            </details>

            <details className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 hover:border-primary transition-colors group">
              <summary className="text-lg font-semibold text-white cursor-pointer list-none flex justify-between items-center">
                Will I be added to a mailing list or get spammed?
                <span className="text-primary group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-zinc-400 mt-4">
                Absolutely not. Your information is only used to contact you about your mortgage inquiry. We don't sell your data, we don't spam, and you can opt out of communications anytime.
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
