import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function ProjectDetailsForm({ formData, onInputChange }) {
  const availableServices = [
    { id: "website_design", label: "Website Design" },
    { id: "website_development", label: "Website Development" },
    { id: "marketing_automation", label: "Marketing Automation" },
    { id: "lead_generation", label: "Lead Generation" },
    { id: "seo", label: "SEO Optimization" },
    { id: "content_creation", label: "Content Creation" }
  ];

  const handleServiceChange = (serviceId, checked) => {
    const currentServices = formData.services || [];
    if (checked) {
      onInputChange("services", [...currentServices, serviceId]);
    } else {
      onInputChange("services", currentServices.filter(id => id !== serviceId));
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Label>Services Needed</Label>
        <div className="grid md:grid-cols-2 gap-4">
          {availableServices.map((service) => (
            <div key={service.id} className="flex items-center space-x-2">
              <Checkbox
                id={service.id}
                checked={formData.services?.includes(service.id) || false}
                onCheckedChange={(checked) => handleServiceChange(service.id, checked)}
              />
              <Label htmlFor={service.id} className="text-sm font-normal">
                {service.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="project_start_date">Preferred Start Date</Label>
          <Input
            id="project_start_date"
            type="date"
            value={formData.project_start_date}
            onChange={(e) => onInputChange("project_start_date", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="target_completion_date">Target Completion</Label>
          <Input
            id="target_completion_date"
            type="date"
            value={formData.target_completion_date}
            onChange={(e) => onInputChange("target_completion_date", e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="goals">Project Goals & Objectives</Label>
        <Textarea
          id="goals"
          placeholder="Describe what you want to achieve with this project..."
          value={formData.goals}
          onChange={(e) => onInputChange("goals", e.target.value)}
          className="h-32"
        />
      </div>
    </div>
  );
}