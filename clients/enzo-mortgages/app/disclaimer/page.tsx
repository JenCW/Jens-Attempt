import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Disclaimer | Enzo Maldini",
  description: "Important disclosures and disclaimers for Enzo Maldini mortgage services.",
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <Link 
          href="/" 
          className="inline-flex items-center text-zinc-400 hover:text-white text-sm mb-8 transition-colors"
        >
          <span className="mr-2">&larr;</span> Back to Home
        </Link>

        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 uppercase tracking-wide">
          Disclaimer
        </h1>
        <p className="text-zinc-400 mb-8">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        <div className="prose prose-invert max-w-none space-y-6 text-zinc-300">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Important Disclosures</h2>
            <div className="bg-zinc-800 border border-metallic-gold p-6 rounded-lg mb-6">
              <p className="text-white font-semibold mb-2">
                For information purposes only. This is not a commitment to lend or extend credit.
              </p>
              <p>
                Information and/or dates are subject to change without notice. All loans are subject to credit approval.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Licensing Information</h2>
            <p className="mb-4">
              <strong>Enzo Maldini</strong> | NMLS #1984772
            </p>
            <p className="mb-4">
              <strong>E Mortgage Capital, Inc.</strong> | NMLS #1416824
            </p>
            <p className="mb-4">
              Licensed by the Department of Financial Protection and Innovation under the California Residential Mortgage Lending Act.
            </p>
            <p className="mb-4">
              <a 
                href="https://www.nmlsconsumeraccess.org/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[#d4af37] hover:underline"
              >
                Verify our license at NMLS Consumer Access
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Equal Housing Lender</h2>
            <p className="mb-4">
              E Mortgage Capital, Inc. is an Equal Housing Lender. We are committed to fair lending practices and do not discriminate on the basis of race, color, religion, national origin, sex, marital status, age, or any other protected characteristic.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Rate and Terms Disclaimer</h2>
            <p className="mb-4">
              Mortgage rates, terms, and conditions displayed on this website are estimates and are subject to change without notice. Actual rates and terms may vary based on:
            </p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>Credit score and credit history</li>
              <li>Loan-to-value ratio</li>
              <li>Property type and location</li>
              <li>Loan amount and term</li>
              <li>Down payment amount</li>
              <li>Market conditions at time of application</li>
            </ul>
            <p>
              Final rates and terms are determined at the time of application and are subject to underwriting approval.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Calculator Disclaimers</h2>
            <p className="mb-4">
              All mortgage calculators on this website are provided for informational and educational purposes only. Results are estimates and should not be considered as a commitment to lend or as financial advice.
            </p>
            <p>
              Actual mortgage payments, rates, and terms may differ from calculator results. Please consult with a licensed mortgage professional for accurate information specific to your situation.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">No Guarantee of Loan Approval</h2>
            <p>
              Submission of a loan application or inquiry does not guarantee loan approval. All loan applications are subject to credit approval, property appraisal, and verification of information provided. We reserve the right to deny any application that does not meet our lending criteria or regulatory requirements.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Third-Party Services</h2>
            <p className="mb-4">
              Our website may contain links to third-party websites or services. We are not responsible for the content, privacy policies, or practices of third-party websites. Your use of third-party websites is at your own risk.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">State-Specific Disclosures</h2>
            <p className="mb-4">
              <strong>California:</strong> Licensed by the Department of Financial Protection and Innovation.
            </p>
            <p>
              Additional state-specific disclosures may apply depending on your location. Please contact us for state-specific information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Contact Us</h2>
            <p className="mb-4">
              If you have questions about these disclosures, please contact us:
            </p>
            <div className="bg-zinc-800 border border-metallic-gold p-6 rounded-lg">
              <p className="mb-2"><strong>Enzo Maldini</strong></p>
              <p className="mb-2">NMLS #1984772</p>
              <p className="mb-2">E Mortgage Capital, Inc. | NMLS #1416824</p>
              <p className="mb-2">Phone: <a href="tel:+19495220606" className="text-[#d4af37] hover:underline">(949) 522-0606</a></p>
              <p>Email: <a href="mailto:smahmoud@emortgagecapital.com" className="text-[#d4af37] hover:underline">smahmoud@emortgagecapital.com</a></p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
