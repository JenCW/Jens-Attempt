
import React, { useState, useEffect } from "react";
import { Client } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Save, 
  CheckCircle2,
  Building2,
  User,
  Globe,
  Target,
  Palette,
  Users
} from "lucide-react";
import { motion } from "framer-motion";

import BasicInfoForm from "../components/forms/BasicInfoForm";
import ProjectDetailsForm from "../components/forms/ProjectDetailsForm";
import BrandingForm from "../components/forms/BrandingForm";
import FormProgress from "../components/forms/FormProgress";

const formSections = [
  { key: "basic", label: "Basic Information", icon: Building2 },
  { key: "project", label: "Project Details", icon: Target },
  { key: "branding", label: "Branding & Style", icon: Palette },
  { key: "audience", label: "Target Audience", icon: Users }
];

export default function Forms() {
  const [client, setClient] = useState(null);
  const [activeSection, setActiveSection] = useState("basic");
  const [formData, setFormData] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    industry: "",
    website_url: "",
    services: [],
    project_start_date: "",
    target_completion_date: "",
    goals: "",
    target_audience: "",
    brand_colors: "",
    current_challenges: "",
    budget_range: "",
    timeline_preferences: "",
    special_requirements: ""
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadClientData();
  }, []);

  const loadClientData = async () => {
    try {
      const clients = await Client.list();
      if (clients.length > 0) {
        const clientData = clients[0];
        setClient(clientData);
        setFormData({
          company_name: clientData.company_name || "",
          contact_name: clientData.contact_name || "",
          email: clientData.email || "",
          phone: clientData.phone || "",
          industry: clientData.industry || "",
          website_url: clientData.website_url || "",
          services: clientData.services || [],
          project_start_date: clientData.project_start_date || "",
          target_completion_date: clientData.target_completion_date || "",
          goals: clientData.goals || "",
          target_audience: clientData.target_audience || "",
          brand_colors: clientData.brand_colors || "",
          current_challenges: clientData.current_challenges || "",
          budget_range: clientData.budget_range || "",
          timeline_preferences: clientData.timeline_preferences || "",
          special_requirements: clientData.special_requirements || ""
        });
      }
    } catch (error) {
      console.error("Error loading client data:", error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveForm = async () => {
    setSaving(true);
    try {
      if (client) {
        await Client.update(client.id, formData);
      } else {
        await Client.create(formData);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Error saving form:", error);
    }
    setSaving(false);
  };

  const getCompletionPercentage = () => {
    const fields = Object.keys(formData);
    const filledFields = fields.filter(field => {
      const value = formData[field];
      return Array.isArray(value) ? value.length > 0 : value && value.toString().trim() !== "";
    });
    // Consider total possible fields as those defined in formData initial state or explicitly managed
    // To be more robust, one might define a list of 'required' fields
    const totalFieldsToConsider = Object.keys(formData).length; 
    return totalFieldsToConsider > 0 ? Math.round((filledFields.length / totalFieldsToConsider) * 100) : 0;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gray-900 rounded-xl shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-gray-900">Tell Us About Your Business</h1>
              <p className="text-gray-600">The more we know, the better stuff we can build for you</p>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-4 mt-6">
            <Badge className="bg-gray-100 text-gray-800 border-gray-200">
              {getCompletionPercentage()}% filled out
            </Badge>
            {saved && (
              <Badge className="bg-green-100 text-green-800 border-green-200">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Got it, thanks!
              </Badge>
            )}
          </div>
        </motion.div>

        {/* Progress Overview */}
        <FormProgress 
          sections={formSections}
          activeSection={activeSection}
          completionPercentage={getCompletionPercentage()}
        />

        {/* Form Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {formSections.map((section) => (
            <Button
              key={section.key}
              variant={activeSection === section.key ? "default" : "outline"}
              onClick={() => setActiveSection(section.key)}
              className={`h-auto p-4 flex flex-col gap-2 ${activeSection === section.key ? 'bg-gray-900 hover:bg-gray-800 text-white' : 'hover:bg-gray-50'}`}
            >
              <section.icon className="w-5 h-5" />
              <span className="text-sm font-medium">{section.label}</span>
            </Button>
          ))}
        </div>

        {/* Form Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="bg-white/90 backdrop-blur-sm border-gray-200/60 shadow-xl">
              <CardHeader className="border-b border-gray-200/60">
                <CardTitle className="flex items-center gap-2">
                  {formSections.find(s => s.key === activeSection)?.icon && 
                    React.createElement(formSections.find(s => s.key === activeSection).icon, { className: "w-5 h-5 text-gray-600" })
                  }
                  {formSections.find(s => s.key === activeSection)?.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {activeSection === "basic" && (
                  <BasicInfoForm 
                    formData={formData}
                    onInputChange={handleInputChange}
                  />
                )}
                {activeSection === "project" && (
                  <ProjectDetailsForm 
                    formData={formData}
                    onInputChange={handleInputChange}
                  />
                )}
                {activeSection === "branding" && (
                  <BrandingForm 
                    formData={formData}
                    onInputChange={handleInputChange}
                  />
                )}
                {activeSection === "audience" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="target_audience">Target Audience</Label>
                      <Textarea
                        id="target_audience"
                        placeholder="Describe your ideal customers, their demographics, interests, and pain points..."
                        value={formData.target_audience}
                        onChange={(e) => handleInputChange("target_audience", e.target.value)}
                        className="h-32"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="current_challenges">Current Business Challenges</Label>
                      <Textarea
                        id="current_challenges"
                        placeholder="What challenges is your business currently facing that this project should address?"
                        value={formData.current_challenges}
                        onChange={(e) => handleInputChange("current_challenges", e.target.value)}
                        className="h-32"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="budget_range">Budget Range</Label>
                        <Select
                          value={formData.budget_range}
                          onValueChange={(value) => handleInputChange("budget_range", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select budget range" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5k-10k">$5,000 - $10,000</SelectItem>
                            <SelectItem value="10k-25k">$10,000 - $25,000</SelectItem>
                            <SelectItem value="25k-50k">$25,000 - $50,000</SelectItem>
                            <SelectItem value="50k+">$50,000+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="timeline_preferences">Timeline Preference</Label>
                        <Select
                          value={formData.timeline_preferences}
                          onValueChange={(value) => handleInputChange("timeline_preferences", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select timeline" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="rush">ASAP (Rush job)</SelectItem>
                            <SelectItem value="normal">Standard (6-8 weeks)</SelectItem>
                            <SelectItem value="extended">Extended (8-12 weeks)</SelectItem>
                            <SelectItem value="flexible">Flexible timing</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="special_requirements">Special Requirements</Label>
                      <Textarea
                        id="special_requirements"
                        placeholder="Any special features, integrations, or requirements we should know about?"
                        value={formData.special_requirements}
                        onChange={(e) => handleInputChange("special_requirements", e.target.value)}
                        className="h-24"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-gray-200/60">
              <CardHeader>
                <CardTitle className="text-lg">How You're Doing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {getCompletionPercentage()}%
                    </div>
                    <p className="text-sm text-gray-600">Done</p>
                  </div>
                  <div className="space-y-2">
                    {formSections.map((section) => (
                      <div key={section.key} className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          activeSection === section.key ? 'bg-gray-900' : 'bg-gray-200'
                        }`} />
                        <span className="text-sm text-gray-600">{section.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button 
              onClick={saveForm} 
              disabled={saving}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white"
            >
              {saving ? (
                "Saving your stuff..."
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save This
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
