"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { 
  User, 
  UserCheck, 
  FileText, 
  ClipboardCheck, 
  Shield, 
  Key,
  CheckCircle2,
  Clock,
  ArrowRight,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  Info
} from "lucide-react";

interface ProcessStep {
  id: number;
  title: string;
  shortTitle: string;
  icon: React.ComponentType<{ className?: string }>;
  role: string;
  roleDescription: string;
  timeline: string;
  keyAction: string;
  detailedDescription: string;
  whatYouDo: string[];
  whatWeDo: string[];
  whatHappens: string;
  status: "pending" | "active" | "complete";
  color: string;
  bgColor: string;
}

const processSteps: ProcessStep[] = [
  {
    id: 1,
    title: "Application",
    shortTitle: "Application",
    icon: User,
    role: "You",
    roleDescription: "The borrower - you're taking the first step toward homeownership",
    timeline: "Days 1-2",
    keyAction: "Submit application & basic docs",
    detailedDescription: "This is where your mortgage journey begins. You'll provide basic information about yourself, your income, employment, and the property you want to purchase or refinance.",
    whatYouDo: [
      "Fill out the loan application (online or with Enzo)",
      "Provide basic documents: pay stubs, bank statements, tax returns",
      "Share your financial goals and timeline",
      "Choose your loan program preference"
    ],
    whatWeDo: [
      "Review your application for completeness",
      "Run initial credit check (soft pull - doesn't affect your score)",
      "Calculate your debt-to-income ratio",
      "Match you with the best loan programs for your situation"
    ],
    whatHappens: "Your application is submitted to our processing system. We'll review everything within 24 hours and get back to you with next steps.",
    status: "complete",
    color: "text-primary",
    bgColor: "bg-zinc-900/95 border-primary/40"
  },
  {
    id: 2,
    title: "Disclosures",
    shortTitle: "Disclosures",
    icon: FileText,
    role: "Compliance Team",
    roleDescription: "Ensures all legal requirements are met and you receive all required documents",
    timeline: "Days 2-5",
    keyAction: "Review & sign disclosures",
    detailedDescription: "Federal law requires us to provide you with detailed disclosures about your loan. These documents explain your interest rate, fees, closing costs, and loan terms. You must review and sign these before we can proceed.",
    whatYouDo: [
      "Review all disclosure documents carefully",
      "Sign disclosures electronically or in person",
      "Ask questions about anything you don't understand",
      "Provide any additional documents requested"
    ],
    whatWeDo: [
      "Prepare all required federal and state disclosures",
      "Calculate your exact loan terms, rates, and fees",
      "Send disclosures within 3 business days of application",
      "Answer questions about loan terms and costs",
      "Ensure compliance with all regulations"
    ],
    whatHappens: "You receive your Loan Estimate (LE) which shows your interest rate, monthly payment, and all closing costs. You have 3 days to review before we can move forward. This protects you and ensures transparency.",
    status: "active",
    color: "text-purple-400",
    bgColor: "bg-zinc-900/95 border-purple-400/40"
  },
  {
    id: 3,
    title: "Processing",
    shortTitle: "Processing",
    icon: ClipboardCheck,
    role: "Loan Processor",
    roleDescription: "The person who collects and organizes all your documents and coordinates with everyone involved",
    timeline: "Days 5-14",
    keyAction: "Submit documents & coordinate",
    detailedDescription: "The processor is your main point of contact during this phase. They'll collect all necessary documents, verify your information, order the appraisal, and coordinate with the title company, real estate agents, and other parties.",
    whatYouDo: [
      "Submit all requested documents promptly (W-2s, tax returns, bank statements, etc.)",
      "Respond to document requests within 24-48 hours",
      "Provide explanations for any unusual transactions",
      "Stay in communication with your processor"
    ],
    whatWeDo: [
      "Order and review the property appraisal",
      "Verify your employment and income",
      "Order title insurance and coordinate with title company",
      "Collect and organize all loan documents",
      "Prepare your file for underwriting",
      "Keep you updated on progress every step of the way"
    ],
    whatHappens: "Your complete loan file is assembled and verified. The processor ensures everything is accurate and complete before sending it to the underwriter. This is typically the longest phase, taking 1-2 weeks depending on document collection speed.",
    status: "pending",
    color: "text-green-400",
    bgColor: "bg-zinc-900/95 border-green-400/40"
  },
  {
    id: 4,
    title: "Underwriting",
    shortTitle: "Underwriting",
    icon: Shield,
    role: "Underwriter",
    roleDescription: "The decision-maker who reviews your complete file and approves or conditions your loan",
    timeline: "Days 14-18",
    keyAction: "Final approval & clear conditions",
    detailedDescription: "The underwriter is the lender's risk manager. They review your complete file to ensure you meet all loan requirements and the property meets their standards. They may request additional documentation (conditions) before final approval.",
    whatYouDo: [
      "Respond quickly to any underwriting conditions",
      "Provide any additional documents requested",
      "Explain any questions the underwriter has",
      "Wait for final approval (typically 2-5 business days)"
    ],
    whatWeDo: [
      "Submit your complete file to the underwriter",
      "Review the underwriter's conditions and explain them to you",
      "Help you gather any additional documents needed",
      "Submit responses to conditions promptly",
      "Advocate for your loan approval"
    ],
    whatHappens: "The underwriter reviews everything: your credit, income, assets, the property appraisal, and title. They may approve, deny, or request more information. Most loans get approved with some conditions (like additional bank statements or explanations). Once all conditions are cleared, you get final approval.",
    status: "pending",
    color: "text-[#d4af37]",
    bgColor: "bg-zinc-900/95 border-[#d4af37]/50"
  },
  {
    id: 5,
    title: "Funding & Closing",
    shortTitle: "Closing",
    icon: Key,
    role: "Closing Team",
    roleDescription: "Coordinates the final signing and ensures funds are disbursed correctly",
    timeline: "Days 18-21",
    keyAction: "Sign docs & get keys",
    detailedDescription: "This is the final step! You'll sign all the closing documents, the lender funds the loan, and you get the keys to your new home. The closing team coordinates everything to make sure it happens smoothly.",
    whatYouDo: [
      "Review your Closing Disclosure (CD) 3 days before closing",
      "Bring a cashier's check or wire transfer for your down payment and closing costs",
      "Sign all closing documents at the title company",
      "Get your keys and celebrate!"
    ],
    whatWeDo: [
      "Prepare your final Closing Disclosure",
      "Coordinate with the title company on closing date/time",
      "Ensure all final conditions are cleared",
      "Fund the loan after you sign",
      "Celebrate with you!"
    ],
    whatHappens: "You sign the final documents at the title company. The lender wires the funds. The title company records the deed with the county. You get your keys! Our average closing time is 21 days - significantly faster than the industry standard of 30-45 days.",
    status: "pending",
    color: "text-emerald-400",
    bgColor: "bg-zinc-900/95 border-emerald-400/40"
  }
];

