/**
 * Mortgage Industry Converters
 * 
 * Client-agnostic conversion functions for mortgage-related data.
 * Used by dual-write-lead-to-airtable.js when client profile specifies type: "mortgage"
 */

/**
 * Convert loan amount to price/loan range band
 * @param {number|string} value - Loan amount
 * @returns {string} Range band (e.g., "$200k - $300k")
 */
function loanAmountToRange(value) {
  const amount = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(amount)) return null;
  
  if (amount < 100000) return '< $100k';
  if (amount < 200000) return '$100k - $200k';
  if (amount < 300000) return '$200k - $300k';
  if (amount < 400000) return '$300k - $400k';
  if (amount < 500000) return '$400k - $500k';
  if (amount < 750000) return '$500k - $750k';
  if (amount < 1000000) return '$750k - $1M';
  if (amount < 1500000) return '$1M - $1.5M';
  return '$1.5M+';
}

/**
 * Convert credit score to credit band
 * @param {number|string} value - Credit score
 * @returns {string} Credit band (e.g., "700 - 739")
 */
function creditScoreToBand(value) {
  const score = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(score)) return null;
  
  if (score < 580) return '< 580';
  if (score < 620) return '580 - 619';
  if (score < 660) return '620 - 659';
  if (score < 700) return '660 - 699';
  if (score < 740) return '700 - 739';
  if (score < 800) return '740 - 799';
  return '800+';
}

/**
 * Convert income to income band
 * @param {number|string} value - Annual income
 * @returns {string} Income band (e.g., "$100k - $150k")
 */
function incomeToBand(value) {
  const amount = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(amount)) return null;
  
  if (amount < 50000) return '< $50k';
  if (amount < 75000) return '$50k - $75k';
  if (amount < 100000) return '$75k - $100k';
  if (amount < 150000) return '$100k - $150k';
  if (amount < 200000) return '$150k - $200k';
  if (amount < 300000) return '$200k - $300k';
  return '$300k+';
}

/**
 * Convert down payment amount to percentage band
 * @param {number|string} downPayment - Down payment amount
 * @param {number|string} loanAmount - Total loan amount
 * @returns {string} Down payment percentage band (e.g., "10% - 15%")
 */
function downPaymentToBand(downPayment, loanAmount) {
  const down = typeof downPayment === 'string' ? parseFloat(downPayment) : downPayment;
  const loan = typeof loanAmount === 'string' ? parseFloat(loanAmount) : loanAmount;
  
  if (isNaN(down) || isNaN(loan) || loan === 0) return null;
  
  const percentage = (down / loan) * 100;
  
  if (percentage < 5) return '< 5%';
  if (percentage < 10) return '5% - 10%';
  if (percentage < 15) return '10% - 15%';
  if (percentage < 20) return '15% - 20%';
  if (percentage < 25) return '20% - 25%';
  return '25%+';
}

/**
 * Convert debt-to-income ratio to band
 * @param {number|string} value - DTI ratio (percentage)
 * @returns {string} DTI band (e.g., "36% - 43%")
 */
function dtiToBand(value) {
  const dti = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(dti)) return null;
  
  if (dti < 20) return '< 20%';
  if (dti < 30) return '20% - 30%';
  if (dti < 36) return '30% - 36%';
  if (dti < 43) return '36% - 43%';
  if (dti < 50) return '43% - 50%';
  return '50%+';
}

module.exports = {
  loanAmountToRange,
  creditScoreToBand,
  incomeToBand,
  downPaymentToBand,
  dtiToBand
};
