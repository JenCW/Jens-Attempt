import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { mockClientData, mockUserData } from "@/data/clientData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  TrendingUp,
  Users,
  Target,
  Zap,
  MessageSquare,
  FileText,
  Calendar,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Activity,
  Bell,
  Eye,
  Palette,
  Rocket,
  Mail,
  Sparkles,
  Edit3,
  CheckCircle,
  Phone
} from "lucide-react";
import { motion } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import ProjectStats from '@/components/dashboard/ProjectStats';

export default function Dashboard() {
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setClient(mockClientData);
      setLoading(false);
    }, 500);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#A2E4EB] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#353D3D] font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const packageType = client?.package_type || "brand";
  const activeAutomations = client?.automations?.active || [];

  // Automation definitions with icons (not tier-restricted)
  const automationDefinitions = {
    website_cleanup: {
      title: "Website Cleanup",
      description: "Professional website refresh and optimization",
      icon: Eye
    },
    lead_capture_forms: {
      title: "Lead Capture Forms",
      description: "On-brand forms that convert",
      icon: FileText
    },
    first_contact_ai: {
      title: "AI First Contact",
      description: "Intelligent phone + form handling",
      icon: MessageSquare
    },
    lead_qualification: {
      title: "Lead Qualification",
      description: "Automated lead scoring",
      icon: Target
    },
    lead_enrichment: {
      title: "Lead Enrichment",
      description: "Automatic data enrichment",
      icon: Sparkles
    },
    lead_confirmation: {
      title: "Lead Confirmation",
      description: "Automated follow-up",
      icon: CheckCircle
    },
    backend_routing: {
      title: "Lead Routing",
      description: "Smart distribution to your team",
      icon: Zap
    },
    client_portal: {
      title: "Client Portal",
      description: "Real-time tracking and updates",
      icon: Rocket
    },
    multi_channel_followup: {
      title: "Multi-Channel Follow-up",
      description: "Email, SMS, and voice automation",
      icon: Mail
    },
    ai_call_handling: {
      title: "AI Call Handling",
      description: "24/7 intelligent phone answering",
      icon: Phone
    },
    forms_crm_followup: {
      title: "CRM Follow-up",
      description: "Automatic CRM sync and nurture",
      icon: Zap
    },
    ongoing_optimization: {
      title: "Ongoing Optimization",
      description: "Continuous performance improvements",
      icon: TrendingUp
    },
    brand_cleanup: {
      title: "Brand Overhaul",
      description: "Complete brand refresh",
      icon: Palette
    },
    content_creation: {
      title: "Content Creation",
      description: "Monthly blog posts and social content",
      icon: Edit3
    },
    content_calendar: {
      title: "Content Calendar",
      description: "Strategic content planning",
      icon: Calendar
    },
    performance_analytics: {
      title: "Advanced Analytics",
      description: "Daily KPI tracking and insights",
      icon: BarChart3
    },
    marketing_automations: {
      title: "Marketing Automations",
      description: "End-to-end marketing automation",
      icon: Zap
    },
    monthly_strategy: {
      title: "Strategy Sessions",
      description: "Monthly expert guidance",
      icon: Users
    }
  };

  // Mock KPI data — Meridian Custom Homes (builder demo)
  const kpis = {
    revenue: 3200000,
    revenueChange: 22.0,
    leads: 14,
    leadsChange: 40.0,
    conversions: 3,
    conversionsChange: 50.0,
  };

  const chartData = Array.from({ length: 30 }, (_, i) => ({
    value: Math.floor(Math.random() * 200) + 800,
  }));

  const tierLabels = {
    brand: "Brand Build",
    automate: "Automate Tier",
    nurture: "Nurture Tier",
    foundation: "Foundation Build"
  };

  const recentActivity = [
    {
      type: "lead",
      message: "New inquiry: custom home build in Coto de Caza",
      time: "3 hours ago",
      icon: Users,
      color: "text-blue-600"
    },
    {
      type: "automation",
      message: "Referral check-in sent to 4 past clients",
      time: "1 day ago",
      icon: Zap,
      color: "text-green-600"
    },
    {
      type: "content",
      message: "Past client responded: 'Happy to refer you to the Garcias'",
      time: "2 days ago",
      icon: FileText,
      color: "text-purple-600"
    }
  ];

  // Milestones for project status (from Airtable/API later)
  const mockMilestones = [
    { id: "1", title: "Brand & website", status: "completed" },
    { id: "2", title: "Lead capture & qualification", status: "completed" },
    { id: "3", title: "Nurture & referral system", status: "in_progress" },
    { id: "4", title: "Full pipeline live", status: "pending" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Header */}
      <div className="bg-white border-b-2 border-gray-300 shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge className="bg-[#E8BD00] text-[#353D3D] hover:bg-[#E8BD00] text-sm px-3 py-1 font-semibold">
                  {tierLabels[packageType]}
                </Badge>
                <Badge className="bg-green-100 text-green-800 hover:bg-green-100 text-sm px-3 py-1 font-semibold">
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  {activeAutomations.length} Automations Active
                </Badge>
              </div>
              <h1 className="text-5xl font-black text-[#353D3D] mb-3 tracking-tight">
                Welcome back, {client?.contact_name || "there"}!
              </h1>
              <p className="text-gray-600 text-xl font-medium">
                Performance overview for {client?.business_name}
              </p>
            </div>
            <Button className="bg-[#A2E4EB] hover:bg-[#A2E4EB]/90 text-[#353D3D] font-semibold px-6 py-6 text-base">
              <MessageSquare className="w-5 h-5 mr-2" />
              Contact Us
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Client project status — BrandedFlow */}
            <div>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-[#353D3D] mb-2">Project status</h2>
                <div className="h-1 w-20 bg-[#E8BD00] rounded-full"></div>
              </div>
              <ProjectStats client={client} milestones={mockMilestones} />
            </div>

            {/* Content — BrandedFlow */}
            <div>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-[#353D3D] mb-2">Content</h2>
                <div className="h-1 w-20 bg-[#E8BD00] rounded-full"></div>
              </div>
              <Card className="border border-gray-200 shadow-sm bg-white overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-gradient-to-r from-[#A2E4EB]/10 to-[#E8BD00]/10">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-[#A2E4EB]/20 rounded-xl">
                        <Sparkles className="w-6 h-6 text-[#353D3D]" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#353D3D] mb-1">AI Content Studio</h3>
                        <p className="text-sm text-gray-600">
                          Request blog posts, social content, and more. Get AI-powered ideas and drafts from BrandedFlow.
                        </p>
                      </div>
                    </div>
                    <Link to={createPageUrl("ContentCreator")}>
                      <Button className="bg-[#353D3D] hover:bg-[#353D3D]/90 text-white shrink-0">
                        Open Content Studio
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* KPI Section */}
            <div>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-[#353D3D] mb-2">Key Metrics</h2>
                <div className="h-1 w-20 bg-[#E8BD00] rounded-full"></div>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
              <KPICard
                title="Revenue"
                value={`$${kpis.revenue.toLocaleString()}`}
                change={kpis.revenueChange}
                icon={DollarSign}
                data={chartData}
              />
              <KPICard
                title="New Leads"
                value={kpis.leads}
                change={kpis.leadsChange}
                icon={Users}
                data={chartData}
              />
              <KPICard
                title="Conversions"
                value={kpis.conversions}
                change={kpis.conversionsChange}
                icon={Target}
                data={chartData}
              />
            </div>
            </div>

            {/* Performance Section */}
            <div>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-[#353D3D] mb-2">Performance Details</h2>
                <div className="h-1 w-20 bg-[#E8BD00] rounded-full"></div>
              </div>
            <Card className="border border-gray-200 shadow-sm bg-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Link to={createPageUrl("Reports")}>
                    <Button variant="outline" size="sm" className="text-[#353D3D]">
                      View Full Report
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Website Visits</span>
                      <span className="font-semibold text-[#353D3D]">1,204</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Form Submissions</span>
                      <span className="font-semibold text-[#353D3D]">89</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Phone Calls</span>
                      <span className="font-semibold text-[#353D3D]">38</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Email Open Rate</span>
                      <span className="font-semibold text-green-600">67%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Click-through Rate</span>
                      <span className="font-semibold text-green-600">23%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Response Time</span>
                      <span className="font-semibold text-green-600">&lt; 2 min</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            </div>

            {/* Services Section */}
            <div>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-[#353D3D] mb-2">Active Services</h2>
                <div className="h-1 w-20 bg-[#E8BD00] rounded-full"></div>
              </div>
            <Card className="border border-gray-200 shadow-sm bg-white">
              <CardHeader>
                <div className="flex items-center justify-end">
                  <Link to={createPageUrl("MarketingAutomation")}>
                    <Button variant="outline" size="sm" className="text-[#353D3D]">
                      View All Automations
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeAutomations.map((automationKey) => {
                    const automation = automationDefinitions[automationKey];
                    if (!automation) return null;

                    const Icon = automation.icon;
                    return (
                      <motion.div
                        key={automationKey}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 border border-gray-200 rounded-lg hover:border-[#A2E4EB] hover:shadow-md transition-all bg-white group"
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-[#A2E4EB]/10 rounded-lg group-hover:bg-[#A2E4EB]/20 transition-colors">
                            <Icon className="w-5 h-5 text-[#353D3D]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-[#353D3D] text-sm mb-1">
                              {automation.title}
                            </h3>
                            <p className="text-xs text-gray-600 leading-relaxed">
                              {automation.description}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <div>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-[#353D3D] mb-1">Quick Actions</h3>
                <div className="h-0.5 w-16 bg-[#A2E4EB] rounded-full"></div>
              </div>
            <Card className="border border-gray-200 shadow-sm bg-white">
              <CardContent className="space-y-2 pt-6">
                <Link to={createPageUrl("Reports")}>
                  <Button variant="outline" className="w-full justify-start text-[#353D3D] hover:bg-[#A2E4EB]/10">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Reports
                  </Button>
                </Link>
                <Link to={createPageUrl("MonthlyContent")}>
                  <Button variant="outline" className="w-full justify-start text-[#353D3D] hover:bg-[#A2E4EB]/10">
                    <Calendar className="w-4 h-4 mr-2" />
                    Content Calendar
                  </Button>
                </Link>
                <Link to={createPageUrl("Deliverables")}>
                  <Button variant="outline" className="w-full justify-start text-[#353D3D] hover:bg-[#A2E4EB]/10">
                    <FileText className="w-4 h-4 mr-2" />
                    Deliverables
                  </Button>
                </Link>
                <Link to={createPageUrl("Contact")}>
                  <Button variant="outline" className="w-full justify-start text-[#353D3D] hover:bg-[#A2E4EB]/10">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Contact Support
                  </Button>
                </Link>
              </CardContent>
            </Card>
            </div>

            {/* Recent Activity */}
            <div>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-[#353D3D] mb-1 flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  Recent Activity
                </h3>
                <div className="h-0.5 w-16 bg-[#A2E4EB] rounded-full"></div>
              </div>
            <Card className="border border-gray-200 shadow-sm bg-white">
              <CardContent className="space-y-4 pt-6">
                {recentActivity.map((activity, index) => {
                  const Icon = activity.icon;
                  return (
                    <div key={index} className="flex gap-3">
                      <div className={`p-2 rounded-lg ${activity.color} bg-opacity-10`}>
                        <Icon className={`w-4 h-4 ${activity.color}`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-[#353D3D] font-medium">{activity.message}</p>
                        <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
            </div>

            {/* Package Info */}
            <div>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-[#353D3D] mb-1">Your Package</h3>
                <div className="h-0.5 w-16 bg-[#A2E4EB] rounded-full"></div>
              </div>
            <Card className="border border-gray-200 shadow-sm bg-gradient-to-br from-[#A2E4EB]/10 to-[#E8BD00]/10">
              <CardContent className="pt-6">
                <div className="text-center">
                  <Badge className="bg-[#E8BD00] text-[#353D3D] hover:bg-[#E8BD00] mb-3">
                    {tierLabels[packageType]}
                  </Badge>
                  <p className="text-2xl font-bold text-[#353D3D] mb-1">
                    ${client?.pricing?.managed_monthly || 0}/mo
                  </p>
                  <p className="text-sm text-gray-600 mb-4">
                    {activeAutomations.length} automations active
                  </p>
                  <Button variant="outline" size="sm" className="w-full text-[#353D3D]">
                    Upgrade Package
                  </Button>
                </div>
              </CardContent>
            </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// KPI Card Component
function KPICard({ title, value, change, icon: Icon, data }) {
  const isPositive = change >= 0;

  return (
    <Card className="border border-gray-200 shadow-sm hover:shadow-md transition-shadow bg-white">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-[#A2E4EB]/10 rounded-lg">
            <Icon className="w-6 h-6 text-[#353D3D]" />
          </div>
          <Badge className={`${isPositive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {isPositive ? '+' : ''}{change}%
          </Badge>
        </div>
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-[#353D3D]">{value}</p>
        </div>
        <ResponsiveContainer width="100%" height={60}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`gradient-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#A2E4EB" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#A2E4EB" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke="#A2E4EB"
              fill={`url(#gradient-${title})`}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// Service Status Item Component
function ServiceStatusItem({ icon: Icon, title, status, count }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-[#A2E4EB]/10 rounded-lg">
          <Icon className="w-4 h-4 text-[#353D3D]" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#353D3D]">{title}</p>
          <p className="text-xs text-gray-600">{count}</p>
        </div>
      </div>
      <Badge className="bg-green-100 text-green-800 text-xs">
        {status}
      </Badge>
    </div>
  );
}
