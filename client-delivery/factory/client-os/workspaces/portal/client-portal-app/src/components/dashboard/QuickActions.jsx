
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  MessageCircle,
  FileText,
  Globe,
  Zap,
  ArrowRight,
  Bell
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const quickActions = [
  {
    title: "Send Us a Message",
    description: "Need to tell us something?",
    icon: MessageCircle,
    url: createPageUrl("Chat"),
    color: "bg-blue-500"
  },
  {
    title: "Update Your Info",
    description: "Add details we need",
    icon: FileText,
    url: createPageUrl("Forms"),
    color: "bg-purple-500"
  },
  {
    title: "Check Your Website",
    description: "See what we're building",
    icon: Globe,
    url: createPageUrl("WebsiteProgress"),
    color: "bg-green-500"
  },
  {
    title: "Your Marketing Flows",
    description: "The automation magic",
    icon: Zap,
    url: createPageUrl("MarketingAutomation"),
    color: "bg-orange-500"
  }
];

export default function QuickActions({ nextAction }) {
  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border-none shadow-xl">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Up Next
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-200 mb-4">Ready to keep this moving?</p>
          <Link to={nextAction.url}>
            <Button variant="secondary" className="w-full bg-white text-gray-800 hover:bg-gray-100">
              {nextAction.text}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-sm border-gray-200/60">
        <CardHeader>
          <CardTitle>Quick Stuff</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {quickActions.map((action, index) => (
            <Link key={index} to={action.url}>
              <Button 
                variant="ghost" 
                className="w-full justify-start h-auto p-4 hover:bg-gray-50"
              >
                <div className={`p-2 rounded-lg ${action.color} mr-3`}>
                  <action.icon className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">{action.title}</div>
                  <div className="text-xs text-gray-500">{action.description}</div>
                </div>
                <ArrowRight className="w-4 h-4 ml-auto text-gray-400" />
              </Button>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
