import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CookieBanner from "./components/CookieBanner";
import PhoneAssistanceBanner from "./components/PhoneAssistanceBanner";
import { LocalBusinessSchema } from "./components/Schema";
import GlobalScrollAnimations from "./components/GlobalScrollAnimations";
import ServiceWorkerRegistration from "./components/ServiceWorkerRegistration";
import GoogleAnalytics from "./components/GoogleAnalytics";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
  preload: false, // Reduce initial load - only preload Inter
  weight: ["400", "600", "700"], // Reduced weights - remove 500, 800 if not used
});

const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL("https://enzomortgages.com"),
  title: {
    default: "Enzo Maldini | Orange County Mortgage Loan Officer | NMLS #1984772",
    template: "%s | Enzo Maldini",
  },
  description: "Top-rated mortgage loan officer in Orange County, CA. Specializing in FHA, VA, conventional, jumbo, and investment property loans. 500+ five-star reviews, 2,000+ families served. Get pre-approved today with competitive rates and personalized service. Available 24/7.",
  keywords: [
    "mortgage loan officer Orange County",
    "home loans California",
    "refinance Orange County",
    "FHA loans Orange County",
    "VA loans California",
    "first time home buyer Orange County",
    "mortgage rates California",
    "Enzo Maldini",
    "E Mortgage Capital",
    "NMLS 1984772",
    "Irvine mortgage",
    "Newport Beach mortgage",
    "Santa Ana home loans",
    "Anaheim mortgage lender",
  ],
  authors: [{ name: "Enzo Maldini" }],
  creator: "Enzo Maldini",
  publisher: "Enzo Maldini",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Enzo Maldini | The Ferrari of Home Loans | Orange County CA",
    description: "Trust is the luxury everyone deserves. Premium mortgage solutions in Orange County with exceptional service and competitive rates. NMLS #1984772.",
    type: "website",
    locale: "en_US",
    url: "https://enzomortgages.com",
    siteName: "Enzo Maldini",
  },
  twitter: {
    card: "summary_large_image",
    title: "Enzo Maldini | The Ferrari of Home Loans",
    description: "Trust is the luxury everyone deserves. Premium mortgage solutions in Orange County with exceptional service and competitive rates.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: googleSiteVerification || undefined,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Google Tag Manager */}
        <Script id="gtm-5b8rd7h4" strategy="afterInteractive">{`
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5B8RD7H4');
        `}</Script>
        {/* End Google Tag Manager */}

        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="theme-color" content="#2fa99f" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Enzo Maldini" />
        {/* Preconnect to critical resources only - defer non-critical connections */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* DNS prefetch for API calls - deferred to avoid blocking initial render */}
        <link rel="dns-prefetch" href="https://api.stlouisfed.org" />
      </head>
      <body className={`${inter.variable} ${montserrat.variable} font-sans antialiased bg-background text-foreground`}>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5B8RD7H4"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}

        <GoogleAnalytics />
        <ServiceWorkerRegistration />
        <LocalBusinessSchema />
        <GlobalScrollAnimations />
        <div className="min-h-screen flex flex-col">
          <PhoneAssistanceBanner />
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <CookieBanner />
        </div>
      </body>
    </html>
  );
}
