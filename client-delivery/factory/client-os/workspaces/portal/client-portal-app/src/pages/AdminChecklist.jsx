import React from 'react';
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, Clock, Construction, UserPlus } from "lucide-react";

const StatusBadge = ({ status }) => {
  const config = {
    "Done": { icon: CheckCircle2, color: "text-green-600 bg-green-100", label: "Done" },
    "In Progress": { icon: Clock, color: "text-blue-600 bg-blue-100", label: "In Progress" },
    "To-Do": { icon: AlertCircle, color: "text-red-600 bg-red-100", label: "To-Do" }
  };
  const current = config[status] || { icon: AlertCircle, color: "text-gray-600 bg-gray-100", label: "Unknown" };
  const Icon = current.icon;

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${current.color}`}>
      <Icon className="w-4 h-4" />
      <span>{current.label}</span>
    </div>
  );
};

const ChecklistItem = ({ title, description, status }) => (
  <div className="flex items-start gap-4 p-4 border border-slate-200 rounded-lg bg-white">
    <div className="flex-1">
      <h3 className="font-semibold text-slate-800">{title}</h3>
      <p className="text-sm text-slate-600 mt-1">{description}</p>
    </div>
    <StatusBadge status={status} />
  </div>
);

const checklistData = {
  "Critical Path": [
    {
      title: "Client Onboarding Flow",
      description: "The #1 priority. Admin-only page to create a new client, which automatically sets up their default milestones, pages, and projects. This is now complete and functional.",
      status: "Done"
    }
  ],
  "Dashboard": [
    {
      title: "Dynamic Stats",
      description: "The dashboard cards are there, but we need to ensure all stats (e.g., 'Milestones', 'Completion %') are 100% live and update instantly when data changes elsewhere.",
      status: "In Progress"
    },
    {
      title: "Quick Action Links",
      description: "Verify that every button in the 'Quick Actions' card navigates to the correct page.",
      status: "Done"
    }
  ],
  "Branding Pillar": [
    {
      title: "Website Feedback System",
      description: "The comment system needs to be connected to the specific website page being viewed, not a hardcoded value.",
      status: "In Progress"
    },
    {
      title: "Brand Asset Manager",
      description: "File upload, drag-and-drop, and deletion are fully functional.",
      status: "Done"
    },
     {
      title: "Project Forms",
      description: "Client can fill out their information, and it successfully saves and reloads.",
      status: "Done"
    }
  ],
  "Automation Pillar": [
     {
      title: "Brand & AI Tools (Embedded App)",
      description: "Your external BrandFlow app is successfully embedded and loading correctly.",
      status: "Done"
    },
     {
      title: "Content Engine",
      description: "The AI content generator is functional and returns content based on user input.",
      status: "Done"
    },
    {
      title: "Lead Gen & Sales Page",
      description: "This page contains placeholder content. We need to either build out the features or simplify it to reflect what's currently available.",
      status: "To-Do"
    }
  ],
  "The Package Pillar": [
    {
      title: "Real-Time Chat",
      description: "The chat system is fully functional for client-team communication.",
      status: "Done"
    },
    {
      title: "Billing & Invoices",
      description: "The page connects to a backend function, but needs to be tested with a live client ID and handle potential errors gracefully.",
      status: "In Progress"
    }
  ],
  "Final Polish": [
     {
      title: "Data Consistency",
      description: "Ensure that updating information in one part of the app (e.g., Client Name in Forms) is reflected everywhere else (e.g., the sidebar).",
      status: "In Progress"
    },
    {
      title: "Mobile Responsiveness",
      description: "Review every page on a mobile device to ensure all elements are usable and look professional.",
      status: "In Progress"
    }
  ]
};

export default function AdminChecklist() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <Construction className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-slate-900">Portal Completion Checklist</h1>
          <p className="text-slate-600 mt-2">Our roadmap to a sales-ready client portal. Here's what's left.</p>
          <Link to={createPageUrl("ClientOnboarding")}>
            <Button className="mt-4 bg-cyan-500 hover:bg-cyan-600">
              <UserPlus className="w-4 h-4 mr-2" />
              Add New Client
            </Button>
          </Link>
        </div>

        {Object.entries(checklistData).map(([category, items]) => (
          <Card key={category} className="bg-white/50 backdrop-blur-sm border-slate-200/60">
            <CardHeader>
              <CardTitle>{category}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {items.map(item => (
                <ChecklistItem key={item.title} {...item} />
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}