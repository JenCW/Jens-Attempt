"use client";

import { useState, useEffect } from "react";
import { TrendingDown, TrendingUp, Info, RefreshCw } from "lucide-react";
import Link from "next/link";

interface RateData {
  conventional30: number;
  fha30: number;
  va30: number;
  jumbo30: number;
  conventional30APR?: number;
  conventional30Points?: number;
  fha30APR?: number;
  fha30Points?: number;
  va30APR?: number;
  va30Points?: number;
  jumbo30APR?: number;
  jumbo30Points?: number;
  timestamp: string;
  source?: string;
}

interface RateRow {
  loanType: string;
  rate: number;
  apr: number;
  points: number;
  minCredit: string;
  maxLoan: string;
  downPayment: string;
}

export default function DeepRateTable() {
  const [rates, setRates] = useState<RateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCredit, setSelectedCredit] = useState<"excellent" | "good" | "fair" | "all">("all");

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/rates");
      if (!response.ok) throw new Error("Failed to fetch rates");
      const data = await response.json();
      setRates(data);
    } catch (error) {
      console.error("Error fetching rates:", error);
    } finally {
      setLoading(false);
    }
  };

  const getPersonalizedRate = (baseRate: number, creditScore: string) => {
    let adjustment = 0;
    switch (creditScore) {
      case "excellent":
        adjustment = -0.25;
        break;
      case "good":
        adjustment = 0;
        break;
      case "fair":
        adjustment = 0.5;
        break;
      default:
        adjustment = 0;
    }
    return baseRate + adjustment;
  };

  const rateTable: RateRow[] = rates
    ? [
        {
          loanType: "Conventional 30-Year",
          rate: selectedCredit === "all" ? rates.conventional30 : getPersonalizedRate(rates.conventional30, selectedCredit),
          apr: rates.conventional30APR || rates.conventional30 + 0.35,
          points: rates.conventional30Points || 0.5,
          minCredit: "620",
          maxLoan: "$766,550",
          downPayment: "3-20%",
        },
        {
          loanType: "FHA 30-Year",
          rate: selectedCredit === "all" ? rates.fha30 : getPersonalizedRate(rates.fha30, selectedCredit),
          apr: rates.fha30APR || rates.fha30 + 0.35,
          points: rates.fha30Points || 0.5,
          minCredit: "580",
          maxLoan: "$766,550",
          downPayment: "3.5%",
        },
        {
          loanType: "VA 30-Year",
          rate: selectedCredit === "all" ? rates.va30 : getPersonalizedRate(rates.va30, selectedCredit),
          apr: rates.va30APR || rates.va30 + 0.35,
          points: rates.va30Points || 0.5,
          minCredit: "620",
          maxLoan: "No Limit",
          downPayment: "0%",
        },
        {
          loanType: "Jumbo 30-Year",
          rate: selectedCredit === "all" ? rates.jumbo30 : getPersonalizedRate(rates.jumbo30, selectedCredit),
          apr: rates.jumbo30APR || rates.jumbo30 + 0.35,
          points: rates.jumbo30Points || 0.5,
          minCredit: "700",
          maxLoan: "No Limit",
          downPayment: "10-20%",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">Complete Rate Table</h3>
          <p className="text-zinc-400 text-sm">Personalize rates by credit score</p>
        </div>
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <select
            value={selectedCredit}
            onChange={(e) => setSelectedCredit(e.target.value as any)}
            className="bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:border-primary focus:outline-none"
          >
            <option value="all">All Credit Scores</option>
            <option value="excellent">Excellent (740+)</option>
            <option value="good">Good (680-739)</option>
            <option value="fair">Fair (620-679)</option>
          </select>
          <button
            onClick={fetchRates}
            className="p-2 hover:bg-zinc-800 rounded transition-colors"
            title="Refresh rates"
          >
            <RefreshCw className="w-5 h-5 text-zinc-400" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-700">
              <th className="text-left py-4 px-4 text-zinc-300 font-semibold text-sm uppercase tracking-wide">Loan Type</th>
              <th className="text-right py-4 px-4 text-zinc-300 font-semibold text-sm uppercase tracking-wide">Rate</th>
              <th className="text-right py-4 px-4 text-zinc-300 font-semibold text-sm uppercase tracking-wide">APR</th>
              <th className="text-right py-4 px-4 text-zinc-300 font-semibold text-sm uppercase tracking-wide">Points</th>
              <th className="text-right py-4 px-4 text-zinc-300 font-semibold text-sm uppercase tracking-wide">Min Credit</th>
              <th className="text-right py-4 px-4 text-zinc-300 font-semibold text-sm uppercase tracking-wide">Max Loan</th>
              <th className="text-right py-4 px-4 text-zinc-300 font-semibold text-sm uppercase tracking-wide">Down Payment</th>
            </tr>
          </thead>
          <tbody>
            {rateTable.map((row, i) => (
              <tr key={i} className="border-b border-zinc-800 hover:bg-zinc-800/50 transition-colors">
                <td className="py-4 px-4 text-white font-medium">{row.loanType}</td>
                <td className="py-4 px-4 text-right">
                  <span className="text-primary font-bold text-lg">{row.rate.toFixed(2)}%</span>
                </td>
                <td className="py-4 px-4 text-right text-zinc-300">{row.apr.toFixed(2)}%</td>
                <td className="py-4 px-4 text-right text-zinc-300">{row.points}</td>
                <td className="py-4 px-4 text-right text-zinc-300">{row.minCredit}+</td>
                <td className="py-4 px-4 text-right text-zinc-300">{row.maxLoan}</td>
                <td className="py-4 px-4 text-right text-zinc-300">{row.downPayment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 p-4 bg-zinc-800/50 border border-zinc-700 rounded-lg">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="text-zinc-400 text-sm">
            <p className="mb-2">
              <strong className="text-white">Rates shown are estimates</strong> and may vary based on credit score, loan-to-value ratio, property type, and market conditions.
            </p>
            <p>
              {selectedCredit !== "all" && (
                <>
                  Rates personalized for <strong className="text-white">
                    {selectedCredit === "excellent" ? "Excellent (740+)" : selectedCredit === "good" ? "Good (680-739)" : "Fair (620-679)"}
                  </strong> credit scores.{" "}
                </>
              )}
              <Link href="/contact" className="text-primary hover:underline">
                Get your personalized rate quote
              </Link>{" "}
              or call <Link href="tel:+19495220606" className="text-primary hover:underline">(949) 522-0606</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
