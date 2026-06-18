import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/utils";

const stripePromise = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
  : null;

function CheckoutForm({
  depositAmount,
  onPaid,
}: {
  depositAmount: number;
  onPaid: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setError("");

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.href + "?paid=1",
      },
      redirect: "if_required",
    });

    if (stripeError) {
      setError(stripeError.message || "Payment failed. Please try again.");
      setIsProcessing(false);
    } else {
      onPaid();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement
        options={{
          layout: "tabs",
        }}
      />
      {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="mt-6 w-full bg-ink text-paper py-4 text-sm font-medium hover:bg-ink/90 transition-colors disabled:opacity-50"
      >
        {isProcessing ? "Processing..." : `Pay ${formatCurrency(depositAmount)}`}
      </button>
    </form>
  );
}

export default function PaymentGate({
  clientSecret,
  depositAmount,
  onPaid,
}: {
  clientSecret: string;
  depositAmount: number;
  onPaid: () => void;
}) {
  // Check if returning from Stripe redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("paid") === "1") {
      onPaid();
    }
  }, []);

  if (!stripePromise) {
    return (
      <section className="px-8 md:px-16 py-section">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-proposal"
        >
          <div className="p-6 bg-green-50 border border-green-200 rounded text-center">
            <p className="text-green-700 font-medium">Document signed successfully.</p>
            <p className="text-green-600 text-sm mt-1">
              Jennifer will be in touch shortly to arrange payment and schedule your kickoff.
            </p>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="px-8 md:px-16 py-section border-t border-border">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-proposal"
      >
        <p className="text-caps text-muted mb-2">Almost there</p>
        <p className="font-serif text-3xl text-ink mb-2">Pay your deposit</p>
        <p className="text-sm text-muted mb-8">
          Your deposit of <span className="text-ink font-medium">{formatCurrency(depositAmount)}</span> secures
          your spot. Work begins as soon as payment is received.
        </p>

        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance: {
              theme: "night",
              variables: {
                colorPrimary: "#21B9B2",
                colorBackground: "#1C1C1A",
                colorText: "rgba(255,255,255,0.98)",
                colorDanger: "#ef4444",
                fontFamily: '"Poppins", system-ui, sans-serif',
                borderRadius: "2px",
              },
            },
          }}
        >
          <CheckoutForm depositAmount={depositAmount} onPaid={onPaid} />
        </Elements>
      </motion.div>
    </section>
  );
}