export default function LoanProcessFlow() {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  // Calculate progress bar percentages based on step statuses
  const totalSteps = processSteps.length;
  const completeSteps = processSteps.filter(s => s.status === "complete").length;
  const activeSteps = processSteps.filter(s => s.status === "active").length;
  
  const completePercent = (completeSteps / totalSteps) * 100;
  const activePercent = (activeSteps / totalSteps) * 100;
  const pendingPercent = 100 - completePercent - activePercent;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "complete":
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case "active":
        return <Clock className="w-5 h-5 text-primary animate-pulse" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-zinc-600" />;
    }
  };

  return (
    <section className="relative bg-metallic py-12 overflow-hidden" data-testid="section-loan-process">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <div>
          <Image
            src="/images/trust/IMG_6094.webp"
            alt="Mortgage loan process flowchart - Step-by-step guide showing who does what and when in the Orange County home loan process"
            fill
            loading="lazy"
            quality={75}
            className="object-cover grayscale opacity-10"
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/98 via-zinc-950/95 to-zinc-950/98" />
        {/* Metallic overlay effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/2 to-transparent opacity-50"></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-primary font-bold mb-4 tracking-widest uppercase text-base animate-pulse">
            Your Journey to Homeownership
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            21 Days to <span className="text-primary">Close</span>
          </h2>
          <p className="text-zinc-300 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
            Click any step to see the details. No confusion. No surprises.
          </p>
        </div>

        {/* Horizontal Timeline */}
        <div className="relative mb-12">
          <div className="relative w-full max-w-6xl mx-auto py-8">
            {/* Horizontal Timeline Line */}
            <div className="absolute top-1/2 left-0 right-0 h-1.5 bg-zinc-800 transform -translate-y-1/2 z-0 hidden md:block">
              <motion.div
                className="absolute top-0 left-0 h-full origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2, ease: "easeInOut" }}
                style={{ 
                  background: `linear-gradient(to right, 
                    #10b981 0%, 
                    #10b981 ${completePercent}%, 
                    #2fafa9 ${completePercent}%, 
                    #2fafa9 ${completePercent + activePercent}%, 
                    #6b7280 ${completePercent + activePercent}%, 
                    #6b7280 100%)`
                }}
              />
            </div>
            
            {/* Process Steps - Horizontal Layout */}
            <div className="relative flex flex-row justify-between items-center gap-2 md:gap-4 overflow-x-auto pb-4 md:pb-0">
              {processSteps.map((step, index) => {
                const Icon = step.icon;
                const isHovered = hoveredStep === step.id;
                const isExpanded = expandedStep === step.id;
                const isLast = index === processSteps.length - 1;
                
                return (
                  <motion.div
                    key={step.id}
                    className="relative flex flex-col items-center flex-1 min-w-[140px] md:min-w-0"
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0,
                      transition: { 
                        delay: index * 0.2,
                        type: "spring",
                        stiffness: 100,
                        damping: 15
                      }
                    }}
                  >
                    {/* Step Circle with Number/Icon - BIGGER & MORE DYNAMIC */}
                    <div className="relative z-20 flex-shrink-0 mb-6">
                      <motion.div
                        className={`
                          relative z-10 w-20 h-20 md:w-24 md:h-24 rounded-full border-4 border-zinc-900
                          ${step.status === "complete" ? "bg-gradient-to-br from-green-400 to-emerald-600 shadow-2xl shadow-green-500/60" : step.status === "active" ? "bg-gradient-to-br from-primary to-emerald-400 shadow-2xl shadow-primary/60 animate-pulse" : "bg-gradient-to-br from-zinc-700 to-zinc-800 shadow-lg"}
                          flex items-center justify-center text-white font-bold text-xl md:text-2xl
                        `}
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: index * 0.15 + 0.1, type: "spring", stiffness: 150 }}
                        whileHover={{ scale: 1.2, rotate: 5 }}
                      >
                        {step.status === "complete" ? (
                          <CheckCircle2 className="w-10 h-10 md:w-12 md:h-12 text-white" />
                        ) : step.status === "active" ? (
                          <Clock className="w-10 h-10 md:w-12 md:h-12 text-white animate-pulse" />
                        ) : (
                          <span className="text-2xl md:text-3xl">{step.id}</span>
                        )}
                      </motion.div>
                    </div>
                    
                    {/* Connecting Line to Next Step */}
                    {!isLast && (
                      <div className="absolute top-7 md:top-8 left-1/2 right-0 h-0.5 md:h-1 bg-zinc-800 transform -translate-y-1/2 z-0 hidden md:block">
                        <div className={`
                          h-full
                          ${step.status === "complete" ? "bg-green-500/60" : step.status === "active" ? "bg-primary/60" : "bg-zinc-600/60"}
                        `} />
                      </div>
                    )}
                    
                    {/* Step Content Card */}
                    <motion.div
                      onMouseEnter={() => setHoveredStep(step.id)}
                      onMouseLeave={() => setHoveredStep(null)}
                      onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                      whileHover={{ 
                        scale: 1.05,
                        y: -5,
                        transition: { duration: 0.3 }
                      }}
                      className={`
                        relative cursor-pointer group w-full
                        bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900
                        border-3 rounded-2xl p-6 md:p-8
                        transition-all duration-500
                        shadow-2xl shadow-black/60
                        ${step.status === "complete" ? 'border-green-500/70 hover:shadow-green-500/40' : step.status === "active" ? 'border-primary/70 hover:shadow-primary/40' : 'border-zinc-700 hover:border-primary/60'}
                        ${isHovered ? 'shadow-2xl shadow-primary/50 z-20 scale-105 border-primary' : ''}
                        ${isExpanded ? 'z-30 border-primary' : ''}
                        overflow-hidden
                        hover:scale-105
                      `}
                    >
                      
                      {/* Animated background pulse for active step */}
                      {step.status === "active" && (
                        <motion.div
                          className="absolute inset-0 bg-primary/10 rounded-xl"
                          animate={{
                            opacity: [0.3, 0.6, 0.3]
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                        />
                      )}
                      
                      {/* Content - LESS TEXT, MORE VISUAL */}
                      <div className="space-y-4 relative z-10 text-center">
                        <div className="inline-flex items-center justify-center px-4 py-2 text-sm font-bold uppercase tracking-wider text-white bg-primary/80 rounded-full mx-auto shadow-lg">
                          {step.timeline}
                        </div>
                        <div className="flex items-center justify-center mb-3">
                          <Icon className={`w-10 h-10 md:w-12 md:h-12 ${step.color} drop-shadow-lg`} />
                        </div>
                        <h3 className="text-lg md:text-xl font-extrabold text-white uppercase tracking-wide">
                          {step.shortTitle}
                        </h3>
                        <p className="text-sm md:text-base font-bold text-primary">{step.keyAction}</p>
                        {/* Click indicator */}
                        {!isExpanded && (
                          <motion.div
                            className="flex items-center justify-center gap-2 text-white bg-primary/20 border-2 border-primary rounded-full px-6 py-3 text-sm font-bold mt-4"
                            whileHover={{ scale: 1.05 }}
                            animate={{ y: [0, -5, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <ChevronDown className="w-4 h-4" />
                            <span>Click to Expand</span>
                          </motion.div>
                        )}
                        {isExpanded && (
                          <motion.div
                            className="flex items-center justify-center gap-2 text-white bg-zinc-700/50 border-2 border-zinc-600 rounded-full px-6 py-3 text-sm font-bold mt-4"
                            whileHover={{ scale: 1.05 }}
                          >
                            <ChevronUp className="w-4 h-4" />
                            <span>Click to Collapse</span>
                          </motion.div>
                        )}
                      </div>

                      {/* Expandable Details */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                            className="mt-8 pt-8 border-t-2 border-primary/50 overflow-hidden relative z-10"
                          >
                            <div className="space-y-8">
                              <div className="bg-zinc-950/50 rounded-xl p-6 border-2 border-zinc-700/50">
                                <h4 className="text-primary font-bold mb-4 text-base uppercase tracking-wide flex items-center gap-2">
                                  <Info className="w-5 h-5" />
                                  Overview
                                </h4>
                                <p className="text-zinc-200 text-base leading-relaxed">{step.detailedDescription}</p>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-emerald-900/20 rounded-xl p-6 border-2 border-emerald-500/40">
                                  <h4 className="text-emerald-400 font-bold mb-4 text-base uppercase flex items-center gap-2">
                                    <User className="w-5 h-5" />
                                    You Do
                                  </h4>
                                  <ul className="space-y-3">
                                    {step.whatYouDo.map((item, i) => (
                                      <li key={i} className="flex items-start gap-3 text-white text-sm">
                                        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="bg-blue-900/20 rounded-xl p-6 border-2 border-blue-500/40">
                                  <h4 className="text-blue-400 font-bold mb-4 text-base uppercase flex items-center gap-2">
                                    <Shield className="w-5 h-5" />
                                    We Do
                                  </h4>
                                  <ul className="space-y-3">
                                    {step.whatWeDo.map((item, i) => (
                                      <li key={i} className="flex items-start gap-3 text-white text-sm">
                                        <CheckCircle2 className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                              <div className="bg-primary/10 rounded-xl p-6 border-2 border-primary/40">
                                <h4 className="text-primary font-bold mb-4 text-base uppercase flex items-center gap-2">
                                  <ArrowRight className="w-5 h-5" />
                                  What Happens Next
                                </h4>
                                <p className="text-white text-base leading-relaxed">{step.whatHappens}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
        

        {/* Trust & Transparency Section - Smaller with Images */}
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          {/* Real-Time Updates */}
          <motion.div 
            className="relative bg-zinc-900/90 border border-zinc-700 rounded-lg overflow-hidden text-center hover:border-primary/50 transition-colors group"
            whileHover={{ scale: 1.03 }}
          >
            <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
              <Image
                src="/images/trust/client-handshake.webp"
                alt="Real-time communication and updates"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <div className="relative z-10 p-4">
              <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <h4 className="text-white font-bold mb-1 text-sm">Real-Time Updates</h4>
              <p className="text-zinc-100 text-xs">
                Get notified at every step.
              </p>
            </div>
          </motion.div>

          {/* Clear Timeline */}
          <motion.div 
            className="relative bg-zinc-900/90 border border-zinc-700 rounded-lg overflow-hidden text-center hover:border-blue-500/50 transition-colors group"
            whileHover={{ scale: 1.03 }}
          >
            <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
              <Image
                src="/images/trust/IMG_6080.webp"
                alt="Clear timeline and process"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <div className="relative z-10 p-4">
              <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="w-5 h-5 text-blue-400" />
              </div>
              <h4 className="text-white font-bold mb-1 text-sm">Clear Timeline</h4>
              <p className="text-zinc-100 text-xs">
                Average 21-45 days.
              </p>
            </div>
          </motion.div>

          {/* Direct Access */}
          <motion.div 
            className="relative bg-zinc-900/90 border border-zinc-700 rounded-lg overflow-hidden text-center hover:border-green-500/50 transition-colors group"
            whileHover={{ scale: 1.03 }}
          >
            <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
              <Image
                src="/images/hero/IMG_6054.webp"
                alt="Direct access to Enzo"
                fill
                className="object-cover"
                style={{ objectPosition: 'center top' }}
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <div className="relative z-10 p-4">
              <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Phone className="w-5 h-5 text-green-400" />
              </div>
              <h4 className="text-white font-bold mb-1 text-sm">Direct Access</h4>
              <p className="text-zinc-100 text-xs">
                Talk to your loan officer anytime.
              </p>
            </div>
          </motion.div>
        </div>

        {/* CTA - Apply Now - First Introduction */}
        <div className="text-center mt-12">
          <div className="mb-6">
            <p className="text-white text-lg mb-2 font-semibold">Ready to experience the Enzo difference?</p>
            <p className="text-zinc-300 text-sm">See your real numbers with a quick application.</p>
          </div>
          <a
            href="/apply"
            className="btn-luxury inline-flex items-center gap-2 px-8 py-4 rounded-lg text-base font-bold"
          >
            Get My Quote <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
