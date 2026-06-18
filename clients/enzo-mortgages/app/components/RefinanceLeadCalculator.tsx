"use client";

import { useState, useEffect, useRef } from "react";
import { DollarSign, Percent, Phone, ArrowRight, CheckCircle, Info } from "lucide-react";
import Image from "next/image";
import ConfettiAnimation from "./ConfettiAnimation";

interface CalculationResults {
  currentPayment: number;
  newPayment: number;
  monthlySavings: number;
  yearlySavings: number;
  totalSavings: number;
  newRate: number;
  apr: number;
}

interface RefinanceLeadCalculatorProps {
  source?: string;
}

export default function RefinanceLeadCalculator({ source = "Website" }: RefinanceLeadCalculatorProps) {
  const [step, setStep] = useState<"calculate" | "capture" | "results">("calculate");
  const [loading, setLoading] = useState(false);

  const [loanBalance, setLoanBalance] = useState("500000");
  const [currentRate, setCurrentRate] = useState("7.5");
  const [loanType, setLoanType] = useState<"Conventional" | "FHA" | "VA">("Conventional");
  const [loanTerm, setLoanTerm] = useState<15 | 30>(30);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");

  const [results, setResults] = useState<CalculationResults | null>(null);
  const [liveRate, setLiveRate] = useState<number | null>(null);
  const [liveAPR, setLiveAPR] = useState<number | null>(null);
  const [rate15yr, setRate15yr] = useState<number | null>(null);
  const [apr15yr, setApr15yr] = useState<number | null>(null);
  const [rateFHA, setRateFHA] = useState<number | null>(null);
  const [rateVA, setRateVA] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Fetch live rates on mount
  useEffect(() => {
    fetch('/api/rates')
      .then(res => {
        if (!res.ok) {
          throw new Error(`API returned ${res.status}: ${res.statusText}`);
        }
        return res.json();
      })
      .then(data => {
        // Validate API response structure (new field names)
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid API response: expected object');
        }

        // Map new API fields (conventional30, fha30, va30, jumbo30)
        if (typeof data.conventional30 === 'number') {
          setLiveRate(data.conventional30);
          // Estimate APR (typically rate + 0.35%)
          setLiveAPR(data.conventional30 + 0.35);
          // Estimate 15yr rate (typically 0.75% lower than 30yr)
          setRate15yr(data.conventional30 - 0.75);
          setApr15yr((data.conventional30 - 0.75) + 0.30);
        } else {
          console.warn('API response missing conventional30 field, using fallback');
        }

        if (typeof data.fha30 === 'number') {
          setRateFHA(data.fha30);
        }
        if (typeof data.va30 === 'number') {
          setRateVA(data.va30);
        }
      })
      .catch(err => {
        console.error('Failed to fetch rates:', err);
        // Fallback to hardcoded defaults
        setLiveRate(7.30); // Fallback 30yr rate
        setLiveAPR(8.45); // Fallback 30yr APR
        setRate15yr(6.55); // Fallback 15yr rate (typically 0.75% lower)
        setApr15yr(7.25); // Fallback 15yr APR
        setRateFHA(7.05); // Fallback FHA rate (conventional - 0.25)
        setRateVA(6.925); // Fallback VA rate (conventional - 0.375)
      });
  }, []);

  const calculateSavings = () => {
    const balance = parseFloat(loanBalance);
    const current = parseFloat(currentRate);
    
    // Validate inputs
    if (isNaN(balance) || balance <= 0) {
      alert("Please enter a valid loan balance");
      return;
    }
    if (isNaN(current) || current <= 0 || current > 30) {
      alert("Please enter a valid interest rate (0-30%)");
      return;
    }
    
    // Use the appropriate rate based on loan type and term
    let newRate: number;
    let apr: number;
    
    if (loanTerm === 15) {
      // For 15-year loans, use 15-year rates (typically lower than 30yr)
      // Apply similar adjustments as 30yr for FHA/VA
      const base15yrRate = rate15yr || 6.55;
      if (loanType === "FHA") {
        // FHA 15yr is typically 0.25% lower than conventional 15yr (similar to 30yr pattern)
        newRate = base15yrRate - 0.25;
      } else if (loanType === "VA") {
        // VA 15yr is typically 0.375% lower than conventional 15yr (similar to 30yr pattern)
        newRate = base15yrRate - 0.375;
      } else {
        newRate = base15yrRate; // Conventional 15yr rate
      }
      apr = apr15yr || 7.25; // Use 15yr APR
    } else {
      // For 30-year loans, use 30-year rates
      if (loanType === "FHA") {
        newRate = rateFHA || (liveRate ? liveRate - 0.25 : 7.05);
      } else if (loanType === "VA") {
        newRate = rateVA || (liveRate ? liveRate - 0.375 : 6.925);
      } else {
        newRate = liveRate || 7.30; // Conventional 30yr rate
      }
      apr = liveAPR || 8.45; // Use 30yr APR
    }
    
    const loanTermYears = loanTerm;
    
    const monthlyRate = current / 100 / 12;
    const numPayments = loanTermYears * 12;
    const currentPayment = balance * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                          (Math.pow(1 + monthlyRate, numPayments) - 1);
    
    const newMonthlyRate = newRate / 100 / 12;
    const newPayment = balance * (newMonthlyRate * Math.pow(1 + newMonthlyRate, numPayments)) / 
                      (Math.pow(1 + newMonthlyRate, numPayments) - 1);
    
    const monthlySavings = currentPayment - newPayment;
    const yearlySavings = monthlySavings * 12;
    const totalSavings = monthlySavings * numPayments;
    
    // Validate calculation results
    if (isNaN(currentPayment) || isNaN(newPayment) || isNaN(monthlySavings)) {
      alert("Error calculating savings. Please check your inputs.");
      return;
    }
    
    const calculatedResults: CalculationResults = {
      currentPayment: Math.round(currentPayment),
      newPayment: Math.round(newPayment),
      monthlySavings: Math.round(monthlySavings),
      yearlySavings: Math.round(yearlySavings),
      totalSavings: Math.round(totalSavings),
      newRate: newRate,
      apr: apr,
    };

    setResults(calculatedResults);
    setStep("capture");
    // Prevent scroll jump by scrolling to calculator section smoothly
    setTimeout(() => {
      const calculatorSection = document.querySelector('[data-calculator-section]');
      if (calculatorSection) {
        calculatorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleLeadCapture = async () => {
    // Validate required fields
    if (!results) {
      setSubmitError("Please calculate your savings first.");
      return;
    }
    if (!email || !phone) {
      setSubmitError("Please enter both email and phone number.");
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const savingsNote = `Calculator: $${results.monthlySavings}/mo savings, current rate ${currentRate}%, loan balance $${loanBalance}`;
    
    // Phone validation: schema expects any format and transforms it, so send original phone string
    // The schema's transform will extract digits and format it to (XXX) XXX-XXXX
    // Don't pre-normalize to digits only - let the schema handle the transformation

    // Parse and validate numeric fields
    const parsedLoanBalance = parseFloat(loanBalance.replace(/[$,]/g, '')) || 0;
    const parsedCurrentRate = parseFloat(currentRate) || 0;

    try {
      // Build request body, only including fields with valid values
      const requestBody: Record<string, any> = {
        email: email.trim().toLowerCase(),
        phone: phone, // Send original phone - schema will transform it
        leadType: "Rate Quote",
        loanType: loanType,
        source: source || "Website",
      };
      
      // Only include urgency if we have a valid value (max 20 chars per schema)
      const urgencyValue = results.monthlySavings > 200 ? "Hot" : "Medium";
      if (urgencyValue && urgencyValue.length <= 20) {
        requestBody.urgency = urgencyValue;
      }
      
      // Only include numeric fields if they're > 0 (currencySchema requires >= 0, but 0 might fail)
      if (parsedLoanBalance > 0) {
        requestBody.loanBalance = parsedLoanBalance;
      }
      
      // currentRate schema: z.number().min(0).max(20).optional() - so 0 is valid but let's be safe
      if (parsedCurrentRate > 0 && parsedCurrentRate <= 20) {
        requestBody.currentRate = parsedCurrentRate;
      }
      
      // Only include message if it exists and is not empty
      if (savingsNote && savingsNote.trim() && savingsNote.length <= 1000) {
        requestBody.message = savingsNote;
      }
      
      // Only include name if it's not empty
      if (name && name.trim()) {
        requestBody.name = name;
      }
      
      // Remove any undefined values to prevent JSON issues
      Object.keys(requestBody).forEach(key => {
        if (requestBody[key] === undefined || requestBody[key] === null) {
          delete requestBody[key];
        }
      });

      console.log('📤 Submitting lead capture - Full request body:', JSON.stringify(requestBody, null, 2));
      console.log('📤 Validation check:', {
        hasEmail: !!requestBody.email,
        hasPhone: !!requestBody.phone,
        phoneLength: requestBody.phone?.length,
        emailValid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requestBody.email || ''),
      });

      const response = await fetch('/api/lead/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      console.log('📥 Lead capture response:', { status: response.status, ok: response.ok, statusText: response.statusText });

      let responseData;
      try {
        responseData = await response.json();
      } catch (err) {
        console.error('Failed to parse response JSON:', err);
        setSubmitError(`Server error (${response.status}). Please try again or call (949) 522-0606.`);
        setLoading(false);
        return;
      }
      
      console.log('📥 Lead capture response data:', JSON.stringify(responseData, null, 2));
      
      if (!response.ok || responseData?.success === false) {
        console.error('❌ Lead submission failed:', {
          status: response.status,
          statusText: response.statusText,
          error: responseData,
          errorDetails: responseData?.details,
          submittedData: requestBody
        });
        
        // Log validation errors in detail
        if (responseData?.details && Array.isArray(responseData.details)) {
          console.error('❌ Validation errors:', responseData.details.map((err: any) => ({
            field: err.path?.join('.') || 'unknown',
            message: err.message,
            code: err.code
          })));
        }
        
        // Extract detailed error message
        let errorMessage = "We couldn't save your request. Please try again or call us directly at (949) 522-0606.";
        
        if (responseData?.error) {
          errorMessage = responseData.error;
        } else if (responseData?.details?.error) {
          errorMessage = typeof responseData.details.error === 'string' 
            ? responseData.details.error 
            : responseData.details.error.message || errorMessage;
        } else if (response.status === 500) {
          errorMessage = "Server error. Please call us directly at (949) 522-0606 for immediate assistance.";
        } else if (response.status === 400) {
          errorMessage = "Invalid information. Please check your email and phone number and try again.";
        }
        
        setSubmitError(errorMessage);
        setLoading(false);
        return;
      }

      // Success - show results
      console.log('Lead capture successful, showing results');
      setStep("results");
      // Scroll to calculator section smoothly without jarring movement
      setTimeout(() => {
        const calculatorSection = document.querySelector('[data-calculator-section]');
        if (calculatorSection) {
          calculatorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } catch (error) {
      console.error("Lead capture error:", error);
      const errorMsg = error instanceof Error ? error.message : "Network error. Please check your connection and try again.";
      setSubmitError(errorMsg || "We couldn't save your request. Please try again or call us directly.");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", { 
      style: "currency", 
      currency: "USD", 
      maximumFractionDigits: 0 
    }).format(value);
  };

  if (step === "calculate") {
    return (
      <div className="relative min-h-screen flex items-center justify-center py-20 px-6 overflow-hidden bg-zinc-950" data-calculator-section>

        <div className="relative z-10 w-full max-w-5xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-8 md:p-12 lg:p-16">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-primary/20 border border-primary/40 px-4 py-2 rounded-full mb-8">
              <span className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <p className="text-zinc-100 font-semibold tracking-widest uppercase text-sm">
                Free Savings Calculator
              </p>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-8 text-white leading-tight">
              Are You Overpaying On Your <span className="gradient-text">Mortgage</span>?
            </h2>
            <p className="text-lg md:text-xl text-zinc-300 mb-8 max-w-2xl mx-auto leading-relaxed">
              Find out in 60 seconds. Most Orange County homeowners are leaving <span className="text-primary font-bold">$300-$800/month</span> on the table.
            </p>
          </div>
          
          <div className="relative bg-zinc-950 border border-metallic-gold p-8 md:p-12 rounded-2xl shadow-[0_0_50px_rgba(47,169,159,0.2),0_0_100px_rgba(47,169,159,0.05)] hover:shadow-[0_0_60px_rgba(47,169,159,0.3),0_0_120px_rgba(47,169,159,0.1)] transition-all duration-500">
            {/* Border glow on hover */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 via-transparent to-primary/20 opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-20 h-20 border-t border-l border-primary/30 rounded-tl-2xl pointer-events-none" />
            <div className="absolute top-0 right-0 w-20 h-20 border-t border-r border-primary/30 rounded-tr-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-20 h-20 border-b border-l border-primary/30 rounded-bl-2xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-20 h-20 border-b border-r border-primary/30 rounded-br-2xl pointer-events-none" />
            <div className="grid md:grid-cols-2 gap-8 relative z-10">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-zinc-200 mb-2">
                    Current Loan Balance
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                      type="number"
                      placeholder="500000"
                      value={loanBalance}
                      onChange={(e) => setLoanBalance(e.target.value)}
                      className="w-full bg-zinc-950 border border-metallic-gold text-white pl-10 pr-4 py-4 text-lg rounded-lg focus:outline-none focus:border-metallic-gold focus:ring-2 focus:ring-[#d4af37]/50 transition-all shadow-inner"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-zinc-200 mb-2">
                    Current Interest Rate (%)
                  </label>
                  <div className="relative">
                    <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                      type="number"
                      step="0.125"
                      placeholder="7.5"
                      value={currentRate}
                      onChange={(e) => setCurrentRate(e.target.value)}
                      className="w-full bg-zinc-950 border border-metallic-gold text-white px-4 py-4 text-lg rounded-lg focus:outline-none focus:border-metallic-gold focus:ring-2 focus:ring-[#d4af37]/50 transition-all shadow-inner"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-zinc-200 mb-2">
                    Loan Type
                  </label>
                  <select
                    value={loanType}
                    onChange={(e) => setLoanType(e.target.value as "Conventional" | "FHA" | "VA")}
                    className="w-full bg-zinc-950 border border-metallic-gold text-white px-4 py-4 text-lg rounded-lg focus:outline-none focus:border-metallic-gold focus:ring-2 focus:ring-[#d4af37]/50 transition-all shadow-inner"
                  >
                    <option value="Conventional">Conventional</option>
                    <option value="FHA">FHA</option>
                    <option value="VA">VA</option>
                  </select>
                  <p className="text-xs text-zinc-400 mt-2">
                    {loanType === "Conventional" && loanTerm === 30 && liveRate && `Current rate: ${liveRate.toFixed(2)}%`}
                    {loanType === "Conventional" && loanTerm === 15 && rate15yr && `Current rate: ${rate15yr.toFixed(2)}%`}
                    {loanType === "FHA" && loanTerm === 30 && rateFHA && `Current rate: ${rateFHA.toFixed(2)}%`}
                    {loanType === "FHA" && loanTerm === 15 && rate15yr && `Current rate: ${(rate15yr - 0.25).toFixed(2)}%`}
                    {loanType === "VA" && loanTerm === 30 && rateVA && `Current rate: ${rateVA.toFixed(2)}%`}
                    {loanType === "VA" && loanTerm === 15 && rate15yr && `Current rate: ${(rate15yr - 0.375).toFixed(2)}%`}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-zinc-200 mb-2">
                    Loan Term
                  </label>
                  <select
                    value={loanTerm}
                    onChange={(e) => setLoanTerm(parseInt(e.target.value) as 15 | 30)}
                    className="w-full bg-zinc-950 border border-metallic-gold text-white px-4 py-4 text-lg rounded-lg focus:outline-none focus:border-metallic-gold focus:ring-2 focus:ring-[#d4af37]/50 transition-all shadow-inner"
                  >
                    <option value="30">30 Years</option>
                    <option value="15">15 Years</option>
                  </select>
                  <p className="text-xs text-zinc-400 mt-2">
                    {loanTerm === 15 && "15-year loans typically have lower rates but higher monthly payments"}
                    {loanTerm === 30 && "30-year loans have lower monthly payments but higher total interest"}
                  </p>
                </div>
                
              <button
                onClick={calculateSavings}
                disabled={!loanBalance || !currentRate || isNaN(parseFloat(loanBalance)) || isNaN(parseFloat(currentRate))}
                className="relative w-full bg-gradient-to-r from-primary via-primary to-emerald-500 hover:from-primary hover:via-emerald-500 hover:to-primary text-white py-5 rounded-xl text-xl font-bold flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(47,169,159,0.5)] hover:shadow-[0_0_40px_rgba(47,169,159,0.7)] transition-all duration-300 disabled:bg-zinc-700 disabled:cursor-not-allowed disabled:animate-none disabled:opacity-50 disabled:shadow-none overflow-hidden group cursor-pointer z-10"
                role="button"
                aria-label="Calculate my savings"
              >
                  <span className="relative z-10 flex items-center gap-3">
                    Show Me My Savings 
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/25 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                </button>
              </div>
              
              <div className="flex flex-col justify-center bg-zinc-950 border border-primary/30 rounded-xl p-6 relative overflow-hidden shadow-[0_0_30px_rgba(47,169,159,0.1)]">
                {/* Background Image */}
                <div className="absolute inset-0 opacity-5">
                  <Image
                    src="/images/trust/IMG_6094.webp"
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
                <div className="relative z-10">
                  <div className="space-y-4 text-zinc-200 mb-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <p className="text-sm">No commitment required</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <p className="text-sm">No credit check</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <p className="text-sm">Your information stays private</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <p className="text-sm">Results in 60 seconds</p>
                    </div>
                  </div>
                  
                  {/* Disclaimers */}
                  <div className="pt-6 border-t border-metallic-gold">
                    <div className="flex items-start gap-2 mb-3">
                      <Info className="w-4 h-4 text-zinc-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs font-semibold text-zinc-300 uppercase tracking-wide">Calculator Disclosures</p>
                    </div>
                    <div className="space-y-2 text-[10px] text-zinc-300 leading-tight">
                      <p>
                        <strong>What This Calculator Shows:</strong> This calculator estimates potential monthly payment savings based on principal and interest (P&I) only. It compares your current mortgage payment to a potential new payment using current market rates.
                      </p>
                      <p>
                        <strong>Not Included:</strong> Property taxes, homeowners insurance, HOA fees, mortgage insurance (PMI/MIP), and other escrow items are not included in these calculations (NAP - Not Applicable to this estimate).
                      </p>
                      <p>
                        <strong>Rate Qualification:</strong> Actual rates depend on credit score, loan-to-value ratio (LTV), property type, debt-to-income ratio, loan amount, and other underwriting factors. Rates shown are estimates and subject to credit approval.
                      </p>
                      <p>
                        <strong>For Informational Purposes:</strong> This calculator provides estimates only and does not constitute a loan commitment or guarantee of rates or terms. Actual savings may vary. Contact us for a personalized rate quote based on your specific situation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "capture" && results) {
    return (
      <section className="relative min-h-screen flex items-center justify-center bg-zinc-950 text-white py-20 px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-900 to-black" />
        
        <div className="relative z-10 w-full max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-block px-5 py-4 bg-zinc-950/80 border border-zinc-800 shadow-xl">
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white leading-tight">
                You Could Save <span className="text-primary">{formatCurrency(results.monthlySavings)}</span>/Month
              </h2>
              <p className="text-base text-zinc-100">
                Enter your info below to see your complete savings breakdown
              </p>
            </div>
          </div>
          
          <div className="bg-zinc-900 border border-metallic-gold p-8 md:p-10 rounded-lg shadow-2xl">
            <div className="space-y-5">
              <div>
                <label htmlFor="calc-name" className="block text-sm font-medium text-zinc-300 mb-2">Name</label>
                <input
                  id="calc-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black border border-metallic-gold text-white px-4 py-3 text-lg rounded focus:outline-none focus:border-metallic-gold transition-colors"
                />
              </div>
              
              <div>
                <label htmlFor="calc-email" className="block text-sm font-medium text-zinc-300 mb-2">Email</label>
                <input
                  id="calc-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black border border-metallic-gold text-white px-4 py-3 text-lg rounded focus:outline-none focus:border-metallic-gold transition-colors"
                />
              </div>
              
              <div>
                <label htmlFor="calc-phone" className="block text-sm font-medium text-zinc-300 mb-2">Phone</label>
                <input
                  id="calc-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="(949) 555-1234"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-black border border-metallic-gold text-white px-4 py-3 text-lg rounded focus:outline-none focus:border-metallic-gold transition-colors"
                />
              </div>
              
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleLeadCapture();
                }}
                disabled={loading || !results}
                className="w-full bg-primary hover:bg-primary/90 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white py-4 rounded-lg text-xl font-bold transition-colors cursor-pointer z-10 relative"
                role="button"
                aria-label="See my full savings breakdown"
              >
                {loading ? 'Processing...' : 'See My Full Savings Breakdown →'}
              </button>
              {!loading && (!email || !phone) ? (
                <p className="text-xs text-zinc-300 text-center">
                  Enter your email and phone to continue.
                </p>
              ) : null}
              {submitError ? (
                <p className="text-sm text-red-400 text-center">{submitError}</p>
              ) : null}
            </div>
            
            <p className="text-xs text-zinc-500 text-center mt-6">
              We'll email you a detailed breakdown. Your info is never shared.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (step === "results" && results) {
    return (
      <section className="relative min-h-screen flex items-center justify-center bg-zinc-950 text-white py-20 px-6 overflow-hidden" data-calculator-section>
        <ConfettiAnimation />
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-black to-zinc-950 z-0" />

        <div className="relative z-30 w-full max-w-6xl mx-auto bg-zinc-900 border border-zinc-700 rounded-3xl shadow-2xl p-8 md:p-12 lg:p-16">
          <div className="text-center mb-16">
            <h1 className="text-3xl md:text-4xl font-bold mb-8 text-primary drop-shadow-[0_2px_10px_rgba(47,169,159,0.3)]">
              Congratulations!
            </h1>
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-white leading-tight">
              You Could Save <span className="text-primary font-extrabold">{formatCurrency(results.monthlySavings)}</span>/Month
            </h2>
            <p className="text-lg md:text-xl text-zinc-300 font-medium">
              That's <strong className="text-white font-bold">{formatCurrency(results.yearlySavings)}</strong> back in your pocket every year
            </p>
          </div>


          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-red-950/30 border-4 border-red-500/60 p-8 rounded-2xl shadow-lg">
              <p className="text-red-200 text-sm mb-4 uppercase tracking-wider font-bold">Current Payment</p>
              <p className="text-3xl md:text-4xl font-bold text-red-200">
                {formatCurrency(results.currentPayment)}
              </p>
            </div>
            <div className="bg-emerald-950/25 border-4 border-primary p-8 rounded-2xl shadow-lg">
              <p className="text-primary text-sm mb-4 uppercase tracking-wider font-bold">New Payment @ {results.newRate.toFixed(2)}% ({loanType}, {loanTerm}yr)</p>
              <p className="text-3xl md:text-4xl font-bold text-primary">
                {formatCurrency(results.newPayment)}
              </p>
            </div>
          </div>


          <div className="bg-gradient-to-br from-primary/20 via-zinc-950 to-emerald-950/30 border-4 border-primary p-10 rounded-2xl mb-12 text-center shadow-xl">
            <p className="text-zinc-100 text-base md:text-lg mb-6 uppercase tracking-wider font-bold">Total Interest Savings ({loanTerm} years)</p>
            <p className="text-4xl md:text-5xl font-extrabold text-primary mb-10">
              {formatCurrency(results.totalSavings)}
            </p>
            <div className="grid md:grid-cols-3 gap-6 mt-8">
              <div className="bg-zinc-900 rounded-xl p-6 border-2 border-primary/30 shadow-md">
                <p className="text-zinc-300 text-xs md:text-sm mb-3 uppercase tracking-wider font-bold">Monthly Savings</p>
                <p className="text-2xl md:text-3xl font-bold text-white">{formatCurrency(results.monthlySavings)}</p>
              </div>
              <div className="bg-zinc-900 rounded-xl p-6 border-2 border-primary/30 shadow-md">
                <p className="text-zinc-300 text-xs md:text-sm mb-3 uppercase tracking-wider font-bold">Yearly Savings</p>
                <p className="text-2xl md:text-3xl font-bold text-white">{formatCurrency(results.yearlySavings)}</p>
              </div>
              <div className="bg-zinc-900 rounded-xl p-6 border-2 border-primary/30 shadow-md">
                <p className="text-zinc-300 text-xs md:text-sm mb-3 uppercase tracking-wider font-bold">New Rate</p>
                <p className="text-2xl md:text-3xl font-bold text-primary">{results.newRate.toFixed(2)}%</p>
              </div>
            </div>
          </div>


          <div className="flex flex-col items-center gap-6 justify-center mb-10">
            <a
              href="/apply"
              className="btn-luxury inline-flex items-center justify-center gap-3 px-12 py-6 text-2xl font-bold rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all"
              role="button"
              aria-label="Get My Quote"
            >
              Get My Quote <ArrowRight className="w-7 h-7" />
            </a>
            <a
              href="/contact"
              className="text-base text-zinc-300 hover:text-primary transition-colors font-semibold underline"
            >
              Talk to Enzo
            </a>
            <p className="text-zinc-400 text-base">Personalized • No obligation</p>
          </div>

          <p className="text-center text-primary text-base mb-8 font-semibold">
            ✓ Check your email - we just sent your detailed breakdown
          </p>

          {/* Disclaimer */}
          <div className="bg-zinc-950 border-2 border-zinc-700 rounded-xl p-6 max-w-4xl mx-auto">
            <p className="text-xs text-zinc-300 leading-relaxed">
              *Subject to credit approval. Rates based on recent market data (January 2026, following federal mortgage rate reduction initiatives) and may vary. Actual rate depends on credit score, loan-to-value ratio, property type, and other factors. This calculator provides estimates for informational purposes only and does not constitute a commitment to lend.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return null;
}
