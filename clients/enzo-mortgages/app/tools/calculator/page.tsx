import type { Metadata } from "next";
import CalculatorClient from "./CalculatorClientWrapper";

export const metadata: Metadata = {
  title: "Free Mortgage Calculator | Monthly Payment, Affordability & Refinance Savings | Orange County",
  description: "Free mortgage calculators for Orange County, CA. Calculate monthly payment, see how much home you can afford, or estimate refinance savings. Get instant results with live rates. No signup required.",
  keywords: [
    "mortgage calculator Orange County",
    "home affordability calculator",
    "refinance calculator",
    "monthly payment calculator",
    "mortgage payment calculator California",
    "how much home can I afford",
    "refinance savings calculator",
  ],
  openGraph: {
    title: "Free Mortgage Calculator | Enzo Maldini",
    description: "Calculate monthly payment, affordability, and refinance savings with our free mortgage calculators. Get instant results with live rates.",
  },
};

export default function CalculatorPage() {
  return <CalculatorClient />;
}
