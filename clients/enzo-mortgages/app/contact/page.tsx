"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Shield, Clock, CheckCircle, Phone, Mail, MapPin } from "lucide-react";
import { SiInstagram, SiGoogle, SiFacebook, SiTiktok, SiYoutube, SiLinkedin } from "react-icons/si";
import Image from "next/image";
import ValuationForm from "@/app/components/ValuationForm";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.firstName.trim()) newErrors.firstName = "Required";
    if (!formData.lastName.trim()) newErrors.lastName = "Required";
    if (!formData.email.trim()) newErrors.email = "Required";
    if (!formData.phone.trim()) newErrors.phone = "Required";
    if (!formData.message.trim()) newErrors.message = "Required";
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/lead/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          leadType: "Contact", // Must match Airtable dropdown: Quick Lead, Lead Magnet, Valuation, Investment Property, Pre-Approval, Rate Quote, Contact
          source: "Website", // Must match Airtable dropdown: Website, Landing Page, Home Valuation Tool, API Test, Direct
          timeline: "exploring", // Contact forms are typically exploratory
          message: formData.message,
        }),
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.success !== false) {
        setSubmitted(true);
      } else {
        // Show more helpful error message if available
        const errorMessage = data?.error || data?.details?.error?.message || "Something went wrong. Please try again.";
        setSubmitError(errorMessage);
        console.error("Contact form submission failed:", response.status, data);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:border-primary rounded-lg transition-colors";
  const labelClass = "block text-sm font-medium text-zinc-300 mb-2";
  const errorClass = "text-sm text-red-600 mt-1";

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section - Matching Refinance/Non-QM Style */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/va-loans-hero.webp"
            alt="Contact Enzo Maldini"
            fill
            className="object-cover object-top"
            priority 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/95 via-zinc-950/90 to-zinc-950/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/50" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24">
          <p className="text-zinc-300 font-semibold mb-2 tracking-widest uppercase text-sm font-bold">The Ferrari of Home Loans</p>
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase text-lg">Get In Touch</p>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 uppercase tracking-wide">
            Contact <span className="text-emerald-300">Enzo</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 max-w-2xl mb-10 leading-relaxed">
            Have questions? We're here to help. Get in touch and we'll respond within 5 minutes.
          </p>

          {/* Trust Indicators */}
          <div className="flex flex-wrap items-center gap-6">
            <div className="text-zinc-300">
              <Shield className="w-5 h-5 inline mr-2 text-primary" />
              NMLS #1984772
            </div>
            <div className="text-zinc-300">
              <Clock className="w-5 h-5 inline mr-2 text-primary" />
              24/7 Available
            </div>
            <div className="text-zinc-300">
              <CheckCircle className="w-5 h-5 inline mr-2 text-primary" />
              5-Minute Response
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="relative bg-zinc-950 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-zinc-900 border border-zinc-700 rounded-2xl p-8 md:p-12 shadow-lg"
          >
            {submitted ? (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-primary mx-auto mb-6" />
                <h2 className="text-3xl font-bold text-white mb-4 uppercase tracking-wide">
                  Thank You!
                </h2>
                <p className="text-xl text-zinc-300 mb-8">
                  We'll get back to you within 5 minutes.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
                >
                  Back to Home <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-white mb-2 uppercase tracking-wide">
                    Send Us a Message
                  </h2>
                  <p className="text-zinc-400">Fill out the form below and we'll respond quickly</p>
                </div>
                {submitError ? (
                  <div className="p-3 bg-red-50 border-2 border-red-200 text-red-700 text-sm rounded">
                    {submitError}
                  </div>
                ) : null}

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className={labelClass}>
                      First Name
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="First Name"
                      className={inputClass}
                      required
                    />
                    {errors.firstName && <p className={errorClass}>{errors.firstName}</p>}
                  </div>
                  <div>
                    <label htmlFor="lastName" className={labelClass}>
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Last Name"
                      className={inputClass}
                      required
                    />
                    {errors.lastName && <p className={errorClass}>{errors.lastName}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    className={inputClass}
                    required
                  />
                  {errors.email && <p className={errorClass}>{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="(949) 522-0606"
                    className={inputClass}
                    required
                  />
                  {errors.phone && <p className={errorClass}>{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="message" className={labelClass}>
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="How can we help you?"
                    rows={5}
                    className={inputClass}
                    required
                  />
                  {errors.message && <p className={errorClass}>{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center gap-2 px-8 py-4 bg-primary border border-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors justify-center disabled:opacity-50"
                >
                  {submitting ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </section>

      {/* Contact Info Section - MINIMIZED */}
      <section className="bg-zinc-900 py-8 border-t border-zinc-800">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-4 text-center mb-6">
            <div>
              <Phone className="w-6 h-6 text-primary mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-white mb-1">Call Us</h3>
              <a href="tel:+19495220606" className="text-sm text-zinc-400 hover:text-primary transition-colors">
                (949) 522-0606
              </a>
            </div>
            <div>
              <Mail className="w-6 h-6 text-primary mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-white mb-1">Email Us</h3>
              <a href="mailto:smahmoud@emortgagecapital.com" className="text-sm text-zinc-400 hover:text-primary transition-colors block break-all">
                smahmoud@emortgagecapital.com
              </a>
            </div>
            <div>
              <MapPin className="w-6 h-6 text-primary mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-white mb-1">Visit Us</h3>
              <p className="text-sm text-zinc-400">Orange County, California</p>
            </div>
          </div>
          
          {/* Social Links - MINIMIZED */}
          <div className="text-center pt-4 border-t border-zinc-700">
            <h3 className="text-sm font-medium text-zinc-300 mb-3">Follow Us</h3>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <a 
                href="https://g.page/enzo-mortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
                aria-label="Google My Business"
              >
                <SiGoogle className="w-4 h-4" />
              </a>
              <a 
                href="https://www.facebook.com/enzomortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
                aria-label="Facebook"
              >
                <SiFacebook className="w-4 h-4" />
              </a>
              <a 
                href="https://instagram.com/enzomortgages.mortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
                aria-label="Instagram"
              >
                <SiInstagram className="w-4 h-4" />
              </a>
              <a 
                href="https://www.tiktok.com/@enzomortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
                aria-label="TikTok"
              >
                <SiTiktok className="w-4 h-4" />
              </a>
              <a 
                href="https://www.youtube.com/@enzomortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
                aria-label="YouTube"
              >
                <SiYoutube className="w-4 h-4" />
              </a>
              <a 
                href="https://www.linkedin.com/company/enzomortgages" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 bg-zinc-800 border border-metallic-gold flex items-center justify-center text-zinc-400 hover:text-primary transition-all hover:scale-110 rounded"
                aria-label="LinkedIn"
              >
                <SiLinkedin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
