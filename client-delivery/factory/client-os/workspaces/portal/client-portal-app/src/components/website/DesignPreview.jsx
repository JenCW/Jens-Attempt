import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  ExternalLink, 
  Eye,
  Heart,
  MessageCircle,
  Smartphone,
  Tablet,
  Monitor
} from "lucide-react";

const designMockups = [
  {
    id: 1,
    title: "Homepage Design",
    version: "v3.2",
    status: "approved",
    image: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800&h=600&fit=crop",
    description: "Latest homepage design with hero section and feature highlights",
    likes: 12,
    comments: 3
  },
  {
    id: 2,
    title: "About Page Layout",
    version: "v2.1",
    status: "in_review",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop",
    description: "Clean about page layout with team section and company story",
    likes: 8,
    comments: 5
  },
  {
    id: 3,
    title: "Services Page",
    version: "v1.4",
    status: "draft",
    image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&h=600&fit=crop",
    description: "Service offerings with interactive elements and pricing cards",
    likes: 6,
    comments: 2
  },
  {
    id: 4,
    title: "Contact Form",
    version: "v2.0",
    status: "approved",
    image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&h=600&fit=crop",
    description: "User-friendly contact form with map integration",
    likes: 15,
    comments: 1
  }
];

const statusColors = {
  approved: "bg-green-100 text-green-800 border-green-200",
  in_review: "bg-yellow-100 text-yellow-800 border-yellow-200",
  draft: "bg-gray-100 text-gray-800 border-gray-200"
};

export default function DesignPreview({ client }) {
  const [selectedView, setSelectedView] = useState("desktop");

  const viewOptions = [
    { key: "desktop", label: "Desktop", icon: Monitor },
    { key: "tablet", label: "Tablet", icon: Tablet },
    { key: "mobile", label: "Mobile", icon: Smartphone }
  ];

  return (
    <div className="space-y-6">
      {/* View Toggle */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Design Mockups</h3>
            <div className="flex gap-2">
              {viewOptions.map((option) => (
                <Button
                  key={option.key}
                  variant={selectedView === option.key ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedView(option.key)}
                  className="flex items-center gap-2"
                >
                  <option.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{option.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Design Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {designMockups.map((design) => (
          <Card key={design.id} className="bg-white/80 backdrop-blur-sm border-slate-200/60 hover:shadow-lg transition-all group">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{design.title}</CardTitle>
                  <p className="text-sm text-slate-600 mt-1">{design.description}</p>
                </div>
                <Badge className={`${statusColors[design.status]} border text-xs`}>
                  {design.status.replace('_', ' ')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative overflow-hidden rounded-lg bg-slate-100 aspect-video group-hover:scale-105 transition-transform">
                <img
                  src={design.image}
                  alt={design.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button size="sm" className="bg-white text-slate-900 hover:bg-white/90">
                    <Eye className="w-4 h-4 mr-2" />
                    View Full Size
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <Heart className="w-4 h-4" />
                    {design.likes}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4" />
                    {design.comments}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {design.version}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Updates */}
      <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-none shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Latest Updates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-sm">Homepage design approved and ready for development</span>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30 ml-auto">
                2 hours ago
              </Badge>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
              <span className="text-sm">About page layout submitted for your review</span>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30 ml-auto">
                1 day ago
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}