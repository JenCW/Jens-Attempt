
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  UserPlus, 
  CheckCircle2, 
  Loader2, 
  AlertCircle,
  ArrowRight,
  Sparkles,
  Cog // Added Cog icon for automations
} from "lucide-react";
import { motion } from "framer-motion";
import { setupNewClient } from "@/functions/setupNewClient";

export default function ClientOnboarding() {
  const [formData, setFormData] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    industry: "",
    package_type: "brand",
    package_start_date: new Date().toISOString().split('T')[0],
    brand_setup_fee: 3000,
    automate_setup_fee: 5000,
    nurture_setup_fee: 12500,
    care_plan_monthly: 0, // 0, 297, 497, or custom
    managed_monthly: 0, // For Nurture tier: 1297-1997
    services: [],
    custom_automations: [] // New field for custom add-ons
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const industries = [
    "Technology", "Healthcare", "Finance", "Education", "E-commerce",
    "Manufacturing", "Real Estate", "Legal", "Consulting", "Non-profit",
    "Restaurant/Food", "Fitness/Wellness", "Creative/Design", "Other"
  ];

  const brandServices = [
    { id: "website_cleanup", label: "Website cleanup or facelift" },
    { id: "lead_capture_forms", label: "On-brand lead capture forms" },
    { id: "first_contact_ai", label: "Intelligent first-contact AI (phone + form)" },
    { id: "lead_qualification", label: "Lead qualification logic (questions, signals, prioritization)" },
    { id: "lead_enrichment", label: "Lead enrichment and tagging" },
    { id: "lead_confirmation", label: "Automatic lead confirmation (email or text)" },
    { id: "backend_routing", label: "Website + phone → backend routing" },
    { id: "client_portal", label: "Client portal access" }
  ];

  const automateServices = [
    { id: "multi_channel_followup", label: "Multi-channel follow-up automation" },
    { id: "expanded_qualification", label: "Expanded qualification and routing logic" },
    { id: "ai_call_handling", label: "AI-assisted call handling and sales workflows" },
    { id: "scheduling_intake", label: "Scheduling and intake automation" },
    { id: "client_onboarding", label: "Client onboarding flow" },
    { id: "expanded_portal", label: "Expanded client portal tracking" },
    // Include all Brand services
    ...brandServices
  ];

  const nurtureServices = [
    { id: "brand_cleanup", label: "Brand cleanup and overhaul" },
    { id: "complete_lead_capture", label: "Intelligent lead capture, enrichment, and qualification" },
    { id: "first_contact_ai_sales", label: "Intelligent first-contact AI and sales qualification" },
    { id: "forms_crm_followup", label: "Forms → CRM → follow-up automation" },
    { id: "client_onboarding_internal", label: "Client onboarding and internal workflows" },
    { id: "centralized_portal", label: "Centralized client portal" },
    { id: "ongoing_optimization", label: "Ongoing optimization and support" },
    // Include all Automate services (which includes Brand)
    ...automateServices
  ];

  const availableServices = formData.package_type === "brand" ? brandServices :
                           formData.package_type === "automate" ? automateServices :
                           nurtureServices;

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleServiceChange = (serviceId, checked) => {
    const currentServices = formData.services || [];
    if (checked) {
      handleInputChange("services", [...currentServices, serviceId]);
    } else {
      handleInputChange("services", currentServices.filter(id => id !== serviceId));
    }
  };

  const handleSelectAllServices = () => {
    const currentServices = formData.services || [];
    const allCurrentlySelected = availableServices.every(service => currentServices.includes(service.id));

    if (allCurrentlySelected) {
      // Unselect all
      handleInputChange("services", []);
    } else {
      // Select all
      handleInputChange("services", availableServices.map(service => service.id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null); // Clear previous success message

    try {
      const response = await setupNewClient({ client_data: formData });
      
      if (response.data.success) {
        setSuccess({
          client: response.data.client,
          milestones_created: response.data.milestones_created,
          pages_created: response.data.pages_created
        });
        
        // Reset form to new defaults
        setFormData({
          company_name: "",
          contact_name: "",
          email: "",
          phone: "",
          industry: "",
          package_type: "brand",
          package_start_date: new Date().toISOString().split('T')[0],
          brand_setup_fee: 3000,
          automate_setup_fee: 5000,
          nurture_setup_fee: 12500,
          care_plan_monthly: 0,
          managed_monthly: 0,
          services: [],
          custom_automations: []
        });
      } else {
        setError("Failed to set up client. Please try again.");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    }
    
    setLoading(false);
  };

  const getDeliveryDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 21); // 3 weeks
    return date.toISOString().split('T')[0];
  };

  const getContractEnd = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + 6); // 6 months
    return date.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <img 
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68c3d9ad0a1e2a45af681314/a0d3e8c01_BnFLogo-Rectangle-1.png" 
            alt="Branded+Flow" 
            className="h-12 mx-auto mb-6"
          />
          <h1 className="text-3xl font-bold text-gray-900">Add New Client</h1>
          <p className="text-gray-600">Set up a complete project portal in 30 seconds</p>
        </motion.div>

        {/* Success Message */}
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-green-50 border border-green-200 rounded-lg p-6 space-y-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-semibold text-green-900">
                {success.message || 'Client created successfully!'}
              </h3>
            </div>

            {success.next_steps && (
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <h4 className="font-semibold text-green-900 mb-2">Next Steps:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-green-700">
                  {success.next_steps.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
            )}

            {success.client_profile && (
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-green-900">Generated Client Profile:</h4>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(success.client_profile, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${success.client_profile.client_name}-profile.json`;
                      a.click();
                    }}
                  >
                    Download JSON
                  </Button>
                </div>
                <pre className="text-xs text-gray-700 bg-gray-50 p-3 rounded overflow-auto max-h-64">
                  {JSON.stringify(success.client_profile, null, 2)}
                </pre>
              </div>
            )}
          </motion.div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Main Form */}
        <Card className="bg-white border-gray-200 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#A2E4EB]" />
              Client Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Package Type Selection */}
              <div className="space-y-4">
                <Label>Package Tier *</Label>
                <div className="grid grid-cols-3 gap-4">
                  <div
                    onClick={() => handleInputChange("package_type", "brand")}
                    className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
                      formData.package_type === "brand"
                        ? 'border-[#A2E4EB] bg-cyan-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <h3 className="font-bold text-lg text-gray-900">Brand</h3>
                    <p className="text-sm text-gray-600 mt-1">$2,500 - $3,500</p>
                    <p className="text-xs text-gray-500 mt-2">Website + First-Contact AI</p>
                    <p className="text-xs text-teal-600 mt-1">+ $297/mo Care Plan</p>
                  </div>
                  <div
                    onClick={() => handleInputChange("package_type", "automate")}
                    className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
                      formData.package_type === "automate"
                        ? 'border-[#A2E4EB] bg-cyan-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <h3 className="font-bold text-lg text-gray-900">Automate</h3>
                    <p className="text-sm text-gray-600 mt-1">$4,500 - $6,000</p>
                    <p className="text-xs text-gray-500 mt-2">Lead Follow-Up Automation</p>
                    <p className="text-xs text-teal-600 mt-1">+ $497/mo Care Plan</p>
                  </div>
                  <div
                    onClick={() => handleInputChange("package_type", "nurture")}
                    className={`p-6 border-2 rounded-xl cursor-pointer transition-all relative ${
                      formData.package_type === "nurture"
                        ? 'border-[#A2E4EB] bg-cyan-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-[#A2E4EB] to-blue-500 text-white text-xs px-2 py-1 rounded-full">
                      Most Popular
                    </div>
                    <h3 className="font-bold text-lg text-gray-900">Nurture</h3>
                    <p className="text-sm text-gray-600 mt-1">$10k - $15k setup</p>
                    <p className="text-xs text-gray-500 mt-2">Complete Business Automation</p>
                    <p className="text-xs text-teal-600 mt-1">$1,297 - $1,997/mo</p>
                  </div>
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company_name">Company Name *</Label>
                  <Input
                    id="company_name"
                    placeholder="Acme Industries Inc."
                    value={formData.company_name}
                    onChange={(e) => handleInputChange("company_name", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_name">Contact Name *</Label>
                  <Input
                    id="contact_name"
                    placeholder="John Smith"
                    value={formData.contact_name}
                    onChange={(e) => handleInputChange("contact_name", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@acme.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="(555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Select
                  value={formData.industry}
                  onValueChange={(value) => handleInputChange("industry", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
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

              {/* Tier-Specific Pricing */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="setup_fee">Setup Fee (One-time)</Label>
                  <Input
                    id="setup_fee"
                    type="number"
                    value={
                      formData.package_type === "brand" ? formData.brand_setup_fee :
                      formData.package_type === "automate" ? formData.automate_setup_fee :
                      formData.nurture_setup_fee
                    }
                    onChange={(e) => {
                      const field = `${formData.package_type}_setup_fee`;
                      handleInputChange(field, parseInt(e.target.value));
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthly_fee">Monthly Fee (Optional)</Label>
                  <Input
                    id="monthly_fee"
                    type="number"
                    placeholder={
                      formData.package_type === "brand" ? "297 (Care Plan)" :
                      formData.package_type === "automate" ? "497 (Care Plan)" :
                      "1297-1997 (Managed)"
                    }
                    value={
                      formData.package_type === "nurture" ? formData.managed_monthly :
                      formData.care_plan_monthly
                    }
                    onChange={(e) => {
                      const field = formData.package_type === "nurture" ? "managed_monthly" : "care_plan_monthly";
                      handleInputChange(field, parseInt(e.target.value));
                    }}
                  />
                </div>
              </div>

              {/* Services */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Services Included</Label>
                  <Button 
                    type="button"
                    variant="outline" 
                    size="sm"
                    onClick={handleSelectAllServices}
                    className="text-xs"
                  >
                    {formData.services?.length === availableServices.length ? 'Unselect All' : 'Select All'}
                  </Button>
                </div>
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

              {/* Custom Automations */}
              <div className="space-y-4 border-t-2 border-gray-200 pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-lg flex items-center gap-2">
                      <Cog className="w-5 h-5 text-[#A2E4EB]" />
                      Custom Automations (Optional)
                    </Label>
                    <p className="text-xs text-gray-500 mt-1">Add client-specific automations not in their tier</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const customAutomations = formData.custom_automations || [];
                      handleInputChange("custom_automations", [...customAutomations, { name: "", description: "", monthly_cost: 0 }]);
                    }}
                    className="text-xs"
                  >
                    + Add Automation
                  </Button>
                </div>

                {(formData.custom_automations || []).map((automation, index) => (
                  <div key={index} className="grid md:grid-cols-12 gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="md:col-span-4">
                      <Input
                        placeholder="Automation name (e.g., Lead Scoring)"
                        value={automation.name}
                        onChange={(e) => {
                          const updated = [...(formData.custom_automations || [])];
                          updated[index].name = e.target.value;
                          handleInputChange("custom_automations", updated);
                        }}
                      />
                    </div>
                    <div className="md:col-span-5">
                      <Input
                        placeholder="Description (e.g., AI-powered lead prioritization)"
                        value={automation.description}
                        onChange={(e) => {
                          const updated = [...(formData.custom_automations || [])];
                          updated[index].description = e.target.value;
                          handleInputChange("custom_automations", updated);
                        }}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Input
                        type="number"
                        placeholder="$/mo"
                        value={automation.monthly_cost}
                        onChange={(e) => {
                          const updated = [...(formData.custom_automations || [])];
                          updated[index].monthly_cost = parseInt(e.target.value) || 0;
                          handleInputChange("custom_automations", updated);
                        }}
                      />
                    </div>
                    <div className="md:col-span-1 flex items-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const updated = (formData.custom_automations || []).filter((_, i) => i !== index);
                          handleInputChange("custom_automations", updated);
                        }}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        ✕
                      </Button>
                    </div>
                  </div>
                ))}

                {(!formData.custom_automations || formData.custom_automations.length === 0) && (
                  <div className="text-center py-6 text-sm text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                    No custom automations added yet. Click "+ Add Automation" to add client-specific features.
                  </div>
                )}
              </div>

              {/* Submit */}
              <Button 
                type="submit" 
                disabled={loading || !formData.company_name || !formData.contact_name || !formData.email}
                className="w-full bg-[#A2E4EB] hover:bg-[#A2E4EB]"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Setting up {formData.company_name}...
                  </>
                ) : (
                  <>
                    Create Portal
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
