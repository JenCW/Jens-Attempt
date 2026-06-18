export type MortgagePaymentBreakdown = {
  principalAndInterest: number;
  propertyTax: number;
  homeInsurance: number;
  pmi: number;
  hoa: number;
  total: number;
};

export function calculateMonthlyPrincipalAndInterest(params: {
  principal: number;
  annualRatePercent: number;
  termYears: number;
}): number {
  const { principal, annualRatePercent, termYears } = params;

  if (!Number.isFinite(principal) || principal <= 0) return 0;
  if (!Number.isFinite(termYears) || termYears <= 0) return 0;

  const numPayments = termYears * 12;
  const monthlyRate = annualRatePercent / 100 / 12;

  // Handle 0% interest gracefully
  if (!Number.isFinite(monthlyRate) || monthlyRate <= 0) {
    return principal / numPayments;
  }

  const pow = Math.pow(1 + monthlyRate, numPayments);
  const payment = principal * ((monthlyRate * pow) / (pow - 1));
  return Number.isFinite(payment) ? payment : 0;
}

export function calculateMonthlyPropertyTax(params: {
  homePrice: number;
  annualPropertyTaxPercent: number;
}): number {
  const { homePrice, annualPropertyTaxPercent } = params;
  if (!Number.isFinite(homePrice) || homePrice <= 0) return 0;
  if (!Number.isFinite(annualPropertyTaxPercent) || annualPropertyTaxPercent <= 0) return 0;
  return (homePrice * (annualPropertyTaxPercent / 100)) / 12;
}

export function calculateMonthlyHomeInsurance(params: { annualHomeInsurance: number }): number {
  const { annualHomeInsurance } = params;
  if (!Number.isFinite(annualHomeInsurance) || annualHomeInsurance <= 0) return 0;
  return annualHomeInsurance / 12;
}

export function calculateEstimatedMonthlyPMI(params: {
  homePrice: number;
  downPayment: number;
  annualPmiRatePercent?: number; // default 0.50%
}): number {
  const { homePrice, downPayment, annualPmiRatePercent = 0.5 } = params;

  if (!Number.isFinite(homePrice) || homePrice <= 0) return 0;
  if (!Number.isFinite(downPayment) || downPayment < 0) return 0;
  if (!Number.isFinite(annualPmiRatePercent) || annualPmiRatePercent <= 0) return 0;

  const downPaymentPct = downPayment / homePrice;
  if (downPaymentPct >= 0.2) return 0;

  const loanAmount = Math.max(0, homePrice - downPayment);
  return (loanAmount * (annualPmiRatePercent / 100)) / 12;
}

export function calculateTotalMonthlyPayment(params: {
  homePrice: number;
  downPayment: number;
  annualRatePercent: number;
  termYears: number;
  annualPropertyTaxPercent: number;
  annualHomeInsurance: number;
  monthlyHoa?: number;
  annualPmiRatePercent?: number;
}): MortgagePaymentBreakdown {
  const {
    homePrice,
    downPayment,
    annualRatePercent,
    termYears,
    annualPropertyTaxPercent,
    annualHomeInsurance,
    monthlyHoa = 0,
    annualPmiRatePercent,
  } = params;

  const principal = Math.max(0, homePrice - downPayment);

  const principalAndInterest = calculateMonthlyPrincipalAndInterest({
    principal,
    annualRatePercent,
    termYears,
  });

  const propertyTax = calculateMonthlyPropertyTax({
    homePrice,
    annualPropertyTaxPercent,
  });

  const homeInsurance = calculateMonthlyHomeInsurance({ annualHomeInsurance });

  const pmi = calculateEstimatedMonthlyPMI({
    homePrice,
    downPayment,
    annualPmiRatePercent,
  });

  const hoa = Number.isFinite(monthlyHoa) && monthlyHoa > 0 ? monthlyHoa : 0;

  const total = principalAndInterest + propertyTax + homeInsurance + pmi + hoa;

  return {
    principalAndInterest,
    propertyTax,
    homeInsurance,
    pmi,
    hoa,
    total: Number.isFinite(total) ? total : 0,
  };
}

export function calculateMaxHousingPayment(params: {
  annualIncome: number;
  monthlyDebt: number;
  maxDti?: number; // default 0.43
}): number {
  const { annualIncome, monthlyDebt, maxDti = 0.43 } = params;
  if (!Number.isFinite(annualIncome) || annualIncome <= 0) return 0;
  if (!Number.isFinite(monthlyDebt) || monthlyDebt < 0) return 0;
  if (!Number.isFinite(maxDti) || maxDti <= 0 || maxDti >= 1) return 0;

  const monthlyIncome = annualIncome / 12;
  const maxPayment = (monthlyIncome * maxDti) - monthlyDebt;
  return Number.isFinite(maxPayment) ? Math.max(0, maxPayment) : 0;
}

export function calculateMaxAffordableHomePrice(params: {
  annualIncome: number;
  monthlyDebt: number;
  downPaymentAvailable: number;
  annualRatePercent: number;
  termYears: number;
  annualPropertyTaxPercent: number;
  annualHomeInsurance: number;
  monthlyHoa?: number;
  maxDti?: number;
  annualPmiRatePercent?: number;
  maxHomePrice?: number;
}): number {
  const {
    annualIncome,
    monthlyDebt,
    downPaymentAvailable,
    annualRatePercent,
    termYears,
    annualPropertyTaxPercent,
    annualHomeInsurance,
    monthlyHoa = 0,
    maxDti = 0.43,
    annualPmiRatePercent,
    maxHomePrice = 10_000_000,
  } = params;

  const maxHousingPayment = calculateMaxHousingPayment({ annualIncome, monthlyDebt, maxDti });

  // If the user can't support any monthly payment, treat as cash-only purchase capacity.
  if (maxHousingPayment <= 0) {
    return Math.max(0, downPaymentAvailable);
  }

  const cappedMaxHomePrice = Math.max(0, maxHomePrice);
  const baseDownPayment = Math.max(0, downPaymentAvailable);

  let low = Math.min(baseDownPayment, cappedMaxHomePrice);
  let high = cappedMaxHomePrice;

  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    const downPayment = Math.min(baseDownPayment, mid);

    const breakdown = calculateTotalMonthlyPayment({
      homePrice: mid,
      downPayment,
      annualRatePercent,
      termYears,
      annualPropertyTaxPercent,
      annualHomeInsurance,
      monthlyHoa,
      annualPmiRatePercent,
    });

    if (breakdown.total <= maxHousingPayment) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return Math.floor(low);
}

