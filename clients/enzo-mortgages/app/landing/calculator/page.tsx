import type { Metadata } from "next";
import RefinanceLeadCalculator from "@/app/components/RefinanceLeadCalculator";

export const metadata: Metadata = {
  title: "Free Mortgage Savings Calculator | Enzo Maldini",
  description: "Find out how much you could save on your mortgage in 60 seconds. Most Orange County homeowners are overpaying $300-$800/month. No commitment required.",
};

export default function CalculatorLandingPage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      <RefinanceLeadCalculator source="calculator_refinance_landing_page" />
    </main>
  );
}
