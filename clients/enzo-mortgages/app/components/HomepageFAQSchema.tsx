"use client";

import { FAQSchema } from "./Schema";

const homepageFAQs = [
  {
    question: "What types of mortgage loans does Enzo Maldini offer?",
    answer: "Enzo Maldini offers a wide range of mortgage solutions including conventional loans, FHA loans, VA loans, jumbo loans, investment property loans (DSCR), bank statement loans, and cash-out refinancing. We specialize in finding the right loan program for each client's unique situation.",
  },
  {
    question: "How long does the mortgage process take?",
    answer: "The average time from application to closing is 21-30 days, though some loans can close in as few as 18 days. We work efficiently while ensuring accuracy and transparency throughout the process.",
  },
  {
    question: "What credit score do I need to qualify for a mortgage?",
    answer: "Credit score requirements vary by loan type. Conventional loans typically require 620+, FHA loans accept scores as low as 580 (or 500 with 10% down), and VA loans are more flexible. We also offer bank statement loans for self-employed borrowers who may not qualify with traditional documentation.",
  },
  {
    question: "How much down payment do I need?",
    answer: "Down payment requirements depend on the loan type. Conventional loans can be as low as 3% for first-time buyers, FHA requires 3.5% minimum, VA loans offer zero down payment for eligible veterans, and jumbo loans typically require 10-20% down.",
  },
  {
    question: "What is the difference between pre-qualification and pre-approval?",
    answer: "Pre-qualification is an informal assessment based on self-reported information, while pre-approval involves a credit check and verification of financial documents, giving you a conditional commitment for a specific loan amount. Pre-approval is stronger when making offers on homes and shows sellers you're a serious buyer.",
  },
  {
    question: "Can I get pre-approved online?",
    answer: "Yes! You can start your pre-approval process online through our contact form or by calling (949) 522-0606. We'll guide you through the application and document collection process to get you pre-approved quickly.",
  },
  {
    question: "How do mortgage rates work in Orange County?",
    answer: "Mortgage rates in Orange County vary based on loan type, credit score, down payment, and market conditions. Enzo Maldini works with 100+ lenders to find competitive rates for each client. Current rates are updated daily and available on our Live Rates page. We monitor rate trends to help you lock in the best rate at the right time.",
  },
  {
    question: "Can I get a mortgage with bad credit?",
    answer: "Yes, it's possible. FHA loans accept credit scores as low as 500 (with 10% down) or 580 (with 3.5% down). We also offer bank statement loans for self-employed borrowers who may have credit challenges but strong income. Our team works to find solutions that fit your unique situation.",
  },
  {
    question: "What documentation do I need to apply for a mortgage?",
    answer: "You'll typically need pay stubs, W-2s or tax returns, bank statements, employment verification, and identification. For self-employed borrowers, we may need profit and loss statements or bank statements. We'll provide a complete checklist and guide you through document collection to make the process smooth.",
  },
  {
    question: "What areas does Enzo Maldini serve?",
    answer: "We primarily serve Orange County, California, including Irvine, Newport Beach, Santa Ana, Anaheim, Costa Mesa, and surrounding areas. We can also assist clients throughout California and work with borrowers nationwide for certain loan types.",
  },
  {
    question: "Do you offer refinancing?",
    answer: "Yes! We offer rate and term refinancing to lower your interest rate and monthly payment, cash-out refinancing to access your home's equity, and streamline refinancing for FHA and VA loans. Refinancing can save hundreds of dollars per month or provide funds for home improvements, debt consolidation, or other needs.",
  },
  {
    question: "How much does it cost to get a mortgage?",
    answer: "Closing costs typically range from 2-5% of the loan amount and include origination fees, appraisal, title insurance, and other third-party services. We provide transparent estimates upfront and can discuss options like lender credits or seller concessions to reduce your out-of-pocket costs. Some costs can be rolled into the loan.",
  },
  {
    question: "What is private mortgage insurance (PMI) and do I need it?",
    answer: "PMI is typically required for conventional loans with less than 20% down payment. It protects the lender if you default and usually costs 0.5-1% of the loan amount annually. FHA loans have mortgage insurance premiums (MIP), and VA loans don't require PMI. PMI can often be removed once you reach 20% equity.",
  },
  {
    question: "Can I buy a house if I'm self-employed?",
    answer: "Yes! We specialize in bank statement loans and asset-based loans for self-employed borrowers. These programs use bank statements or assets instead of traditional W-2s to verify income. We work with many business owners, freelancers, and entrepreneurs who don't fit traditional lending criteria.",
  },
  {
    question: "What happens at closing?",
    answer: "At closing, you'll sign final loan documents, pay closing costs and down payment, and receive the keys to your new home. The process typically takes 1-2 hours. We prepare you ahead of time with a closing disclosure and walk you through what to expect. Many closings can be done remotely or at a location convenient for you.",
  },
  {
    question: "Do you work with first-time home buyers?",
    answer: "Absolutely! We specialize in first-time home buyer programs including Conventional 97 (3% down), FHA loans (3.5% down), and down payment assistance programs. We provide step-by-step guidance through the entire process, from pre-approval to closing, to make your first home purchase smooth and stress-free.",
  },
  {
    question: "What makes Enzo Maldini different from other lenders?",
    answer: "Enzo Maldini combines personalized service with competitive rates and fast closings. With 500+ five-star reviews and 2,000+ families served, we're known for transparency, speed, and results. We're available 24/7, work with over 100 lenders to find the best solution, and guarantee 21-day closings. Every client gets direct access to Enzo, not a call center.",
  },
  {
    question: "How can I contact Enzo Maldini?",
    answer: "You can reach us 24/7 by calling (949) 522-0606, emailing enzo@enzomortgages.com, or filling out our online contact form. We respond to all inquiries within 15 minutes during business hours. We also offer virtual consultations and can meet in person throughout Orange County.",
  },
];

export default function HomepageFAQSchema() {
  return <FAQSchema faqs={homepageFAQs} />;
}
