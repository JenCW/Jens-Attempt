export function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    "@id": "https://enzomortgages.com",
    name: "Enzo Maldini",
    alternateName: "E Mortgage Capital",
    description: "The Ferrari of Home Loans. Orange County mortgage experts providing premium home financing solutions including FHA, VA, conventional, jumbo, and investment property loans. NMLS #1984772.",
    url: "https://enzomortgages.com",
    telephone: "(949) 522-0606",
    email: "smahmoud@emortgagecapital.com",
    image: "https://enzomortgages.com/images/Enzo_Site_Logo.webp",
    logo: "https://enzomortgages.com/images/Enzo_Site_Logo.webp",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Orange County",
      addressLocality: "Orange County",
      addressRegion: "CA",
      postalCode: "92701",
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "33.7879",
      longitude: "-117.8531",
    },
    areaServed: [
      {
        "@type": "County",
        name: "Orange County",
        containedInPlace: {
          "@type": "State",
          name: "California",
        },
      },
      {
        "@type": "City",
        name: "Irvine",
      },
      {
        "@type": "City",
        name: "Newport Beach",
      },
      {
        "@type": "City",
        name: "Santa Ana",
      },
      {
        "@type": "City",
        name: "Anaheim",
      },
      {
        "@type": "State",
        name: "California",
      },
    ],
    priceRange: "$$",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59",
        description: "Available 24/7 for mortgage consultations",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "500",
      bestRating: "5",
      worstRating: "1",
    },
    review: [
      {
        "@type": "Review",
        author: {
          "@type": "Person",
          name: "Michael & Sarah Chen",
        },
        datePublished: "2024-01-15",
        reviewBody: "Enzo made our first home purchase feel effortless. He explained every step clearly and found us a rate we didn't think was possible. Closed in 18 days!",
        reviewRating: {
          "@type": "Rating",
          ratingValue: "5",
          bestRating: "5",
        },
      },
      {
        "@type": "Review",
        author: {
          "@type": "Person",
          name: "David Rodriguez",
        },
        datePublished: "2024-02-20",
        reviewBody: "As a self-employed business owner, I was told by other lenders I wouldn't qualify. Enzo found a bank statement loan that worked perfectly.",
        reviewRating: {
          "@type": "Rating",
          ratingValue: "5",
          bestRating: "5",
        },
      },
      {
        "@type": "Review",
        author: {
          "@type": "Person",
          name: "Jennifer Park",
        },
        datePublished: "2024-03-10",
        reviewBody: "The refinance process was smooth from start to finish. We're saving $450/month on our mortgage now!",
        reviewRating: {
          "@type": "Rating",
          ratingValue: "5",
          bestRating: "5",
        },
      },
    ],
    serviceType: [
      "Mortgage Loan",
      "Home Loan",
      "Refinance",
      "FHA Loan",
      "VA Loan",
      "Conventional Loan",
      "Jumbo Loan",
      "Investment Property Loan",
      "DSCR Loan",
      "Bank Statement Loan",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Mortgage Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "First-Time Home Buyer Loans",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Refinance Loans",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Investment Property Loans",
          },
        },
      ],
    },
    sameAs: [
      "https://g.page/enzo-mortgages",
    ],
    identifier: {
      "@type": "PropertyValue",
      name: "NMLS",
      value: "1984772",
    },
  };

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema, null, 0) }}
    />
  );
}

interface FAQItem {
  question: string;
  answer: string;
}

export function FAQSchema({ faqs }: { faqs: FAQItem[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  const baseUrl = "https://enzomortgages.com";
  
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${baseUrl}${item.url}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
