import {
  calculateMaxAffordableHomePrice,
  calculateMaxHousingPayment,
  calculateMonthlyPrincipalAndInterest,
  calculateTotalMonthlyPayment,
} from "../mortgageCalculations";

describe("mortgageCalculations", () => {
  describe("calculateMonthlyPrincipalAndInterest", () => {
    it("calculates standard amortized payment (approx)", () => {
      const payment = calculateMonthlyPrincipalAndInterest({
        principal: 400_000,
        annualRatePercent: 7.5,
        termYears: 30,
      });

      // Rough check: ~2797 for 400k @ 7.5% 30yr
      expect(payment).toBeGreaterThan(2500);
      expect(payment).toBeLessThan(3200);
    });

    it("handles 0% rate without NaN", () => {
      const payment = calculateMonthlyPrincipalAndInterest({
        principal: 120_000,
        annualRatePercent: 0,
        termYears: 30,
      });

      expect(payment).toBeCloseTo(120_000 / (30 * 12), 6);
    });
  });

  describe("calculateTotalMonthlyPayment", () => {
    it("returns a breakdown that sums to total", () => {
      const breakdown = calculateTotalMonthlyPayment({
        homePrice: 500_000,
        downPayment: 100_000,
        annualRatePercent: 6.5,
        termYears: 30,
        annualPropertyTaxPercent: 1.1,
        annualHomeInsurance: 1200,
        monthlyHoa: 150,
      });

      const sum = breakdown.principalAndInterest + breakdown.propertyTax + breakdown.homeInsurance + breakdown.pmi + breakdown.hoa;
      expect(breakdown.total).toBeCloseTo(sum, 6);
      expect(breakdown.total).toBeGreaterThan(0);
    });
  });

  describe("calculateMaxAffordableHomePrice", () => {
    it("returns a home price whose payment fits max housing budget", () => {
      const annualIncome = 150_000;
      const monthlyDebt = 500;
      const downPaymentAvailable = 100_000;
      const annualRatePercent = 6.5;
      const termYears = 30;
      const annualPropertyTaxPercent = 1.1;
      const annualHomeInsurance = 1200;
      const monthlyHoa = 0;

      const maxHousingPayment = calculateMaxHousingPayment({
        annualIncome,
        monthlyDebt,
        maxDti: 0.43,
      });

      const homePrice = calculateMaxAffordableHomePrice({
        annualIncome,
        monthlyDebt,
        downPaymentAvailable,
        annualRatePercent,
        termYears,
        annualPropertyTaxPercent,
        annualHomeInsurance,
        monthlyHoa,
        maxDti: 0.43,
      });

      expect(homePrice).toBeGreaterThanOrEqual(downPaymentAvailable);
      expect(homePrice).toBeLessThanOrEqual(10_000_000);

      const breakdown = calculateTotalMonthlyPayment({
        homePrice,
        downPayment: Math.min(downPaymentAvailable, homePrice),
        annualRatePercent,
        termYears,
        annualPropertyTaxPercent,
        annualHomeInsurance,
        monthlyHoa,
      });

      // It should fit, allowing a small rounding/iteration tolerance
      expect(breakdown.total).toBeLessThanOrEqual(maxHousingPayment + 5);
    });
  });
});

