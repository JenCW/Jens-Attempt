import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Download, Eye, FileText, Users, Target, Lightbulb } from "lucide-react";
import { motion } from "framer-motion";

export default function BrandDeliverableContent({ type }) {
  const content = {
    target_audience: {
      title: "Target Audience & ICP",
      icon: Target,
      sections: [
        {
          title: "Primary Audience Profile",
          content: "Small to medium-sized business owners in the technology and professional services sector, aged 35-55, with annual revenue between $500K-$5M. They are seeking to modernize their brand and digital presence to compete more effectively in their market."
        },
        {
          title: "Demographics",
          items: [
            "Age Range: 35-55 years old",
            "Income: $75K-$250K annually",
            "Education: Bachelor's degree or higher",
            "Location: Urban and suburban areas, primarily US-based",
            "Job Titles: CEO, Founder, Marketing Director, Business Owner"
          ]
        },
        {
          title: "Psychographics",
          items: [
            "Values innovation and efficiency",
            "Seeks professional, modern branding",
            "Willing to invest in quality solutions",
            "Focused on ROI and measurable results",
            "Prefers turnkey solutions over DIY"
          ]
        },
        {
          title: "Pain Points",
          items: [
            "Outdated brand and website not reflecting business quality",
            "Difficulty generating consistent leads online",
            "Limited time and expertise for marketing",
            "Struggling to compete with larger, more established brands",
            "Need for cohesive brand identity across all touchpoints"
          ]
        }
      ]
    },
    buyer_persona: {
      title: "Buyer Persona",
      icon: Users,
      sections: [
        {
          title: "Meet Sarah - The Ambitious Business Owner",
          content: "Sarah is a 42-year-old founder of a boutique consulting firm with 15 employees. She's been in business for 8 years and has grown primarily through referrals, but now wants to scale through digital channels."
        },
        {
          title: "Professional Background",
          items: [
            "Founded her consulting firm 8 years ago",
            "Former corporate executive with 15 years experience",
            "Revenue: $2.5M annually, targeting $5M in 3 years",
            "Team: 15 employees, 5 contractors",
            "Industry: Business consulting & strategy"
          ]
        },
        {
          title: "Goals & Motivations",
          items: [
            "Scale business from $2.5M to $5M revenue",
            "Establish thought leadership in her industry",
            "Generate 3-5 qualified leads per week from website",
            "Build a recognizable brand in her market",
            "Automate marketing to focus on client delivery"
          ]
        },
        {
          title: "Challenges & Frustrations",
          items: [
            "Current website built on outdated platform",
            "Brand doesn't reflect the premium service quality",
            "Wasting time on marketing tasks instead of strategy",
            "Competitors have more polished online presence",
            "No clear way to track marketing ROI"
          ]
        },
        {
          title: "Decision-Making Process",
          items: [
            "Values proven track record and case studies",
            "Prefers monthly retainers over large upfront costs",
            "Seeks partners who understand her industry",
            "Decision timeline: 2-4 weeks after initial consultation",
            "Influences: testimonials, portfolio, expertise demonstration"
          ]
        }
      ]
    },
    brand_strategy: {
      title: "Brand Strategy",
      icon: Lightbulb,
      sections: [
        {
          title: "Brand Positioning",
          content: "Your brand is positioned as the premium, results-driven partner for ambitious business owners who refuse to settle for mediocrity. You combine strategic thinking with flawless execution to deliver brands that not only look exceptional but drive measurable business growth."
        },
        {
          title: "Brand Promise",
          content: "We transform ambitious businesses into market leaders through strategic branding and digital experiences that attract premium clients and drive predictable revenue growth."
        },
        {
          title: "Core Brand Pillars",
          items: [
            "STRATEGIC: Every decision backed by research and data",
            "PREMIUM: High-quality execution in every detail",
            "RESULTS-DRIVEN: Focus on ROI and business outcomes",
            "PARTNERSHIP: Long-term relationships over transactions",
            "INNOVATION: Leveraging cutting-edge tools and approaches"
          ]
        },
        {
          title: "Brand Voice & Tone",
          items: [
            "Confident but not arrogant",
            "Professional yet approachable",
            "Educational and empowering",
            "Direct and honest",
            "Ambitious and forward-thinking"
          ]
        },
        {
          title: "Competitive Differentiation",
          items: [
            "AI-powered marketing automation included in all packages",
            "Fixed monthly pricing with unlimited revisions",
            "Real-time client portal with full transparency",
            "100% US-based team with industry expertise",
            "Results-guaranteed or money-back"
          ]
        },
        {
          title: "Messaging Framework",
          content: "Headline: 'Build a Brand That Drives Revenue'\nSubheadline: 'Premium branding + AI automation for ambitious business owners'\nCTA: 'See how we can 3x your leads in 90 days'"
        }
      ]
    }
  };

  const data = content[type];
  if (!data) return null;

  const Icon = data.icon;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-8 border border-cyan-200"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-cyan-500 rounded-xl">
            <Icon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900">{data.title}</h1>
            <p className="text-gray-600">Completed strategic research and analysis</p>
          </div>
        </div>
        <Badge className="bg-green-500 text-white">
          <CheckCircle2 className="w-4 h-4 mr-1" />
          Completed
        </Badge>
      </motion.div>

      {data.sections.map((section, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {section.content && (
                <p className="text-gray-700 leading-relaxed mb-4">{section.content}</p>
              )}
              {section.items && (
                <ul className="space-y-3">
                  {section.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-cyan-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}

      <Card className="bg-gradient-to-r from-cyan-500 to-blue-600 border-0 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">Need Changes?</h3>
              <p>Request revisions or discuss strategy updates with your team</p>
            </div>
            <div className="flex gap-3">
              <Button className="bg-white text-cyan-600 hover:bg-gray-100">
                <FileText className="w-4 h-4 mr-2" />
                Request Revision
              </Button>
              <Button variant="outline" className="border-white text-white hover:bg-white/10">
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}