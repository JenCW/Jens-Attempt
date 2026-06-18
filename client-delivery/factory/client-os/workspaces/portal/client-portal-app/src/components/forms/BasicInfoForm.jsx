import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function BasicInfoForm({ formData, onInputChange }) {
  const industries = [
    "Technology", "Healthcare", "Finance", "Education", "E-commerce",
    "Manufacturing", "Real Estate", "Legal", "Consulting", "Non-profit",
    "Restaurant/Food", "Fitness/Wellness", "Creative/Design", "Other"
  ];

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="company_name">Company Name *</Label>
          <Input
            id="company_name"
            placeholder="Your company name"
            value={formData.company_name}
            onChange={(e) => onInputChange("company_name", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact_name">Contact Name *</Label>
          <Input
            id="contact_name"
            placeholder="Your full name"
            value={formData.contact_name}
            onChange={(e) => onInputChange("contact_name", e.target.value)}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            placeholder="your@email.com"
            value={formData.email}
            onChange={(e) => onInputChange("email", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            placeholder="(555) 123-4567"
            value={formData.phone}
            onChange={(e) => onInputChange("phone", e.target.value)}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="industry">Industry</Label>
          <Select
            value={formData.industry}
            onValueChange={(value) => onInputChange("industry", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select your industry" />
            </SelectTrigger>
            <SelectContent>
              {industries.map((industry) => (
                <SelectItem key={industry} value={industry.toLowerCase()}>
                  {industry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="website_url">Current Website</Label>
          <Input
            id="website_url"
            placeholder="https://yourwebsite.com"
            value={formData.website_url}
            onChange={(e) => onInputChange("website_url", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}