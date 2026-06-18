import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Smartphone,
  Tablet,
  Monitor,
  ExternalLink,
  RefreshCw
} from "lucide-react";

export default function DevicePreview({ selectedDevice, setSelectedDevice }) {
  const devices = [
    { key: "desktop", label: "Desktop", icon: Monitor, width: "100%", height: "600px" },
    { key: "tablet", label: "Tablet", icon: Tablet, width: "768px", height: "600px" },
    { key: "mobile", label: "Mobile", icon: Smartphone, width: "375px", height: "600px" }
  ];

  const currentDevice = devices.find(d => d.key === selectedDevice) || devices[0];

  return (
    <div className="space-y-6">
      {/* Device Controls */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h3 className="text-lg font-semibold text-slate-900">Live Preview</h3>
              <Badge className="bg-green-100 text-green-800 border-green-200">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                Development Site
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
                {devices.map((device) => (
                  <Button
                    key={device.key}
                    variant={selectedDevice === device.key ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setSelectedDevice(device.key)}
                    className="flex items-center gap-2 px-3"
                  >
                    <device.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{device.label}</span>
                  </Button>
                ))}
              </div>
              <Button variant="outline" size="sm">
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Frame */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60 overflow-hidden">
        <CardContent className="p-0">
          <div className="bg-slate-100 p-6 flex justify-center">
            <div 
              className="bg-white rounded-lg shadow-xl border overflow-hidden transition-all duration-300"
              style={{ 
                width: currentDevice.width,
                maxWidth: "100%",
                height: currentDevice.height
              }}
            >
              <div className="bg-slate-200 p-3 border-b flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                </div>
                <div className="flex-1 mx-4 bg-white rounded px-3 py-1 text-sm text-slate-600">
                  https://preview.yoursite.com
                </div>
              </div>
              
              {/* Website Preview Content */}
              <div className="h-full bg-gradient-to-b from-blue-50 to-white relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-4 p-8">
                    <div className="w-16 h-16 bg-blue-500 rounded-full mx-auto flex items-center justify-center">
                      <Monitor className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">Your Website Preview</h2>
                    <p className="text-slate-600 max-w-md">
                      This is where your live website preview will appear once development begins. 
                      You'll be able to interact with the actual site and leave feedback.
                    </p>
                    <Badge className="bg-blue-100 text-blue-800">
                      Coming Soon
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Info */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
          <CardHeader>
            <CardTitle className="text-lg">Preview Features</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                Real-time updates as development progresses
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                Multi-device responsive testing
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                Interactive feedback and commenting
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                Live chat with development team
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
          <CardHeader>
            <CardTitle className="text-lg">Current Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Design Phase</span>
                <Badge className="bg-green-100 text-green-800">Complete</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Development Setup</span>
                <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Content Integration</span>
                <Badge className="bg-gray-100 text-gray-800">Pending</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}