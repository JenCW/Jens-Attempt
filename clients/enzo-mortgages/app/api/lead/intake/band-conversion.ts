/**
 * Band Conversion Utilities
 * Converts exact values to band/ranges for Airtable fields
 */

/**
 * Convert income to income band
 */
export function convertIncomeToBand(income: number | undefined): string | undefined {
  if (!income || income <= 0) return undefined;
  
  if (income < 50000) return "< $50k";
  if (income < 75000) return "$50k - $75k";
  if (income < 100000) return "$75k - $100k";
  if (income < 150000) return "$100k - $150k";
  if (income < 200000) return "$150k - $200k";
  if (income < 300000) return "$200k - $300k";
  return "$300k+";
}

/**
 * Convert credit score to credit band
 */
export function convertCreditScoreToBand(creditScore: number | undefined): string | undefined {
  if (!creditScore || creditScore <= 0) return undefined;
  
  if (creditScore < 580) return "< 580";
  if (creditScore < 620) return "580 - 619";
  if (creditScore < 660) return "620 - 659";
  if (creditScore < 700) return "660 - 699";
  if (creditScore < 740) return "700 - 739";
  if (creditScore < 800) return "740 - 799";
  return "800+";
}

/**
 * Convert loan amount to loan range
 */
export function convertLoanAmountToRange(loanAmount: number | undefined): string | undefined {
  if (!loanAmount || loanAmount <= 0) return undefined;
  
  if (loanAmount < 100000) return "< $100k";
  if (loanAmount < 200000) return "$100k - $200k";
  if (loanAmount < 300000) return "$200k - $300k";
  if (loanAmount < 400000) return "$300k - $400k";
  if (loanAmount < 500000) return "$400k - $500k";
  if (loanAmount < 750000) return "$500k - $750k";
  if (loanAmount < 1000000) return "$750k - $1M";
  if (loanAmount < 1500000) return "$1M - $1.5M";
  return "$1.5M+";
}

/**
 * Convert down payment to down payment band
 */
export function convertDownPaymentToBand(downPayment: number | undefined): string | undefined {
  if (!downPayment || downPayment <= 0) return undefined;
  
  if (downPayment < 3) return "< 3%";
  if (downPayment < 5) return "3% - 5%";
  if (downPayment < 10) return "5% - 10%";
  if (downPayment < 15) return "10% - 15%";
  if (downPayment < 20) return "15% - 20%";
  if (downPayment < 25) return "20% - 25%";
  return "25%+";
}
