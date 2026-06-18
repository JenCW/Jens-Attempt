/**
 * Base/Universal Converters
 * 
 * Client-agnostic conversion functions for universal data transformations.
 * Used by dual-write-lead-to-airtable.js for any client (type: "base")
 */

/**
 * Format phone number to standard format
 * @param {string} value - Phone number (any format)
 * @returns {string} Formatted phone number (e.g., "(714) 788-4500")
 */
function formatPhone(value) {
  if (!value || typeof value !== 'string') return null;
  
  // Remove all non-numeric characters
  const digits = value.replace(/\D/g, '');
  
  // Handle different lengths
  if (digits.length === 10) {
    // US format: (XXX) XXX-XXXX
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  } else if (digits.length === 11 && digits[0] === '1') {
    // US format with country code: +1 (XXX) XXX-XXXX
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  } else if (digits.length === 7) {
    // Local format: XXX-XXXX
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }
  
  // Return as-is if format is unrecognized
  return value;
}

/**
 * Convert state name to abbreviation
 * @param {string} value - State name (full or abbreviated)
 * @returns {string} Two-letter state abbreviation
 */
function stateToAbbreviation(value) {
  if (!value || typeof value !== 'string') return null;
  
  const state = value.trim().toUpperCase();
  
  // Already abbreviated
  if (state.length === 2) return state;
  
  // State name to abbreviation mapping
  const stateMap = {
    'ALABAMA': 'AL', 'ALASKA': 'AK', 'ARIZONA': 'AZ', 'ARKANSAS': 'AR',
    'CALIFORNIA': 'CA', 'COLORADO': 'CO', 'CONNECTICUT': 'CT', 'DELAWARE': 'DE',
    'FLORIDA': 'FL', 'GEORGIA': 'GA', 'HAWAII': 'HI', 'IDAHO': 'ID',
    'ILLINOIS': 'IL', 'INDIANA': 'IN', 'IOWA': 'IA', 'KANSAS': 'KS',
    'KENTUCKY': 'KY', 'LOUISIANA': 'LA', 'MAINE': 'ME', 'MARYLAND': 'MD',
    'MASSACHUSETTS': 'MA', 'MICHIGAN': 'MI', 'MINNESOTA': 'MN', 'MISSISSIPPI': 'MS',
    'MISSOURI': 'MO', 'MONTANA': 'MT', 'NEBRASKA': 'NE', 'NEVADA': 'NV',
    'NEW HAMPSHIRE': 'NH', 'NEW JERSEY': 'NJ', 'NEW MEXICO': 'NM', 'NEW YORK': 'NY',
    'NORTH CAROLINA': 'NC', 'NORTH DAKOTA': 'ND', 'OHIO': 'OH', 'OKLAHOMA': 'OK',
    'OREGON': 'OR', 'PENNSYLVANIA': 'PA', 'RHODE ISLAND': 'RI', 'SOUTH CAROLINA': 'SC',
    'SOUTH DAKOTA': 'SD', 'TENNESSEE': 'TN', 'TEXAS': 'TX', 'UTAH': 'UT',
    'VERMONT': 'VT', 'VIRGINIA': 'VA', 'WASHINGTON': 'WA', 'WEST VIRGINIA': 'WV',
    'WISCONSIN': 'WI', 'WYOMING': 'WY'
  };
  
  return stateMap[state] || value;
}

/**
 * Convert email to lowercase and trim
 * @param {string} value - Email address
 * @returns {string} Normalized email
 */
function normalizeEmail(value) {
  if (!value || typeof value !== 'string') return null;
  return value.trim().toLowerCase();
}

/**
 * Convert budget/price range to band
 * @param {number|string} value - Budget amount
 * @returns {string} Budget band
 */
function budgetToBand(value) {
  const amount = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(amount)) return 'Unknown';
  
  if (amount < 1000) return '< $1k';
  if (amount < 5000) return '$1k - $5k';
  if (amount < 10000) return '$5k - $10k';
  if (amount < 25000) return '$10k - $25k';
  if (amount < 50000) return '$25k - $50k';
  if (amount < 100000) return '$50k - $100k';
  return '$100k+';
}

/**
 * Convert timeline to category
 * @param {string} value - Timeline description
 * @returns {string} Timeline category
 */
function timelineToCategory(value) {
  if (!value || typeof value !== 'string') return 'Flexible';
  
  const timeline = value.toLowerCase();
  
  if (timeline.includes('asap') || timeline.includes('immediate') || 
      timeline.includes('urgent')) {
    return 'ASAP';
  }
  
  if (timeline.includes('this week') || timeline.includes('week')) {
    return 'This Week';
  }
  
  if (timeline.includes('this month') || timeline.includes('30 days') || 
      timeline.includes('month')) {
    return 'This Month';
  }
  
  if (timeline.includes('quarter') || timeline.includes('90 days')) {
    return 'This Quarter';
  }
  
  if (timeline.includes('year')) {
    return 'This Year';
  }
  
  return 'Flexible';
}

/**
 * Extract city from full address
 * @param {string} value - Full address string
 * @returns {string} City name
 */
function extractCity(value) {
  if (!value || typeof value !== 'string') return null;
  
  // Try to match "City, State ZIP" pattern
  const match = value.match(/,\s*([^,]+),\s*[A-Z]{2}\s*\d{5}/);
  if (match) return match[1].trim();
  
  // Try to match "City, State" pattern
  const simpleMatch = value.match(/,\s*([^,]+),\s*[A-Z]{2}/);
  if (simpleMatch) return simpleMatch[1].trim();
  
  return null;
}

/**
 * Extract state from full address
 * @param {string} value - Full address string
 * @returns {string} State abbreviation
 */
function extractState(value) {
  if (!value || typeof value !== 'string') return null;
  
  // Match state abbreviation (two uppercase letters followed by optional space and ZIP)
  const match = value.match(/,\s*([A-Z]{2})(?:\s*\d{5})?/);
  if (match) return match[1];
  
  return null;
}

/**
 * Extract ZIP code from full address
 * @param {string} value - Full address string
 * @returns {string} ZIP code
 */
function extractZip(value) {
  if (!value || typeof value !== 'string') return null;
  
  // Match 5-digit ZIP code
  const match = value.match(/\b\d{5}\b/);
  if (match) return match[0];
  
  return null;
}

/**
 * Convert a numeric amount into Enzo's "Price/Loan Range" single-select value.
 *
 * NOTE: This must match the exact Airtable options in Enzo's base.
 * Current Airtable options (as of 2026-01-30) include: "300–500k".
 *
 * If the amount does not map to a known option, returns null so we don't
 * cause Airtable to reject the entire record.
 *
 * @param {number|string} value - Purchase price / loan amount
 * @returns {string|null} e.g. "300–500k"
 */
function amountToEnzoPriceLoanRange(value) {
  const amount = typeof value === 'string' ? parseFloat(value) : value;
  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) return null;

  // Use en dash (U+2013) to match Airtable formatting.
  const EN_DASH = '\u2013';

  // Keep this mapping intentionally conservative: only return values that exist in Airtable.
  // Expand this as you add more select options in the Enzo base.
  if (amount >= 300000 && amount <= 500000) return `300${EN_DASH}500k`;

  return null;
}

module.exports = {
  formatPhone,
  stateToAbbreviation,
  normalizeEmail,
  budgetToBand,
  timelineToCategory,
  extractCity,
  extractState,
  extractZip,
  amountToEnzoPriceLoanRange
};
