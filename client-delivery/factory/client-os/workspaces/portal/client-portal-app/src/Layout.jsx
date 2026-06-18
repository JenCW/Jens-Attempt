import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { mockClientData, mockUserData } from "@/data/clientData";
import {
  LayoutDashboard,
  Zap,
  MessageSquare,
  Settings,
  LogOut,
  Calendar,
  TrendingUp,
  Sparkles,
  Globe,
  BookOpen,
  Mail,
  FolderOpen,
  Megaphone,
  Image,
  ClipboardList
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [client, setClient] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    setClient(mockClientData);
    setUser(mockUserData);
  }, []);

  const packageTypeLabels = {
    brand: "Brand Tier",
    automate: "Automate Tier",
    nurture: "Nurture Tier",
    foundation: "Foundation Build"
  };

  const currentPackage = client?.package_type || "brand";

  const menuStructure = [
    {
      section: "OVERVIEW",
      labelColor: "dim",
      items: [
        { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
        { title: "Onboarding", url: createPageUrl("Deliverables") + "?tab=onboarding", icon: ClipboardList },
      ]
    },
    {
      section: "BRAND",
      labelColor: "gold",
      items: [
        { title: "Brand Guidelines", url: createPageUrl("Deliverables") + "?tab=brand_guidelines", icon: BookOpen },
        { title: "Logo & Design", url: createPageUrl("Deliverables") + "?tab=logo_design", icon: Image },
        { title: "AI Marketing Flows", url: createPageUrl("Deliverables") + "?tab=marketing_flows", icon: Zap },
        { title: "Digital Campaigns", url: createPageUrl("Deliverables") + "?tab=digital_campaigns", icon: Megaphone },
        { title: "File Library", url: createPageUrl("Deliverables") + "?tab=file_library", icon: FolderOpen },
      ]
    },
    {
      section: "WEBSITE",
      labelColor: "gold",
      items: [
        { title: "Website", url: createPageUrl("Deliverables") + "?tab=website", icon: Globe },
        { title: "Website Progress", url: createPageUrl("WebsiteProgress"), icon: TrendingUp },
        { title: "Content Creator", url: createPageUrl("ContentCreator"), icon: Sparkles },
      ]
    },
    {
      section: "AUTOMATIONS",
      labelColor: "gold",
      items: [
        { title: "Content Calendar", url: createPageUrl("MonthlyContent"), icon: Calendar },
        { title: "Marketing Automations", url: createPageUrl("MarketingAutomation"), icon: Zap },
      ]
    },
    {
      section: "SUPPORT",
      labelColor: "dim",
      items: [
        { title: "Chat", url: createPageUrl("Chat"), icon: MessageSquare },
        { title: "Contact Us", url: createPageUrl("Contact"), icon: Mail },
        ...(user?.role === 'admin' ? [{ title: "Add New Client", url: createPageUrl("ClientOnboarding"), icon: Settings }] : []),
      ]
    }
  ];

  const isActive = (itemUrl) => {
    const currentPath = location.pathname + location.search;
    return currentPath === itemUrl || location.pathname === itemUrl;
  };

  return (
    <SidebarProvider>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300&family=Inter:wght@300;400;500&display=swap');

        :root {
          --bf-cream: #F5F0E8;
          --bf-dark: #1C1C1A;
          --bf-gold: #C9A84C;
          --bf-gold-hover: #B8962E;
          --bf-mid: #6B6660;
          --bf-light: #E8E2D8;
          --bf-white: #FDFAF5;
        }

        body {
          background: var(--bf-cream);
          font-family: 'Inter', sans-serif;
          font-weight: 300;
        }

        .bf-serif {
          font-family: 'Cormorant Garamond', serif;
          font-weight: 300;
        }

        .bf-mono {
          font-family: 'Courier New', monospace;
        }

        /* Sidebar scrollbar */
        [data-sidebar="content"]::-webkit-scrollbar { width: 4px; }
        [data-sidebar="content"]::-webkit-scrollbar-track { background: transparent; }
        [data-sidebar="content"]::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.2); border-radius: 2px; }

        /* Nav item hover */
        .bf-nav-item:hover {
          background: rgba(255,255,255,0.06) !important;
        }
        .bf-nav-item.bf-nav-active {
          background: var(--bf-gold) !important;
        }
        .bf-nav-item.bf-nav-active .bf-nav-label {
          color: var(--bf-dark) !important;
          font-weight: 500;
        }
        .bf-nav-item.bf-nav-active .bf-nav-icon {
          color: var(--bf-dark) !important;
          opacity: 1 !important;
        }
      `}</style>

      <div style={{ minHeight: '100vh', display: 'flex', width: '100%', background: 'var(--bf-cream)' }}>
        <Sidebar style={{ background: 'var(--bf-dark)', borderRight: '1px solid rgba(255,255,255,0.07)' }}>

          {/* Header */}
          <SidebarHeader style={{ background: 'var(--bf-dark)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '1.5rem' }}>
            <div>
              <h1 className="bf-serif" style={{ fontSize: '22px', color: 'var(--bf-white)', lineHeight: 1.2 }}>
                branded<span style={{ color: 'var(--bf-gold)' }}>+</span>flow
              </h1>
              <p className="bf-mono" style={{ fontSize: '9px', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'rgba(245,240,232,0.4)', marginTop: '4px' }}>
                Client Portal
              </p>
            </div>

            <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <p style={{ fontSize: '13px', fontWeight: 400, color: 'var(--bf-white)', marginBottom: '6px' }}>
                {client?.business_name || "Loading..."}
              </p>
              <span className="bf-mono" style={{
                display: 'inline-block',
                padding: '3px 10px',
                background: 'var(--bf-gold)',
                color: 'var(--bf-dark)',
                fontSize: '9px',
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                borderRadius: '2px'
              }}>
                {packageTypeLabels[currentPackage] || "Client"}
              </span>
            </div>
          </SidebarHeader>

          {/* Navigation */}
          <SidebarContent style={{ padding: '0.75rem', background: 'var(--bf-dark)' }}>
            {menuStructure.map((section, sectionIndex) => (
              <div key={sectionIndex} style={{ marginBottom: '1.25rem' }}>
                {sectionIndex > 0 && (
                  <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '0 0 1.25rem' }} />
                )}

                <SidebarGroup>
                  <div style={{ padding: '0 8px 6px' }}>
                    <p className="bf-mono" style={{
                      fontSize: '8.5px',
                      letterSpacing: '2.5px',
                      textTransform: 'uppercase',
                      color: section.labelColor === 'gold' ? 'var(--bf-gold)' : 'rgba(245,240,232,0.35)',
                      fontWeight: 400
                    }}>
                      {section.section}
                    </p>
                  </div>

                  <SidebarGroupContent>
                    <SidebarMenu style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                      {section.items.map((item) => {
                        const active = isActive(item.url);
                        return (
                          <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton asChild>
                              <Link
                                to={item.url}
                                className={`bf-nav-item ${active ? 'bf-nav-active' : ''}`}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '10px',
                                  padding: '7px 10px',
                                  borderRadius: '5px',
                                  textDecoration: 'none',
                                  transition: 'background 0.15s ease',
                                  cursor: 'pointer'
                                }}
                              >
                                <item.icon
                                  className="bf-nav-icon"
                                  style={{
                                    width: '14px',
                                    height: '14px',
                                    flexShrink: 0,
                                    color: 'var(--bf-gold)',
                                    opacity: active ? 1 : 0.6
                                  }}
                                />
                                <span
                                  className="bf-nav-label"
                                  style={{
                                    fontSize: '13px',
                                    fontWeight: 300,
                                    color: 'var(--bf-white)',
                                    fontFamily: 'Inter, sans-serif',
                                    lineHeight: 1
                                  }}
                                >
                                  {item.title}
                                </span>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </div>
            ))}
          </SidebarContent>

          {/* Footer */}
          <SidebarFooter style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '1rem', background: 'var(--bf-dark)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '34px',
                height: '34px',
                background: 'var(--bf-gold)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <span className="bf-mono" style={{ color: 'var(--bf-dark)', fontSize: '10px', letterSpacing: '0.5px' }}>
                  {client?.business_name?.substring(0, 2).toUpperCase() || user?.full_name?.substring(0, 2).toUpperCase() || "BF"}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '12px', fontWeight: 400, color: 'var(--bf-white)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '2px' }}>
                  {client?.business_name || user?.full_name || "User"}
                </p>
                <p className="bf-mono" style={{ fontSize: '10px', color: 'rgba(245,240,232,0.4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {client?.contact_name || user?.email || ""}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => console.log("Logout")}
                aria-label="Logout"
                style={{ color: 'rgba(245,240,232,0.4)', width: '30px', height: '30px', flexShrink: 0 }}
              >
                <LogOut style={{ width: '14px', height: '14px' }} />
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>

        {/* Main content */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bf-cream)' }}>
          {/* Mobile header */}
          <header
            className="md:hidden"
            style={{ background: 'var(--bf-dark)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0.875rem 1.25rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <SidebarTrigger style={{ color: 'var(--bf-cream)' }} />
              <h1 className="bf-serif" style={{ fontSize: '20px', color: 'var(--bf-white)' }}>
                branded<span style={{ color: 'var(--bf-gold)' }}>+</span>flow
              </h1>
            </div>
          </header>

          <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bf-cream)' }}>
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
