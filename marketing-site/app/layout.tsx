import type { Metadata } from "next";
import { Poppins, JetBrains_Mono } from "next/font/google";
import FlowRing from "@/components/FlowRing";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.brandedandflow.com"),
  title: "branded+Flow — Agentic AI systems, built and run for you",
  description:
    "branded+Flow builds and runs agentic AI for owner-led businesses — front office, brand, contacts, field comms, reviews, lead gen, and ongoing presence. Done for you.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} ${jetbrainsMono.variable}`}>
        {children}
        <FlowRing />
      </body>
    </html>
  );
}
