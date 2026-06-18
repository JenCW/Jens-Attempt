import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function BrandingForm({ formData, onInputChange }) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="brand_colors">Brand Colors</Label>
        <Input
          id="brand_colors"
          placeholder="e.g., #2563eb, #1e40af, #f8fafc or Blue, Navy, Light Gray"
          value={formData.brand_colors}
          onChange={(e) => onInputChange("brand_colors", e.target.value)}
        />
        <p className="text-sm text-slate-500">
          Enter hex codes or color names separated by commas
        </p>
      </div>

      <div className="space-y-2">
        <Label>Brand Style Preferences</Label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {["Modern", "Classic", "Minimalist", "Bold", "Elegant", "Playful"].map((style) => (
            <div
              key={style}
              className="p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors text-center"
            >
              <span className="text-sm font-medium">{style}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Logo & Assets</Label>
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
          <div className="space-y-2">
            <p className="text-sm text-slate-600">Upload your logo and brand assets</p>
            <p className="text-xs text-slate-500">JPG, PNG, SVG up to 10MB</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Inspiration & References</Label>
        <Textarea
          placeholder="Share links to websites, designs, or describe the look and feel you're going for..."
          className="h-24"
        />
      </div>
    </div>
  );
}