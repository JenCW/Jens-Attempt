"use client";

import { useState } from "react";
import { Check, Phone, Mail, Shield, AlertCircle } from "lucide-react";

export default function OptInPage() {
  const [formData, setFormData] = useState({
    phone: "",
    email: "",
    firstName: "",
    lastName: "",
    consentSMS: false,
    consentEmail: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.consentSMS && !formData.consentEmail) {
      setError("Please select at least one communication method.");
      return;
    }

    if (formData.consentSMS && !formData.phone) {
      setError("Phone number is required for SMS consent.");
      return;
    }

    if (formData.consentEmail && !formData.email) {
      setError("Email address is required for email consent.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "opt_in_page",
          lead_type: "opt_in",
          payload: {
            email: formData.email,
            name: formData.name,
          },
        }),
      });

      const result = await response.json();
      if (result.success || result.ok) {
        setIsSuccess(true);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch (err) {
      console.error("Opt-in error:", err);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-6 py-20">
        <div className="max-w-2xl w-full text-center">
          <div className="inline-block mb-8">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
              <Check className="text-white" size={40} strokeWidth={3} />
            </div>
          </div>

          <h1 className="text-4xl font-bold mb-6">You&apos;re All Set!</h1>
          <p className="text-xl text-zinc-300 mb-8">
            Thank you for opting in. You&apos;ll now receive important updates and
            communications from us.
          </p>
          <p className="text-sm text-zinc-400">
            You can opt out at any time by replying STOP to any message or clicking
            unsubscribe in emails.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-4xl mx-auto px-6 py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Opt-In to Communications
          </h1>
          <p className="text-xl text-zinc-300 max-w-2xl mx-auto">
            Stay connected with important updates, exclusive offers, and valuable
            resources
          </p>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Left: Form */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Phone className="text-primary" size={24} />
              Subscribe Now
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium mb-2"
                  >
                    First Name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded focus:outline-none focus:border-primary text-white"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium mb-2"
                  >
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded focus:outline-none focus:border-primary text-white"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-2">
                  Phone Number <span className="text-red-400">*</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded focus:outline-none focus:border-primary text-white"
                  placeholder="(555) 123-4567"
                  required={formData.consentSMS}
                />
                <p className="text-xs text-zinc-400 mt-1">
                  Required for SMS communications
                </p>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded focus:outline-none focus:border-primary text-white"
                  placeholder="john@example.com"
                  required={formData.consentEmail}
                />
                <p className="text-xs text-zinc-400 mt-1">
                  Required for email communications
                </p>
              </div>

              {/* Consent Checkboxes */}
              <div className="space-y-4 pt-4 border-t border-zinc-800">
                <div className="flex items-start gap-3">
                  <input
                    id="consentSMS"
                    name="consentSMS"
                    type="checkbox"
                    checked={formData.consentSMS}
                    onChange={handleChange}
                    className="mt-1 w-5 h-5 bg-zinc-800 border-zinc-700 rounded focus:ring-primary focus:ring-2"
                  />
                  <label htmlFor="consentSMS" className="flex-1 text-sm">
                    <span className="font-semibold">SMS/Text Messages</span>
                    <p className="text-zinc-400 mt-1">
                      I consent to receive SMS/text messages at the phone number
                      provided. Message and data rates may apply. Reply STOP to opt
                      out at any time.
                    </p>
                  </label>
                </div>

                <div className="flex items-start gap-3">
                  <input
                    id="consentEmail"
                    name="consentEmail"
                    type="checkbox"
                    checked={formData.consentEmail}
                    onChange={handleChange}
                    className="mt-1 w-5 h-5 bg-zinc-800 border-zinc-700 rounded focus:ring-primary focus:ring-2"
                  />
                  <label htmlFor="consentEmail" className="flex-1 text-sm">
                    <span className="font-semibold">Email Communications</span>
                    <p className="text-zinc-400 mt-1">
                      I consent to receive email communications including updates,
                      offers, and resources. You can unsubscribe at any time.
                    </p>
                  </label>
                </div>
              </div>

              {error && (
                <div className="bg-red-900/20 border border-red-500/50 rounded p-4 flex items-start gap-3">
                  <AlertCircle
                    className="text-red-400 flex-shrink-0 mt-0.5"
                    size={20}
                  />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={
                  isSubmitting || (!formData.consentSMS && !formData.consentEmail)
                }
                className="w-full px-6 py-4 bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider rounded hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting..." : "Opt In Now"}
              </button>
            </form>
          </div>

          {/* Right: Information */}
          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Shield className="text-primary" size={20} />
                Your Privacy Matters
              </h3>
              <ul className="space-y-3 text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <Check className="text-primary flex-shrink-0 mt-0.5" size={16} />
                  <span>We never share your information with third parties</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="text-primary flex-shrink-0 mt-0.5" size={16} />
                  <span>You can opt out at any time</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="text-primary flex-shrink-0 mt-0.5" size={16} />
                  <span>We respect your communication preferences</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="text-primary flex-shrink-0 mt-0.5" size={16} />
                  <span>Secure and encrypted data handling</span>
                </li>
              </ul>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Mail className="text-primary" size={20} />
                What You&apos;ll Receive
              </h3>
              <ul className="space-y-2 text-sm text-zinc-300">
                <li>• Important business updates</li>
                <li>• Exclusive offers and promotions</li>
                <li>• Valuable resources and guides</li>
                <li>• Appointment reminders</li>
                <li>• Industry insights and tips</li>
              </ul>
            </div>

            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-6">
              <h3 className="text-lg font-bold mb-2 text-yellow-400">
                Opt-Out Instructions
              </h3>
              <p className="text-sm text-zinc-300 mb-3">
                You can opt out at any time:
              </p>
              <ul className="space-y-2 text-sm text-zinc-300">
                <li>
                  • <strong>SMS:</strong> Reply STOP to any message
                </li>
                <li>
                  • <strong>Email:</strong> Click unsubscribe in any email
                </li>
                <li>
                  • <strong>Both:</strong> Contact us through our website
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Terms & Privacy */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-bold mb-4">Terms & Privacy</h3>
          <div className="text-sm text-zinc-400 space-y-3">
            <p>
              By opting in, you agree to receive communications. Message frequency
              varies. Message and data rates may apply for SMS.
            </p>
            <p>
              For more information about how we handle your data, please review our{" "}
              <a href="/privacy" className="text-primary hover:text-primary/80 underline">
                Privacy Policy
              </a>{" "}
              and{" "}
              <a href="/terms" className="text-primary hover:text-primary/80 underline">
                Terms of Service
              </a>
              .
            </p>
            <p className="text-xs text-zinc-500 mt-4">
              This opt-in page serves as proof of consent for messaging services. All
              consent is recorded with timestamp and IP address for compliance purposes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
