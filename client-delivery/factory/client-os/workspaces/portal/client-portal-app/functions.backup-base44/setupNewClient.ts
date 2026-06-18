import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

const DEFAULT_MILESTONES = [
  // Website Milestones
  { title: "Homepage Design", description: "Design and wireframe the main homepage", category: "design", deliverable: "website", due_date: "2024-02-15" },
  { title: "About Page Design", description: "Create about us page layout", category: "design", deliverable: "website", due_date: "2024-02-20" },
  { title: "Services Page Design", description: "Design services showcase page", category: "design", deliverable: "website", due_date: "2024-02-25" },
  { title: "Contact Page Development", description: "Build contact form and page", category: "development", deliverable: "website", due_date: "2024-03-01" },
  
  // Brand Guidelines Milestones  
  { title: "Logo Concepts", description: "Present initial logo concepts", category: "design", deliverable: "logo_design", due_date: "2024-01-20" },
  { title: "Color Palette", description: "Define brand color scheme", category: "design", deliverable: "brand_guidelines", due_date: "2024-01-25" },
  { title: "Typography Selection", description: "Choose brand fonts and typography", category: "design", deliverable: "brand_guidelines", due_date: "2024-01-30" },
  
  // Marketing Milestones
  { title: "Lead Magnet Creation", description: "Design downloadable lead magnets", category: "marketing", deliverable: "lead_generation", due_date: "2024-03-15" },
  { title: "Email Sequence Setup", description: "Create automated email workflows", category: "marketing", deliverable: "marketing_flows", due_date: "2024-03-20" },
];

const DEFAULT_WEBSITE_PAGES = [
  {
    title: "Homepage",
    description: "Main landing page with hero section, services overview, and call-to-action",
    preview_image_url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop",
    live_url: "#",
    feedback_status: "review_open"
  },
  {
    title: "About Us",
    description: "Company story, team introduction, and mission statement",
    preview_image_url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop",
    live_url: "#",
    feedback_status: "development"
  },
  {
    title: "Services",
    description: "Detailed service offerings with pricing and features",
    preview_image_url: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop",
    live_url: "#",
    feedback_status: "review_open"
  },
  {
    title: "Contact",
    description: "Contact information, form, and location details",
    preview_image_url: "https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=800&h=600&fit=crop",
    live_url: "#",
    feedback_status: "development"
  }
];

