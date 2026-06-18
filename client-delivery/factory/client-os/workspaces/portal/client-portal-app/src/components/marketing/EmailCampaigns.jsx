import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Mail, 
  Send, 
  Eye,
  Users,
  TrendingUp,
  Calendar,
  Plus,
  Edit,
  Copy
} from "lucide-react";

const campaigns = [
  {
    id: 1,
    subject: "Welcome to Our Community!",
    type: "Welcome Email",
    status: "sent",
    sent: 156,
    opens: 89,
    clicks: 23,
    openRate: "57.1%",
    clickRate: "14.7%",
    sentDate: "2024-01-15"
  },
  {
    id: 2,
    subject: "New Features You'll Love",
    type: "Newsletter",
    status: "scheduled",
    sent: 0,
    opens: 0,
    clicks: 0,
    openRate: "—",
    clickRate: "—",
    sentDate: "2024-01-20"
  },
  {
    id: 3,
    subject: "Special Offer - 30% Off",
    type: "Promotion",
    status: "draft",
    sent: 0,
    opens: 0,
    clicks: 0,
    openRate: "—",
    clickRate: "—",
    sentDate: null
  }
];

const statusColors = {
  sent: "bg-green-100 text-green-800 border-green-200",
  scheduled: "bg-blue-100 text-blue-800 border-blue-200",
  draft: "bg-yellow-100 text-yellow-800 border-yellow-200"
};

const campaignTemplates = [
  { name: "Newsletter", description: "Regular updates for subscribers" },
  { name: "Product Launch", description: "Announce new products/services" },
  { name: "Event Invitation", description: "Webinar or event promotion" },
  { name: "Customer Survey", description: "Gather feedback from clients" }
];

export default function EmailCampaigns() {
  const [showTemplates, setShowTemplates] = useState(false);

  return (
    <div className="space-y-6">
      {/* Campaign Performance Overview */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-600 text-white border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Mail className="w-6 h-6" />
            Email Campaign Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">3</div>
              <div className="text-purple-100">Total Campaigns</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">156</div>
              <div className="text-purple-100">Emails Sent</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">57.1%</div>
              <div className="text-purple-100">Avg. Open Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">14.7%</div>
              <div className="text-purple-100">Avg. Click Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create Campaign Actions */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Email Campaigns</h3>
              <p className="text-slate-600">Create and manage your email marketing campaigns</p>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="outline"
                onClick={() => setShowTemplates(!showTemplates)}
              >
                <Eye className="w-4 h-4 mr-2" />
                Templates
              </Button>
              <Button className="bg-purple-500 hover:bg-purple-600">
                <Plus className="w-4 h-4 mr-2" />
                New Campaign
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaign Templates (Show/Hide) */}
      {showTemplates && (
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
          <CardHeader>
            <CardTitle>Campaign Templates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {campaignTemplates.map((template, index) => (
                <div key={index} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-slate-900">{template.name}</h4>
                      <p className="text-sm text-slate-600">{template.description}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-purple-600">
                      Use Template
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Campaigns List */}
      <div className="space-y-4">
        {campaigns.map((campaign) => (
          <Card key={campaign.id} className="bg-white/80 backdrop-blur-sm border-slate-200/60 hover:shadow-lg transition-all">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-slate-900">{campaign.subject}</h3>
                    <Badge className={`${statusColors[campaign.status]} border text-xs`}>
                      {campaign.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600">{campaign.type}</p>
                  {campaign.sentDate && (
                    <p className="text-xs text-slate-500 mt-1">
                      {campaign.status === "scheduled" ? "Scheduled for: " : "Sent: "} 
                      {new Date(campaign.sentDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Copy className="w-4 h-4" />
                  </Button>
                  {campaign.status === "draft" && (
                    <Button size="sm" className="bg-purple-500 hover:bg-purple-600">
                      <Send className="w-4 h-4 mr-2" />
                      Send
                    </Button>
                  )}
                </div>
              </div>

              {campaign.status === "sent" && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div className="text-center p-3 bg-slate-50 rounded-lg">
                    <div className="font-semibold text-slate-900">{campaign.sent}</div>
                    <div className="text-slate-500">Sent</div>
                  </div>
                  <div className="text-center p-3 bg-slate-50 rounded-lg">
                    <div className="font-semibold text-slate-900">{campaign.opens}</div>
                    <div className="text-slate-500">Opens</div>
                  </div>
                  <div className="text-center p-3 bg-slate-50 rounded-lg">
                    <div className="font-semibold text-slate-900">{campaign.clicks}</div>
                    <div className="text-slate-500">Clicks</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="font-semibold text-blue-900">{campaign.openRate}</div>
                    <div className="text-blue-600">Open Rate</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="font-semibold text-green-900">{campaign.clickRate}</div>
                    <div className="text-green-600">Click Rate</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Email Best Practices */}
      <Card className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Email Marketing Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-2">
              <h4 className="font-semibold">Subject Lines</h4>
              <p className="text-blue-100">Keep them under 50 characters and create curiosity</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Send Timing</h4>
              <p className="text-blue-100">Tuesday-Thursday, 10 AM - 2 PM typically perform best</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Mobile Optimization</h4>
              <p className="text-blue-100">60% of emails are opened on mobile devices</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}