import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle2, 
  Loader2, 
  AlertCircle,
  Edit2,
  Save,
  XCircle
} from "lucide-react";
import { motion } from "framer-motion";

export default function ReviewClientConfig() {
  const { clientId } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftProfile, setDraftProfile] = useState(null);
  const [editedProfile, setEditedProfile] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    loadDraftProfile();
  }, [clientId]);

  const loadDraftProfile = async () => {
    try {
      setLoading(true);
      // Load draft profile from MCP or filesystem
      const response = await fetch(`${import.meta.env.VITE_MCP_SERVER_URL}/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_MCP_API_KEY}`
        },
        body: JSON.stringify({
          automation: 'load-client-profile',
          client_id: clientId
        })
      });

      if (!response.ok) throw new Error('Failed to load draft profile');

      const data = await response.json();
      setDraftProfile(data.profile);
      setEditedProfile(JSON.parse(JSON.stringify(data.profile))); // Deep clone
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleFieldChange = (path, value) => {
    const keys = path.split('.');
    const updated = { ...editedProfile };
    let current = updated;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
    setEditedProfile(updated);
  };

  const handleApprove = async () => {
    try {
      setSaving(true);
      setError(null);

      // Update status and timestamps
      const approvedProfile = {
        ...editedProfile,
        status: 'active',
        updated_at: new Date().toISOString()
      };

      // Call n8n approval webhook
      const n8nWebhookUrl = `${import.meta.env.VITE_N8N_WEBHOOK_URL}/client-onboarding-approve`;
      
      const response = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          client_id: clientId,
          approved_profile: approvedProfile
        })
      });

      if (!response.ok) throw new Error('Failed to approve client config');

      const result = await response.json();
      setSuccess('Client onboarding approved! Folders, Airtable base, and portal access are being created.');
      setSaving(false);
      
      // Redirect to clients list after 3 seconds
      setTimeout(() => {
        window.location.href = '/clients';
      }, 3000);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!confirm('Are you sure you want to reject this client config? This will delete the draft.')) {
      return;
    }

    try {
      setSaving(true);
      // Delete draft profile
      await fetch(`${import.meta.env.VITE_MCP_SERVER_URL}/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_MCP_API_KEY}`
        },
        body: JSON.stringify({
          automation: 'delete-draft-profile',
          client_id: clientId
        })
      });

      setSuccess('Draft rejected and deleted.');
      setTimeout(() => {
        window.location.href = '/clients';
      }, 2000);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (error && !draftProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              <p>{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Review Client Configuration</span>
              <Badge variant={draftProfile?.status === 'draft' ? 'warning' : 'success'}>
                {draftProfile?.status || 'Draft'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {success && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md flex items-center gap-2 text-green-800">
                <CheckCircle2 className="w-5 h-5" />
                <p>{success}</p>
              </div>
            )}
            
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-800">
                <AlertCircle className="w-5 h-5" />
                <p>{error}</p>
              </div>
            )}

            {/* Business Info */}
            <div className="space-y-4 mb-6">
              <h3 className="text-lg font-semibold">Business Information</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Client Name (ID)</Label>
                  <Input 
                    value={editedProfile?.client_name || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('client_name', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Business Name</Label>
                  <Input 
                    value={editedProfile?.business_name || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('business_name', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Contact Email</Label>
                  <Input 
                    value={editedProfile?.contact_email || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('contact_email', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Industry</Label>
                  <Input 
                    value={editedProfile?.industry || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('industry', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Package Type</Label>
                  <Input 
                    value={editedProfile?.package_type || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('package_type', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Lead Processing Config */}
            <div className="space-y-4 mb-6">
              <h3 className="text-lg font-semibold">Lead Processing Configuration</h3>
              
              <div>
                <Label>Converter Type</Label>
                <Input 
                  value={editedProfile?.lead_processing?.conversions?.type || 'base'} 
                  disabled={!editing}
                  onChange={(e) => handleFieldChange('lead_processing.conversions.type', e.target.value)}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Available: mortgage, dental, legal, base
                </p>
              </div>
              
              <div>
                <Label>Required Fields</Label>
                <Input 
                  value={editedProfile?.lead_processing?.required_fields?.join(', ') || ''} 
                  disabled={!editing}
                  onChange={(e) => handleFieldChange('lead_processing.required_fields', e.target.value.split(',').map(f => f.trim()))}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Comma-separated field names
                </p>
              </div>
            </div>

            {/* Notification Contacts */}
            <div className="space-y-4 mb-6">
              <h3 className="text-lg font-semibold">Notification Contacts</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Internal Email (You)</Label>
                  <Input 
                    value={editedProfile?.notification_contacts?.email || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('notification_contacts.email', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Internal Phone (You)</Label>
                  <Input 
                    value={editedProfile?.notification_contacts?.phone || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('notification_contacts.phone', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>From Email (Client)</Label>
                  <Input 
                    value={editedProfile?.notification_contacts?.from_email || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('notification_contacts.from_email', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>From Name (Client)</Label>
                  <Input 
                    value={editedProfile?.notification_contacts?.from_name || ''} 
                    disabled={!editing}
                    onChange={(e) => handleFieldChange('notification_contacts.from_name', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Raw JSON Editor (Advanced) */}
            <div className="space-y-4 mb-6">
              <h3 className="text-lg font-semibold">Raw JSON (Advanced)</h3>
              <Textarea 
                value={JSON.stringify(editedProfile, null, 2)} 
                disabled={!editing}
                onChange={(e) => {
                  try {
                    setEditedProfile(JSON.parse(e.target.value));
                  } catch (err) {
                    // Invalid JSON, ignore
                  }
                }}
                rows={10}
                className="font-mono text-sm"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-6">
              {!editing ? (
                <>
                  <Button
                    onClick={() => setEditing(true)}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit Config
                  </Button>
                  
                  <Button
                    onClick={handleApprove}
                    disabled={saving}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Approve & Create Client
                  </Button>
                  
                  <Button
                    onClick={handleReject}
                    disabled={saving}
                    variant="destructive"
                    className="flex items-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={() => {
                      setEditedProfile(JSON.parse(JSON.stringify(draftProfile)));
                      setEditing(false);
                    }}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                  
                  <Button
                    onClick={() => setEditing(false)}
                    className="flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
