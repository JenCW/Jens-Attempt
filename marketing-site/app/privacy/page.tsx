import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How branded+Flow collects, uses, and protects your information. Plain language, no surprises.",
};

const EFFECTIVE = "June 16, 2026";
const CONTACT = "info@brandedandflow.com";

export default function PrivacyPage() {
  return (
    <PageShell>
      <section className="px-[var(--section-pad-x)] py-[var(--section-pad-y)]">
        <div className="mx-auto max-w-content">
          <span className="font-mono text-eyebrow uppercase tracking-mono text-fg3">
            Privacy Policy
          </span>
          <h1 className="mt-6 max-w-[20ch] text-h2 font-normal tracking-tighter text-fg1">
            Your information, handled with care.
          </h1>
          <p className="mt-6 max-w-narrow text-body font-light leading-relaxed text-fg2">
            Plain language, no surprises. This explains what we collect, why,
            and what you can do about it.
          </p>
          <p className="mt-4 text-body font-light text-fg3">
            Effective {EFFECTIVE}
          </p>
        </div>
      </section>

      <section className="border-t border-border px-[var(--section-pad-x)] py-[var(--section-pad-y)]">
        <div className="prose-policy mx-auto max-w-[760px] text-body font-light leading-relaxed text-fg2">
          <h2 className="text-h3 font-normal text-fg1">Who we are</h2>
          <p>
            branded+Flow (&ldquo;we&rdquo;, &ldquo;us&rdquo;) provides operating
            tools and marketing services for small businesses. This policy
            covers our website (brandedandflow.com) and the services we offer
            through it.
          </p>

          <h2 className="mt-10 text-h3 font-normal text-fg1">
            What we collect
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-6">
            <li>
              <strong className="font-normal text-fg1">
                Information you give us
              </strong>{" "}
              — your name, email, phone, business details, and anything you send
              through our contact, booking, or intake forms.
            </li>
            <li>
              <strong className="font-normal text-fg1">
                Usage information
              </strong>{" "}
              — basic analytics about how you use the site (pages viewed, device
              and browser type), collected to improve the site.
            </li>
            <li>
              <strong className="font-normal text-fg1">Cookies</strong> — small
              files that keep the site working and help us understand traffic.
              You can disable them in your browser.
            </li>
          </ul>

          <h2 className="mt-10 text-h3 font-normal text-fg1">How we use it</h2>
          <ul className="mt-4 list-disc space-y-2 pl-6">
            <li>
              To respond to you, schedule calls, and deliver the services you
              ask for.
            </li>
            <li>To operate, maintain, and improve our website and services.</li>
            <li>
              To send you information you requested. You can opt out of
              marketing messages at any time.
            </li>
          </ul>

          <h2 className="mt-10 text-h3 font-normal text-fg1">
            How we share it
          </h2>
          <p>
            We do not sell your personal information. We share it only with
            service providers that help us run our business (for example,
            hosting, analytics, email, and scheduling tools), and only as needed
            to provide our services — or when required by law.
          </p>

          <h2 className="mt-10 text-h3 font-normal text-fg1">
            Social platforms
          </h2>
          <p>
            When we publish our own content to our own social media pages (such
            as our LinkedIn Company Page), we use those platforms&apos; official
            tools under their terms. We do not collect or store the personal
            data of people who view or engage with that content.
          </p>

          <h2 className="mt-10 text-h3 font-normal text-fg1">
            Data retention &amp; security
          </h2>
          <p>
            We keep your information only as long as needed for the purposes
            above, then delete or anonymize it. We use reasonable safeguards to
            protect it, though no method of transmission over the internet is
            fully secure.
          </p>

          <h2 className="mt-10 text-h3 font-normal text-fg1">Your choices</h2>
          <p>
            You can ask us to access, correct, or delete the personal
            information we hold about you, or to stop sending you marketing.
            Email{" "}
            <Link
              href={`mailto:${CONTACT}`}
              className="text-accent-bright underline-offset-4 hover:underline"
            >
              {CONTACT}
            </Link>
            .
          </p>

          <h2 className="mt-10 text-h3 font-normal text-fg1">Children</h2>
          <p>
            Our services are for businesses and are not directed to children
            under 16. We do not knowingly collect their data.
          </p>

          <h2 className="mt-10 text-h3 font-normal text-fg1">Changes</h2>
          <p>
            We may update this policy from time to time. We will post the new
            version here and update the effective date above.
          </p>

          <h2 className="mt-10 text-h3 font-normal text-fg1">Contact</h2>
          <p>
            Questions? Email{" "}
            <Link
              href={`mailto:${CONTACT}`}
              className="text-accent-bright underline-offset-4 hover:underline"
            >
              {CONTACT}
            </Link>
            .
          </p>
        </div>
      </section>
    </PageShell>
  );
}