const DEFAULT_ONBOARDING_TASKS = [
  // Discovery Phase
  {
    title: "Complete Discovery Questionnaire",
    description: "Help us understand your business goals, target audience, and brand vision. This 10-minute questionnaire is crucial for our strategy.",
    category: "discovery",
    priority: "high",
    order: 1,
    required: true
  },
  {
    title: "Share Competitor Examples",
    description: "Send us 3-5 competitor websites or brands you admire. Tell us what you like (and don't like) about each one.",
    category: "discovery",
    priority: "high",
    order: 2,
    required: true
  },
  {
    title: "Define Success Metrics",
    description: "What does success look like? Share your business goals for the next 6-12 months (revenue targets, leads, growth).",
    category: "discovery",
    priority: "medium",
    order: 3,
    required: true
  },
  
  // Brand Assets Phase
  {
    title: "Upload Existing Logo (if any)",
    description: "If you have an existing logo, upload it here. We need high-resolution files (AI, EPS, SVG, or PNG).",
    category: "brand_assets",
    priority: "high",
    order: 4,
    required: false
  },
  {
    title: "Share Brand Colors & Fonts",
    description: "Do you have existing brand colors or preferred fonts? Share hex codes, color names, or font families.",
    category: "brand_assets",
    priority: "medium",
    order: 5,
    required: false
  },
  {
    title: "Provide Brand Photos & Images",
    description: "Upload product photos, team photos, or any images you'd like us to use on your website and marketing materials.",
    category: "brand_assets",
    priority: "medium",
    order: 6,
    required: false
  },
  
  // Website Content Phase
  {
    title: "Write About Your Business",
    description: "Tell us your story! Who are you? What do you do? Why did you start this business? What makes you different?",
    category: "content",
    priority: "high",
    order: 7,
    required: true
  },
  {
    title: "List Your Services/Products",
    description: "Provide a list of your services or products with descriptions, pricing (if applicable), and key benefits.",
    category: "content",
    priority: "high",
    order: 8,
    required: true
  },
  {
    title: "Share Testimonials & Reviews",
    description: "Do you have customer testimonials or reviews? Share them here to build trust on your website.",
    category: "content",
    priority: "medium",
    order: 9,
    required: false
  },
  
  // Technical Setup
  {
    title: "Provide Domain Access",
    description: "Share your domain registrar login details (GoDaddy, Namecheap, etc.) so we can connect your website.",
    category: "technical",
    priority: "high",
    order: 10,
    required: true
  },
  {
    title: "Share Social Media Links",
    description: "Provide links to your Facebook, Instagram, LinkedIn, Twitter, and any other social media accounts.",
    category: "technical",
    priority: "medium",
    order: 11,
    required: false
  },
  {
    title: "Grant Google Analytics Access",
    description: "Add team@brandedflow.com as an admin to your Google Analytics account (if you have one).",
    category: "technical",
    priority: "low",
    order: 12,
    required: false
  },
  
  // Payment & Legal
  {
    title: "Review & Sign Contract",
    description: "Review the service agreement and sign electronically. We'll send this via DocuSign to your email.",
    category: "payment",
    priority: "high",
    order: 13,
    required: true
  },
  {
    title: "Setup Payment Method",
    description: "Add your payment method for monthly billing. We'll send you a secure link to add your card.",
    category: "payment",
    priority: "high",
    order: 14,
    required: true
  }
];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { client_data } = await req.json();

    // 1. Create the client
    const newClient = await base44.asServiceRole.entities.Client.create({
      company_name: client_data.company_name,
      contact_name: client_data.contact_name,
      email: client_data.email,
      phone: client_data.phone || "",
      industry: client_data.industry || "",
      onboarding_stage: "discovery",
      package_type: client_data.package_type || "sprint",
      package_start_date: client_data.package_start_date || new Date().toISOString().split('T')[0],
      sprint_delivery_date: client_data.sprint_delivery_date || "",
      engine_monthly_fee: client_data.engine_monthly_fee || 1500,
      pro_monthly_fee: client_data.pro_monthly_fee || 2500,
      engine_contract_end: client_data.engine_contract_end || "",
      services: client_data.services || []
    });

    // 2. Create default milestones
    const milestones = [];
    for (const milestone of DEFAULT_MILESTONES) {
      const created = await base44.asServiceRole.entities.ProjectMilestone.create({
        ...milestone,
        client_id: newClient.id,
        status: "pending",
        progress_percentage: 0
      });
      milestones.push(created);
    }

    // 3. Create default website pages
    const pages = [];
    for (const page of DEFAULT_WEBSITE_PAGES) {
      const created = await base44.asServiceRole.entities.WebsitePage.create({
        ...page,
        client_id: newClient.id
      });
      pages.push(created);
    }

    // 4. Create default branding entry
    const branding = await base44.asServiceRole.entities.ClientBranding.create({
      client_id: newClient.id,
      portal_title: `${client_data.company_name} Portal`,
      welcome_message: `Welcome to your project portal, ${client_data.contact_name}!`,
      primary_color: "#40E0D0",
      secondary_color: "#0EA5E9"
    });

    // 5. Create onboarding checklist
    const onboardingTasks = [];
    for (const task of DEFAULT_ONBOARDING_TASKS) {
      const created = await base44.asServiceRole.entities.OnboardingTask.create({
        ...task,
        client_id: newClient.id,
        status: "pending"
      });
      onboardingTasks.push(created);
    }

    // 6. Send data to n8n webhook (n8n will handle email sending)
    const n8nWebhookUrl = Deno.env.get("N8N_WEBHOOK_URL");
    if (n8nWebhookUrl) {
      try {
        console.log('[N8N] Sending POST to webhook:', n8nWebhookUrl);
        const n8nResponse = await fetch(n8nWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client: newClient,
            milestones_count: milestones.length,
            pages_count: pages.length,
            onboarding_tasks_count: onboardingTasks.length,
            created_at: new Date().toISOString()
          })
        });
        console.log('[N8N] Response status:', n8nResponse.status);
        const responseText = await n8nResponse.text();
        console.log('[N8N] Response body:', responseText);
      } catch (n8nError) {
        console.error('[N8N] Failed to send to n8n:', n8nError);
      }
    } else {
      console.log('[N8N] No webhook URL configured');
    }

    return new Response(JSON.stringify({
      success: true,
      client: newClient,
      milestones_created: milestones.length,
      pages_created: pages.length,
      onboarding_tasks_created: onboardingTasks.length,
      branding_created: true
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Client setup error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});