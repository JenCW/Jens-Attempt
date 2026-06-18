import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import type { Document } from "@/lib/types";
import DocumentHero from "./components/DocumentHero";
import IntroSection from "./components/IntroSection";
import ScopeSection from "./components/ScopeSection";
import PricingTable from "./components/PricingTable";
import TermsSection from "./components/TermsSection";
import SignatureBlock from "./components/SignatureBlock";
import PaymentGate from "./components/PaymentGate";
import ThankYou from "./components/ThankYou";

export default function ProposalPage() {
  const { slug } = useParams<{ slug: string }>();
  const [stage, setStage] = useState<"viewing" | "payment" | "done">("viewing");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState(0);

  const { data: doc, isLoading, error } = useQuery({
    queryKey: ["public-doc", slug],
    queryFn: () => fetchApi<Document>(`/p/${slug}`),
    enabled: !!slug,
    retry: false,
  });

  // Record view
  useEffect(() => {
    if (!doc || !slug) return;
    fetch(`${import.meta.env.VITE_API_URL || ""}/p/${slug}/view`, { method: "POST" }).catch(() => {});
  }, [doc, slug]);

  // Check for returning Stripe redirect with paid=1
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("paid") === "1" || doc?.status === "paid") {
      setStage("done");
    } else if (doc?.status === "signed") {
      setStage("payment");
    }
  }, [doc]);

  if (isLoading) {
    return (
      <div className="client-view min-h-screen flex items-center justify-center">
        <div className="animate-pulse">
          <div className="w-32 h-px bg-ink/10" />
        </div>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="client-view min-h-screen flex items-center justify-center px-8 text-center">
        <div>
          <p className="text-caps text-muted mb-4">branded+flow</p>
          <p className="font-serif text-3xl text-ink mb-3">Document not found</p>
          <p className="text-muted text-sm">This link may have expired or been removed.</p>
        </div>
      </div>
    );
  }

  if (stage === "done") {
    return (
      <div className="client-view">
        <ThankYou clientName={doc.client_name} />
      </div>
    );
  }

  const sortedSections = [...doc.sections].sort((a, b) => a.order - b.order);
  const sortedPhases = [...doc.phases].sort((a, b) => a.order - b.order);

  return (
    <div className="client-view">
      {/* Scroll progress bar */}
      <ScrollProgress />

      <DocumentHero doc={doc} />

      {doc.intro && <IntroSection intro={doc.intro} />}

      {sortedSections.map((section, i) => (
        <ScopeSection key={section.id} section={section} index={i} />
      ))}

      {sortedPhases.length > 0 && (
        <PricingTable
          phases={sortedPhases}
          totalAmount={doc.total_amount}
          depositAmount={doc.deposit_amount}
        />
      )}

      {doc.terms && <TermsSection terms={doc.terms} />}

      {stage === "viewing" && !["signed", "paid"].includes(doc.status) && (
        <SignatureBlock
          clientName={doc.client_name}
          depositAmount={doc.deposit_amount}
          onSigned={(secret, deposit) => {
            if (secret && deposit > 0) {
              setClientSecret(secret);
              setDepositAmount(deposit);
              setStage("payment");
            } else {
              setStage("done");
            }
            window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
          }}
        />
      )}

      {stage === "payment" && clientSecret && (
        <PaymentGate
          clientSecret={clientSecret}
          depositAmount={depositAmount || doc.deposit_amount}
          onPaid={() => setStage("done")}
        />
      )}

      {/* Already signed/paid banner */}
      {["signed", "paid"].includes(doc.status) && stage === "viewing" && (
        <section className="px-8 md:px-16 py-section border-t border-border">
          <div className="max-w-proposal p-6 border border-border rounded text-center">
            <p className="font-serif text-2xl text-ink mb-2">
              {doc.status === "paid" ? "All set." : "Signed."}
            </p>
            <p className="text-muted text-sm">
              {doc.status === "paid"
                ? "Deposit received. Jennifer will be in touch shortly."
                : "Your signature has been recorded. A deposit request will follow."}
            </p>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="px-8 md:px-16 py-12 border-t border-border mt-section">
        <p className="text-caps text-muted">branded+flow © {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-px z-50 bg-border">
      <div
        className="h-full bg-ink transition-none"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
