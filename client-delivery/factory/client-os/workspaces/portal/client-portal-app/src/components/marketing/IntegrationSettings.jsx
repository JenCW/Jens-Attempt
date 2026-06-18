import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Settings,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Zap,
  Bot,
  RefreshCw, // Icon for QuickBooks
  Folder // Icon for Google Drive
} from "lucide-react";

// Updated list of integrations based on your services
const integrations = [
  {
    id: 1,
    name: "OpenAI (ChatGPT)",
    description: "Powers AI content creation and strategy suggestions.",
    category: "AI & Content",
    status: "connected",
    icon: Bot,
    color: "text-emerald-600",
    bgColor: "bg-emerald-100",
  },
  {
    id: 2,
    name: "Google Drive",
    description: "Syncs brand assets, reports, and documents.",
    category: "File Storage",
    status: "connected",
    icon: Folder,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
  },
  {
    id: 3,
    name: "QuickBooks Online",
    description: "Integrates invoicing and financial data.",
    category: "Finance",
    status: "connected",
    icon: RefreshCw,
    color: "text-green-600",
    bgColor: "bg-green-100",
  },
  {
    id: 4,
    name: "Canva",
    description: "Access and use brand templates for content creation.",
    category: "Design",
    status: "not_connected",
    icon: Zap, // Using Zap as a placeholder, you could find a better one
    color: "text-purple-600",
    bgColor: "bg-purple-100",
  },
  {
    id: 5,
    name: "10Web",
    description: "Manage website hosting, backups, and performance.",
    category: "Website Hosting",
    status: "not_connected",
    icon: Zap, // Placeholder
    color: "text-orange-600",
    bgColor: "bg-orange-100",
  }
];

const statusConfig = {
  connected: { label: "Connected", color: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle2 },
  not_connected: { label: "Not Connected", color: "bg-slate-100 text-slate-800 border-slate-200", icon: AlertCircle },
};

export default function IntegrationSettings() {
  const [integrationStates, setIntegrationStates] = useState(
    integrations.reduce((acc, integration) => ({
      ...acc,
      [integration.id]: integration.status === "connected"
    }), {})
  );

  const toggleIntegration = (id) => {
    setIntegrationStates(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-500" />
          Marketing Integrations
        </CardTitle>
        <p className="text-sm text-slate-500">Connect your tools to automate and streamline your marketing efforts.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {integrations.map((integration) => {
          const statusInfo = statusConfig[integration.status];
          const StatusIcon = statusInfo.icon;
          
          return (
            <div key={integration.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${integration.bgColor}`}>
                  <integration.icon className={`w-5 h-5 ${integration.color}`} />
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h4 className="font-semibold text-slate-900">{integration.name}</h4>
                    <Badge className={`${statusInfo.color} border text-xs`}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {statusInfo.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{integration.description}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {integration.status === "connected" ? (
                  <>
                    <Switch
                      checked={integrationStates[integration.id]}
                      onCheckedChange={() => toggleIntegration(integration.id)}
                    />
                    <Button variant="outline" size="sm" className="gap-2">
                      <Settings className="w-4 h-4" />
                      Configure
                    </Button>
                  </>
                ) : (
                  <Button variant="default" size="sm" className="gap-2 bg-slate-800 hover:bg-slate-900">
                    <ExternalLink className="w-4 h-4" />
                    Connect
                  </Button>
                )}
              </div>
            </div>
          );
        })}
        
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Need help with integrations?</h4>
              <p className="text-sm text-blue-700 mb-3">
                Our team can help you connect your tools for optimal performance.
              </p>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                Request Integration Support
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}