/**
 * Lead Qualification Scoring System
 *
 * Calculates a lead score (HOT/WARM/COLD) based on form answers.
 * This deterministic scoring helps prioritize leads and trigger appropriate follow-up campaigns.
 */

export type LeadScore = "HOT" | "WARM" | "COLD";

export interface LeadData {
  loanType: string;
  goal?: string;
  timeline?: string;
  creditScore?: string;
  priceRange?: string;
  propertyValue?: string;
  currentInterestRate?: string;
  specialStatus?: string;
}

export interface LeadQualification {
  score: LeadScore;
  points: number;
  reasons: string[];
}

/**
 * Calculate lead qualification score based on form answers
 *
 * Scoring Logic:
 * - 80+ points: HOT (Ready to move forward immediately)
 * - 50-79 points: WARM (Interested but needs nurturing)
 * - <50 points: COLD (Long-term prospect or just browsing)
 */
export function qualifyLead(data: LeadData): LeadQualification {
  let points = 0;
  const reasons: string[] = [];

  // Timeline Scoring (30 points max)
  if (data.timeline === "0-3months") {
    points += 30;
    reasons.push("Ready to close in 0-3 months");
  } else if (data.timeline === "3-6months") {
    points += 20;
    reasons.push("Planning to close in 3-6 months");
  } else if (data.timeline === "6plus") {
    points += 10;
    reasons.push("Long-term timeline (6+ months)");
  } else if (data.timeline === "exploring") {
    points += 5;
    reasons.push("Just exploring options");
  }

  // Credit Score (25 points max)
  if (data.creditScore === "excellent") {
    points += 25;
    reasons.push("Excellent credit (740+)");
  } else if (data.creditScore === "good") {
    points += 20;
    reasons.push("Good credit (700-739)");
  } else if (data.creditScore === "fair") {
    points += 15;
    reasons.push("Fair credit (650-699)");
  } else if (data.creditScore === "poor") {
    points += 5;
    reasons.push("Credit needs improvement (<650)");
  } else if (data.creditScore === "not-sure") {
    points += 10;
    reasons.push("Credit score unknown");
  }

  // Loan Type & Goal (20 points max)
  if (data.goal === "buy-home") {
    points += 20;
    reasons.push("Primary residence purchase");
  } else if (data.goal === "buy-investment") {
    points += 15;
    reasons.push("Investment property purchase");
  } else if (data.goal === "cash-out") {
    points += 18;
    reasons.push("Cash-out refinance");
  } else if (data.goal === "lower-payment") {
    points += 16;
    reasons.push("Rate reduction refinance");
  } else if (data.goal === "refinance") {
    points += 14;
    reasons.push("General refinance");
  }

  // Price Range / Property Value (15 points max)
  const valueField = data.priceRange || data.propertyValue;
  if (valueField === "600k-plus") {
    points += 15;
    reasons.push("High-value property ($600k+)");
  } else if (valueField === "400-600k") {
    points += 12;
    reasons.push("Mid-to-high value property ($400k-$600k)");
  } else if (valueField === "200-400k") {
    points += 10;
    reasons.push("Mid-range property ($200k-$400k)");
  } else if (valueField === "0-200k") {
    points += 8;
    reasons.push("Entry-level property ($0-$200k)");
  }

  // Special Status (10 points max)
  if (data.specialStatus === "veteran") {
    points += 10;
    reasons.push("VA loan eligible (Veteran)");
  } else if (data.specialStatus === "first-time") {
    points += 8;
    reasons.push("First-time buyer");
  } else if (data.specialStatus === "foreign-national") {
    points += 7;
    reasons.push("Foreign national buyer");
  }

  // Current Interest Rate (Refinance only) (10 points bonus)
  if (data.currentInterestRate) {
    if (data.currentInterestRate === "6-plus" || data.currentInterestRate === "5-6") {
      points += 10;
      reasons.push("High current rate - strong savings potential");
    } else if (data.currentInterestRate === "4-5") {
      points += 5;
      reasons.push("Moderate rate - potential savings");
    }
  }

  // Determine Score
  let score: LeadScore;
  if (points >= 80) {
    score = "HOT";
  } else if (points >= 50) {
    score = "WARM";
  } else {
    score = "COLD";
  }

  return {
    score,
    points,
    reasons,
  };
}

/**
 * Get email campaign tag based on lead score
 */
export function getCampaignTag(qualification: LeadQualification): string {
  switch (qualification.score) {
    case "HOT":
      return "immediate-follow-up";
    case "WARM":
      return "nurture-campaign";
    case "COLD":
      return "long-term-drip";
    default:
      return "general-inquiry";
  }
}

/**
 * Determine notification priority for Twilio SMS
 */
export function getNotificationPriority(qualification: LeadQualification): "high" | "medium" | "low" {
  switch (qualification.score) {
    case "HOT":
      return "high";
    case "WARM":
      return "medium";
    case "COLD":
      return "low";
    default:
      return "medium";
  }
}

/**
 * Generate lead summary for Enzo
 */
export function generateLeadSummary(data: LeadData, qualification: LeadQualification): string {
  const summary = [
    `New ${qualification.score} lead (${qualification.points} pts)`,
    `Type: ${data.loanType}`,
    ...qualification.reasons,
  ];

  return summary.join(" | ");
}
