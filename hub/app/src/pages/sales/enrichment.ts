// Shared enrichment data shapes for the sales pages, as returned by
// sales-agent-api. Ported from hub/sales-agent/src/pages/ (where each page
// carried its own copy).

export interface ScoreBucket {
  points: number;
  reasons: string[];
}

export interface WebsiteIntel {
  url?: string;
  title?: string;
  metaDescription?: string;
  contactEmails?: string[];
  contactPhones?: string[];
  socialLinks?: string[];
  signals?: {
    positiveHits?: string[];
    negativeHits?: string[];
    hasAbout?: boolean;
    hasBlog?: boolean;
    hasCaseStudies?: boolean;
    hasContact?: boolean;
    hasPortfolio?: boolean;
    hasTeam?: boolean;
    hasTestimonials?: boolean;
  };
}

export interface RawScrape {
  businessName?: string;
  rating?: number;
  reviewCount?: number;
  description?: string;
  address?: string;
  websiteIntel?: WebsiteIntel;
  [key: string]: unknown;
}

export const FEATURE_LABELS: Array<[keyof NonNullable<NonNullable<WebsiteIntel["signals"]>>, string]> = [
  ["hasAbout", "About"],
  ["hasPortfolio", "Portfolio"],
  ["hasTestimonials", "Testimonials"],
  ["hasCaseStudies", "Case studies"],
  ["hasTeam", "Team"],
  ["hasBlog", "Blog"],
  ["hasContact", "Contact"],
];
