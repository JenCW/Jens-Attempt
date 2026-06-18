"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Calculator, DollarSign, Percent, Home, TrendingUp, RefreshCw, Shield, Info } from "lucide-react";
import {
  calculateMaxAffordableHomePrice,
  calculateMaxHousingPayment,
  calculateMonthlyPrincipalAndInterest,
  calculateTotalMonthlyPayment,
} from "@/app/lib/mortgageCalculations";

interface RateData {
  conventional30?: number;
  fha30?: number;
  va30?: number;
  jumbo30?: number;
  timestamp?: string;
  disclaimer?: string;
  // Calculated fields
  rate30yr?: number; // Alias for conventional30
  rate15yr?: number; // Calculated: conventional30 - 0.75
  source?: string; // Set to "FRED" or "estimate"
  lastUpdated?: string; // From timestamp
}

interface MortgageCalculatorProps {
  defaultTab?: "payment" | "affordability" | "refinance";
}

export default function MortgageCalculator({ defaultTab = "payment" }: MortgageCalculatorProps = {}) {
  const [activeTab, setActiveTab] = useState<"payment" | "affordability" | "refinance">(defaultTab);
  const [homePrice, setHomePrice] = useState(500000);
  const [downPayment, setDownPayment] = useState(100000);
  const [interestRate, setInterestRate] = useState(6.5);
  const [loanTerm, setLoanTerm] = useState(30);
  const [income, setIncome] = useState(150000);
  const [monthlyDebt, setMonthlyDebt] = useState(500);
  const [currentRate, setCurrentRate] = useState(7.5);
  const [newRate, setNewRate] = useState(6.0);
  const [loanBalance, setLoanBalance] = useState(400000);
  const [propertyTax, setPropertyTax] = useState(1.1);
  const [homeInsurance, setHomeInsurance] = useState(1200);
  const [hoaMonthly, setHoaMonthly] = useState(0);
  const [liveRates, setLiveRates] = useState<RateData | null>(null);
  const [loadingRates, setLoadingRates] = useState(true);
  const [isInterestRateUserEdited, setIsInterestRateUserEdited] = useState(false);
  const [isNewRateUserEdited, setIsNewRateUserEdited] = useState(false);

  useEffect(() => {
    fetchLiveRates();
  }, []);

  useEffect(() => {
    if (!liveRates) return;
    if (!isInterestRateUserEdited) {
      const suggestedPurchaseRate = loanTerm === 15 ? (liveRates.rate15yr ?? interestRate) : (liveRates.rate30yr ?? interestRate);
      if (Number.isFinite(suggestedPurchaseRate)) {
        setInterestRate(suggestedPurchaseRate);
      }
    }
    if (!isNewRateUserEdited) {
      const suggestedRefiRate = loanTerm === 15 ? (liveRates.rate15yr ?? newRate) : (liveRates.rate30yr ?? newRate);
      if (Number.isFinite(suggestedRefiRate)) {
        setNewRate(suggestedRefiRate);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loanTerm, liveRates]);

  const fetchLiveRates = async () => {
    setLoadingRates(true);
    try {
      const response = await fetch("/api/rates");
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Validate API response structure (new field names: conventional30, fha30, va30, jumbo30)
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid API response: expected object');
      }

      // Map to expected structure with calculated fields
      const mappedData: RateData = {
        ...data,
        rate30yr: typeof data.conventional30 === 'number' ? data.conventional30 : undefined,
        rate15yr: typeof data.conventional30 === 'number' ? data.conventional30 - 0.75 : undefined, // Estimate 15yr
        source: data.timestamp ? "FRED" : "estimate",
        lastUpdated: data.timestamp || new Date().toISOString()
      };
      
      setLiveRates(mappedData);
      if (mappedData.rate30yr) {
        // Only auto-set rates if the user hasn't manually overridden them.
        if (!isInterestRateUserEdited) {
          setInterestRate(loanTerm === 15 ? (mappedData.rate15yr ?? mappedData.rate30yr) : mappedData.rate30yr);
        }
        if (!isNewRateUserEdited) {
          setNewRate(loanTerm === 15 ? (mappedData.rate15yr ?? mappedData.rate30yr) : mappedData.rate30yr);
        }
      } else {
        console.warn('API response missing conventional30 field, rates not updated');
      }
    } catch (error) {
      console.error("Failed to fetch live rates:", error);
      // Keep existing state on error (don't clear liveRates)
    } finally {
      setLoadingRates(false);
    }
  };

  const paymentBreakdown = calculateTotalMonthlyPayment({
    homePrice,
    downPayment,
    annualRatePercent: interestRate,
    termYears: loanTerm,
    annualPropertyTaxPercent: propertyTax,
    annualHomeInsurance: homeInsurance,
    monthlyHoa: hoaMonthly,
  });

  const maxHousingPayment = calculateMaxHousingPayment({
    annualIncome: income,
    monthlyDebt,
    maxDti: 0.43,
  });

  const maxAffordableHomePrice = calculateMaxAffordableHomePrice({
    annualIncome: income,
    monthlyDebt,
    downPaymentAvailable: downPayment,
    annualRatePercent: interestRate,
    termYears: loanTerm,
    annualPropertyTaxPercent: propertyTax,
    annualHomeInsurance: homeInsurance,
    monthlyHoa: hoaMonthly,
    maxDti: 0.43,
  });

  const refinanceCurrentPayment = calculateMonthlyPrincipalAndInterest({
    principal: loanBalance,
    annualRatePercent: currentRate,
    termYears: loanTerm,
  });

  const refinanceNewPayment = calculateMonthlyPrincipalAndInterest({
    principal: loanBalance,
    annualRatePercent: newRate,
    termYears: loanTerm,
  });

  const refinanceMonthlySavings = Math.max(0, refinanceCurrentPayment - refinanceNewPayment);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  };

  const tabs = [
    { id: "payment" as const, label: "Calculate My Payment", icon: Calculator, description: "Calculate your monthly mortgage payment" },
    { id: "affordability" as const, label: "Buying", icon: Home, description: "See how much home you can afford based on your income" },
    { id: "refinance" as const, label: "Refinancing", icon: TrendingUp, description: "Calculate your potential refinance savings" },
  ];

  return (
    <div className="w-full" data-testid="mortgage-calculator">
      {/* Live Rates Indicator */}
      {liveRates && (
        <div className="flex items-center justify-between mb-6 p-4 bg-zinc-800/50 border border-metallic-gold">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${liveRates.source === "estimate" ? "bg-yellow-500" : "bg-green-500"} animate-pulse`} />
              <span className="text-xs text-zinc-300 uppercase tracking-wide">
                {loadingRates ? "Loading rates..." : liveRates.source === "estimate" ? "Estimated Rates" : "Live Rates"}
              </span>
            </div>
            <span className="text-sm text-white font-medium">
              30-yr: {liveRates.rate30yr?.toFixed(2)}% | 15-yr: {liveRates.rate15yr?.toFixed(2)}%
            </span>
          </div>
          <button
            onClick={() => {
              setIsInterestRateUserEdited(false);
              setIsNewRateUserEdited(false);
              fetchLiveRates();
            }}
            disabled={loadingRates}
            className="p-2 hover:bg-zinc-700 transition-colors disabled:opacity-50"
            data-testid="button-refresh-rates"
          >
            <RefreshCw className={`w-4 h-4 text-zinc-300 ${loadingRates ? "animate-spin" : ""}`} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex gap-2 mb-4 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold uppercase tracking-wide transition-all duration-300 border-2 ${
                activeTab === tab.id
                  ? "bg-[#d4af37] text-zinc-900 border-[#d4af37] shadow-lg"
                  : "bg-zinc-800 text-zinc-300 border-zinc-600 hover:border-[#d4af37]/50 hover:text-white hover:scale-105 hover:shadow-md"
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
        {/* Active tab description */}
        {tabs.find(t => t.id === activeTab)?.description && (
          <p className="text-zinc-300 text-sm mb-4">
            {tabs.find(t => t.id === activeTab)?.description}
          </p>
        )}
      </div>

      {/* Monthly Payment Calculator */}
      {activeTab === "payment" && (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-3">
                Home Price: <span className="text-primary font-bold text-lg">${homePrice.toLocaleString()}</span>
              </label>
              <input
                type="range"
                min="0"
                max="10000000"
                step="10000"
                value={homePrice}
                onChange={(e) => setHomePrice(Number(e.target.value))}
                className="w-full h-3 appearance-none cursor-pointer slider-custom"
                data-testid="input-home-price-slider"
              />
              <div className="flex justify-between text-xs text-zinc-300 mt-2">
                <span>$0</span>
                <span>$10M+</span>
              </div>
              <input
                type="number"
                value={homePrice}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 0) setHomePrice(val);
                }}
                className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                placeholder="Enter exact amount"
                min="0"
                data-testid="input-home-price-exact"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-3">
                Down Payment: <span className="text-primary font-bold text-lg">${downPayment.toLocaleString()}</span>
              </label>
              <input
                type="range"
                min="0"
                max={homePrice || 10000000}
                step="10000"
                value={downPayment}
                onChange={(e) => setDownPayment(Number(e.target.value))}
                className="w-full h-3 appearance-none cursor-pointer slider-custom"
                data-testid="input-down-payment-slider"
              />
              <div className="flex justify-between text-xs text-zinc-300 mt-2">
                <span>$0</span>
                <span>${(homePrice || 10000000).toLocaleString()}</span>
              </div>
              <input
                type="number"
                value={downPayment}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 0 && val <= (homePrice || 10000000)) setDownPayment(val);
                }}
                className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                placeholder="Enter exact amount"
                min="0"
                max={homePrice || 10000000}
                data-testid="input-down-payment-exact"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-3">
                  Interest Rate: <span className="text-primary font-bold text-lg">{interestRate.toFixed(2)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) => {
                    setIsInterestRateUserEdited(true);
                    setInterestRate(Number(e.target.value));
                  }}
                  className="w-full h-3 appearance-none cursor-pointer slider-custom"
                  data-testid="input-interest-rate-slider"
                />
                <div className="flex justify-between text-xs text-zinc-300 mt-2">
                  <span>0%</span>
                  <span>20%</span>
                </div>
                <input
                  type="number"
                  value={interestRate}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 20) {
                      setIsInterestRateUserEdited(true);
                      setInterestRate(val);
                    }
                  }}
                  className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                  placeholder="Enter exact rate"
                  min="0"
                  max="20"
                  step="0.1"
                  data-testid="input-interest-rate-exact"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Loan Term</label>
                <select
                  value={loanTerm}
                  onChange={(e) => setLoanTerm(Number(e.target.value))}
                  className="w-full bg-zinc-800 border border-metallic-gold text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
                  data-testid="select-loan-term"
                >
                  <option value={15}>15 years</option>
                  <option value={20}>20 years</option>
                  <option value={30}>30 years</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Property Tax Rate (%)</label>
                <input
                  type="number"
                  value={propertyTax}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 5) setPropertyTax(val);
                  }}
                  className="w-full bg-zinc-800 border-2 border-primary text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
                  min="0"
                  max="5"
                  step="0.01"
                  data-testid="input-property-tax-rate"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Home Insurance (Annual)</label>
                <input
                  type="number"
                  value={homeInsurance}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0) setHomeInsurance(val);
                  }}
                  className="w-full bg-zinc-800 border-2 border-primary text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
                  min="0"
                  data-testid="input-home-insurance-annual"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">HOA (Monthly, optional)</label>
              <input
                type="number"
                value={hoaMonthly}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 0) setHoaMonthly(val);
                }}
                className="w-full bg-zinc-800 border-2 border-primary text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
                min="0"
                data-testid="input-hoa-monthly"
              />
            </div>
          </div>
          <div className="bg-zinc-800 border border-metallic-gold shadow-xl p-8 flex flex-col justify-center items-center text-center">
            <p className="text-zinc-300 text-sm uppercase tracking-wide mb-2">Estimated Monthly Payment</p>
            <p className="text-5xl font-bold text-white mb-4" data-testid="result-monthly-payment">
              {formatCurrency(paymentBreakdown.total)}
            </p>
            <p className="text-zinc-300 text-sm mb-6">Includes principal, interest, taxes, insurance, PMI (if applicable), and HOA (if entered).</p>
            <div className="text-sm text-zinc-200 space-y-1 bg-zinc-700/50 p-4 border border-metallic-gold w-full">
              <p>Loan Amount: {formatCurrency(Math.max(0, homePrice - downPayment))}</p>
              <p>Principal & Interest: {formatCurrency(paymentBreakdown.principalAndInterest)}</p>
              <p>Property Tax: {formatCurrency(paymentBreakdown.propertyTax)}</p>
              <p>Home Insurance: {formatCurrency(paymentBreakdown.homeInsurance)}</p>
              {paymentBreakdown.pmi > 0 ? <p>PMI (est.): {formatCurrency(paymentBreakdown.pmi)}</p> : null}
              {paymentBreakdown.hoa > 0 ? <p>HOA: {formatCurrency(paymentBreakdown.hoa)}</p> : null}
            </div>
          </div>
        </div>
      )}

      {/* How Much Can I Afford Calculator */}
      {activeTab === "affordability" && (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-3">
                Annual Household Income: <span className="text-primary font-bold">${income.toLocaleString()}</span>
              </label>
              <input
                type="range"
                min="0"
                max="5000000"
                step="10000"
                value={income}
                onChange={(e) => setIncome(Number(e.target.value))}
                className="w-full h-3 appearance-none cursor-pointer slider-custom"
                data-testid="input-income-slider"
              />
              <div className="flex justify-between text-xs text-zinc-300 mt-2">
                <span>$0</span>
                <span>$5M+</span>
              </div>
              <input
                type="number"
                value={income}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 0) setIncome(val);
                }}
                className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                placeholder="Enter exact amount"
                min="0"
                data-testid="input-income-exact"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-3">
                Monthly Debts: <span className="text-primary font-bold">${monthlyDebt.toLocaleString()}</span>
              </label>
              <input
                type="range"
                min="0"
                max="50000"
                step="100"
                value={monthlyDebt}
                onChange={(e) => setMonthlyDebt(Number(e.target.value))}
                className="w-full h-3 appearance-none cursor-pointer slider-custom"
                data-testid="input-monthly-debt-slider"
              />
              <div className="flex justify-between text-xs text-zinc-300 mt-2">
                <span>$0</span>
                <span>$50K+</span>
              </div>
              <input
                type="number"
                value={monthlyDebt}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 0) setMonthlyDebt(val);
                }}
                className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                placeholder="Enter exact amount"
                min="0"
                data-testid="input-monthly-debt-exact"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-3">
                Down Payment Available: <span className="text-primary font-bold">${downPayment.toLocaleString()}</span>
              </label>
              <input
                type="range"
                min="0"
                max="10000000"
                step="5000"
                value={downPayment}
                onChange={(e) => setDownPayment(Number(e.target.value))}
                className="w-full h-3 appearance-none cursor-pointer slider-custom"
                data-testid="input-affordability-down-slider"
              />
              <div className="flex justify-between text-xs text-zinc-300 mt-2">
                <span>$0</span>
                <span>$10M+</span>
              </div>
              <input
                type="number"
                value={downPayment}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 0) setDownPayment(val);
                }}
                className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                placeholder="Enter exact amount"
                min="0"
                data-testid="input-affordability-down-exact"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Interest Rate: {interestRate.toFixed(2)}%
              </label>
              <div className="relative">
                <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) => {
                    setIsInterestRateUserEdited(true);
                    setInterestRate(Number(e.target.value));
                  }}
                  className="w-full h-3 appearance-none cursor-pointer slider-custom"
                />
                <div className="flex justify-between text-xs text-zinc-300 mt-1">
                  <span>0%</span>
                  <span>20%</span>
                </div>
                <input
                  type="number"
                  value={interestRate}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 20) {
                      setIsInterestRateUserEdited(true);
                      setInterestRate(val);
                    }
                  }}
                  className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                  placeholder="Enter exact rate"
                  min="0"
                  max="20"
                  step="0.1"
                />
              </div>
            </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Loan Term</label>
                <select
                  value={loanTerm}
                  onChange={(e) => setLoanTerm(Number(e.target.value))}
                  className="w-full bg-zinc-800 border border-metallic-gold text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
                >
                  <option value={30}>30 years</option>
                  <option value={20}>20 years</option>
                  <option value={15}>15 years</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Property Tax Rate (%)</label>
                <input
                  type="number"
                  value={propertyTax}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 5) setPropertyTax(val);
                  }}
                  className="w-full bg-zinc-800 border-2 border-primary text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
                  min="0"
                  max="5"
                  step="0.01"
                  data-testid="input-affordability-property-tax-rate"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Home Insurance (Annual)</label>
                <input
                  type="number"
                  value={homeInsurance}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0) setHomeInsurance(val);
                  }}
                  className="w-full bg-zinc-800 border-2 border-primary text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
                  min="0"
                  data-testid="input-affordability-home-insurance-annual"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">HOA (Monthly, optional)</label>
              <input
                type="number"
                value={hoaMonthly}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 0) setHoaMonthly(val);
                }}
                className="w-full bg-zinc-800 border-2 border-primary text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
                min="0"
                data-testid="input-affordability-hoa-monthly"
              />
            </div>
          </div>
          <div className="bg-zinc-800 border border-metallic-gold shadow-xl p-8 flex flex-col justify-center items-center text-center">
            <p className="text-zinc-300 text-sm uppercase tracking-wide mb-2">You Could Afford Up To</p>
            <p className="text-5xl font-bold text-white mb-4" data-testid="result-affordability">
              {formatCurrency(maxAffordableHomePrice)}
            </p>
            <p className="text-zinc-300 text-sm mb-4">Based on 43% total debt-to-income ratio (includes estimated taxes/insurance/PMI/HOA)</p>
            <div className="text-sm text-zinc-200 space-y-1 bg-zinc-700/50 p-4 border border-metallic-gold w-full mb-4">
              <p>Max Housing Payment: {formatCurrency(maxHousingPayment)}</p>
              <p>Current DTI: {((monthlyDebt / (income / 12)) * 100).toFixed(1)}%</p>
              <p>Assumptions: {propertyTax.toFixed(2)}% taxes • {formatCurrency(homeInsurance / 12)}/mo ins • {hoaMonthly > 0 ? `${formatCurrency(hoaMonthly)}/mo HOA` : "No HOA"}</p>
            </div>
            <div className="bg-primary/10 border border-metallic-gold p-4 rounded w-full">
              <p className="text-primary text-xs font-semibold mb-1">💡 Rent vs. Buy Comparison</p>
              <p className="text-zinc-300 text-xs">
                Compare this monthly payment to your current rent. If your rent is close to or higher than this payment, buying may make financial sense.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Refinance Savings Calculator */}
      {activeTab === "refinance" && (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-3">
                Current Loan Balance: <span className="text-primary font-bold text-lg">${loanBalance.toLocaleString()}</span>
              </label>
              <input
                type="range"
                min="0"
                max="10000000"
                step="10000"
                value={loanBalance}
                onChange={(e) => setLoanBalance(Number(e.target.value))}
                className="w-full h-3 appearance-none cursor-pointer slider-custom"
                data-testid="input-loan-balance-slider"
              />
              <div className="flex justify-between text-xs text-zinc-300 mt-2">
                <span>$0</span>
                <span>$10M+</span>
              </div>
              <input
                type="number"
                value={loanBalance}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 0) setLoanBalance(val);
                }}
                className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                placeholder="Enter exact amount"
                min="0"
                data-testid="input-loan-balance-exact"
              />
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-3">
                  Current Rate: <span className="text-primary font-bold text-lg">{currentRate.toFixed(2)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.1"
                  value={currentRate}
                  onChange={(e) => setCurrentRate(Number(e.target.value))}
                  className="w-full h-3 appearance-none cursor-pointer slider-custom"
                  data-testid="input-current-rate-slider"
                />
                <div className="flex justify-between text-xs text-zinc-300 mt-2">
                  <span>0%</span>
                  <span>20%</span>
                </div>
                <input
                  type="number"
                  value={currentRate}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 20) setCurrentRate(val);
                  }}
                  className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                  placeholder="Enter exact rate"
                  min="0"
                  max="20"
                  step="0.1"
                  data-testid="input-current-rate-exact"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-3">
                  New Rate: <span className="text-primary font-bold text-lg">{newRate.toFixed(2)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.1"
                  value={newRate}
                  onChange={(e) => {
                    setIsNewRateUserEdited(true);
                    setNewRate(Number(e.target.value));
                  }}
                  className="w-full h-3 appearance-none cursor-pointer slider-custom"
                  data-testid="input-new-rate-slider"
                />
                <div className="flex justify-between text-xs text-zinc-300 mt-2">
                  <span>0%</span>
                  <span>20%</span>
                </div>
                <input
                  type="number"
                  value={newRate}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 20) {
                      setIsNewRateUserEdited(true);
                      setNewRate(val);
                    }
                  }}
                  className="w-full mt-3 bg-zinc-800 border-2 border-primary text-white px-4 py-2 focus:outline-none focus:border-metallic-gold transition-colors"
                  placeholder="Enter exact rate"
                  min="0"
                  max="20"
                  step="0.1"
                  data-testid="input-new-rate-exact"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Loan Term</label>
              <select
                value={loanTerm}
                onChange={(e) => setLoanTerm(Number(e.target.value))}
                className="w-full bg-zinc-800 border border-metallic-gold text-white px-4 py-3 focus:outline-none focus:border-metallic-gold transition-colors"
              >
                <option value={30}>30 years</option>
                <option value={20}>20 years</option>
                <option value={15}>15 years</option>
              </select>
            </div>
          </div>
          <div className="bg-zinc-800 border border-metallic-gold shadow-xl p-8 flex flex-col justify-center items-center text-center">
            <p className="text-zinc-300 text-sm uppercase tracking-wide mb-2">Monthly Savings</p>
            <p className="text-5xl font-bold text-white mb-4" data-testid="result-refinance">
              {formatCurrency(refinanceMonthlySavings)}
            </p>
            <p className="text-zinc-300 text-sm mb-4">Per month with refinancing</p>
            <p className="text-2xl font-bold text-primary bg-zinc-700/50 px-4 py-2 border border-metallic-gold">
              {formatCurrency(refinanceMonthlySavings * 12)}/year
            </p>
            <div className="text-sm text-zinc-200 space-y-1 bg-zinc-700/50 p-4 border border-metallic-gold w-full mt-6">
              <p>Current P&I: {formatCurrency(refinanceCurrentPayment)}</p>
              <p>New P&I: {formatCurrency(refinanceNewPayment)}</p>
              <p>Term: {loanTerm} years</p>
            </div>
          </div>
        </div>
      )}

      {/* Disclosures */}
      <div className="mt-8 mb-6 bg-zinc-800/50 border border-zinc-700 rounded-lg p-4 relative z-20">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <h4 className="text-sm font-semibold text-white">Important Disclosures</h4>
            <div className="text-xs text-zinc-300 space-y-1.5 leading-relaxed">
              <p>
                <strong className="text-zinc-200">Rates Subject to Change:</strong> The rates and calculations shown are estimates based on current market conditions and are subject to change without notice. Your actual rate, payment, and loan terms may vary based on credit score, loan-to-value ratio, property type, loan amount, and other factors.
              </p>
              <p>
                <strong className="text-zinc-200">Not a Loan Commitment:</strong> These calculations are for informational purposes only and do not constitute a loan commitment, pre-qualification, or pre-approval. All loan programs, rates, and terms are subject to credit approval and property appraisal.
              </p>
              <p>
                <strong className="text-zinc-200">Additional Costs:</strong> Monthly payment estimates shown may not include property taxes, homeowners insurance, HOA fees, PMI (Private Mortgage Insurance), or other costs that may be required. Your actual monthly payment may be higher.
              </p>
              <p>
                <strong className="text-zinc-200">Consult a Professional:</strong> For accurate, personalized rate quotes and loan terms, please contact us directly. NMLS #1984772 | E Mortgage Capital, Inc. NMLS #1416824 | Equal Housing Lender
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Button at Bottom - Show after user has interacted with calculator */}
      <div className="mt-6 flex flex-col items-center justify-center gap-2 relative z-20">
        <Link
          href="/apply"
          className="btn-luxury inline-flex items-center justify-center px-8 py-4 text-base uppercase tracking-wide shadow-[0_0_20px_rgba(47,169,159,0.25)] cursor-pointer relative z-20"
          data-testid="button-see-real-numbers"
          role="button"
          aria-label="Get My Quote"
        >
          Get My Quote
        </Link>
        <p className="text-zinc-300 text-xs relative z-20">Personalized • No obligation</p>
      </div>
    </div>
  );
}
