import FinancialIntelligence from "@/components/FinancialIntelligence";

// Overview page wraps the existing FinancialIntelligence hub widget.
// Backed by hub-api /intelligence/financial (Stripe).

export default function FinanceOverview() {
  return <FinancialIntelligence />;
}
