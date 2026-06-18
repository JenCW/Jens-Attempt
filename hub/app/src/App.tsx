import { useState, useEffect } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  Bot,
  Briefcase,
  CheckSquare,
  DollarSign,
  Globe,
  Inbox,
  LayoutDashboard,
  Menu,
  Radio,
  Tag,
  TrendingUp,
  Users,
  Workflow,
  X,
} from "lucide-react";
import { Automations } from "./components/Automations";
import { SystemsStatus } from "./components/SystemsStatus";
import { BusinessIntelligence } from "./components/BusinessIntelligence";
import { SecondBrain } from "./components/SecondBrain";
import { MobileNav } from "./components/MobileNav";
import CommunicationIntelligence from "./components/CommunicationIntelligence";
import MorningBrief from "./components/MorningBrief";
import ClientUpdates from "./components/ClientUpdates";
import { AgentControl } from "./components/AgentControl";
import AgentCommandCenter from "./components/AgentCommandCenter";
import { TaskList } from "./components/TaskList";
import FinancialIntelligence from "./components/FinancialIntelligence";
import SalesDashboard from "./pages/sales/Dashboard";
import SalesICP from "./pages/sales/ICP";
import SalesPipeline from "./pages/sales/Pipeline";
import SalesApprovalQueue from "./pages/sales/ApprovalQueue";
import SalesComposer from "./pages/sales/Composer";
import SalesAnalytics from "./pages/sales/Analytics";
import SalesConnect from "./pages/sales/Connect";
import MarketingDashboard from "./pages/marketing/Dashboard";
import MarketingStrategy from "./pages/marketing/Strategy";
import MarketingCalendar from "./pages/marketing/Calendar";
import MarketingApprovalQueue from "./pages/marketing/ApprovalQueue";
import MarketingComposer from "./pages/marketing/Composer";
import MarketingAnalytics from "./pages/marketing/Analytics";
import MarketingConnect from "./pages/marketing/Connect";
import ProposalsDashboard from "./pages/proposals/Dashboard";
import FinanceOverview from "./pages/finance/Overview";
import FinanceSpend from "./pages/finance/Spend";
import FinanceStripe from "./pages/finance/Stripe";
import FinanceInvoices from "./pages/finance/Invoices";
import FinanceArAp from "./pages/finance/ArAp";
import FinanceChurn from "./pages/finance/Churn";
import HubWiring from "./pages/setup/HubWiring";
import CommsInbox from "./pages/comms/Inbox";
import CommsCalls from "./pages/comms/Calls";
import CommsSms from "./pages/comms/Sms";
import CommsDrafts from "./pages/comms/Drafts";
import DailyDashboard from "./pages/DailyDashboard";
import TasksPage from "./pages/Tasks";
import Website from "./pages/Website";
import Market from "./pages/Market";
import Offerings from "./pages/Offerings";
import AgentsRuns from "./pages/AgentsRuns";
import Onboarding from "./pages/Onboarding";
import Questionnaire from "./pages/Questionnaire";
import SignInBanner from "./components/SignInBanner";

// 12-section sidebar — see docs/company-hub-evolutionary-upgrade.md.
// `group` is the visible sidebar heading. `id` is the hash route.
const NAV_LINKS = [
  { id: "daily", group: "1 · Daily Dashboard", icon: LayoutDashboard, label: "Today" },

  { id: "comms-inbox", group: "2 · Communications", icon: Inbox, label: "Inbox" },
  { id: "comms-calls", group: "2 · Communications", icon: Inbox, label: "Calls" },
  { id: "comms-sms", group: "2 · Communications", icon: Inbox, label: "SMS" },
  { id: "comms-drafts", group: "2 · Communications", icon: Inbox, label: "Drafts" },

  { id: "tasks", group: "3 · Tasks", icon: CheckSquare, label: "All tasks" },

  { id: "website", group: "4 · Website", icon: Globe, label: "Site + SEO" },

  { id: "market", group: "5 · Market / SERP / Competitive", icon: TrendingUp, label: "Market intel" },

  { id: "clients", group: "6 · Clients", icon: Users, label: "Active clients" },
  { id: "onboarding", group: "6 · Clients", icon: Users, label: "Onboarding" },
  { id: "questionnaire", group: "6 · Clients", icon: Users, label: "Questionnaire" },

  { id: "sales-dashboard", group: "7 · Sales", icon: Bot, label: "Dashboard" },
  { id: "sales-icp", group: "7 · Sales", icon: Bot, label: "ICP" },
  { id: "sales-pipeline", group: "7 · Sales", icon: Bot, label: "Pipeline" },
  { id: "sales-queue", group: "7 · Sales", icon: Bot, label: "Approval Queue" },
  { id: "sales-composer", group: "7 · Sales", icon: Bot, label: "Compose" },
  { id: "sales-analytics", group: "7 · Sales", icon: Bot, label: "Analytics" },
  { id: "sales-connect", group: "7 · Sales", icon: Bot, label: "Connect" },
  { id: "proposals-dashboard", group: "7 · Sales", icon: Bot, label: "Proposals" },

  { id: "marketing-dashboard", group: "8 · Marketing", icon: Radio, label: "Dashboard" },
  { id: "marketing-strategy", group: "8 · Marketing", icon: Radio, label: "Strategy" },
  { id: "marketing-calendar", group: "8 · Marketing", icon: Radio, label: "Calendar" },
  { id: "marketing-queue", group: "8 · Marketing", icon: Radio, label: "Approval Queue" },
  { id: "marketing-composer", group: "8 · Marketing", icon: Radio, label: "Compose" },
  { id: "marketing-analytics", group: "8 · Marketing", icon: Radio, label: "Analytics" },
  { id: "marketing-connect", group: "8 · Marketing", icon: Radio, label: "Connect" },

  { id: "intelligence", group: "9 · Business Intelligence", icon: Briefcase, label: "BI signals" },

  { id: "offerings", group: "10 · Offerings / Pricing", icon: Tag, label: "Packages" },

  { id: "finance-overview", group: "11 · Financials", icon: DollarSign, label: "Overview" },
  { id: "finance-spend", group: "11 · Financials", icon: DollarSign, label: "Spend & Costs" },
  { id: "finance-stripe", group: "11 · Financials", icon: DollarSign, label: "Stripe" },
  { id: "finance-invoices", group: "11 · Financials", icon: DollarSign, label: "Invoices" },
  { id: "finance-arap", group: "11 · Financials", icon: DollarSign, label: "AR / AP" },
  { id: "finance-churn", group: "11 · Financials", icon: DollarSign, label: "Churn" },

  { id: "agents", group: "12 · Agents / Runs / Work Sessions", icon: Workflow, label: "Agent grid" },

  { id: "hub-wiring", group: "13 · Setup", icon: Workflow, label: "Hub Wiring" },
];

const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function App() {
  const [activeSection, setActiveSection] = useState("daily");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (NAV_LINKS.some((item) => item.id === hash)) {
        setActiveSection(hash);
      }
    };
    const hash = window.location.hash.replace("#", "");
    if (NAV_LINKS.some((item) => item.id === hash)) {
      setActiveSection(hash);
    }
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [sidebarOpen]);

  return (
    <div className="hub-page">
      <SignInBanner />
      <div className={`hub-portal-layout${sidebarOpen ? " sidebar-open" : ""}`}>
        {sidebarOpen && (
          <div
            className="sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside className="hub-portal-sidebar">
          <div className="hub-portal-sidebar-top">
            <div>
              <h1 className="hub-portal-brand">
                branded<span>+</span>flow
              </h1>
              <p className="hub-portal-brand-sub">Company Hub</p>
            </div>
            <button
              type="button"
              className="hub-sidebar-close-btn"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <div className="hub-portal-chip">
            One command center for tasks, systems, automations, and weekly content.
          </div>

          <nav className="hub-portal-nav">
            <p className="hub-portal-nav-title">Agents + Sections</p>
            {Object.entries(groupedNav).map(([group, items]) => (
              <div key={group} className="hub-portal-nav-group">
                <p className="hub-portal-nav-group-label">{group}</p>
                {items.map(({ id, icon: Icon, label }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className={`hub-portal-nav-link${activeSection === id ? " active" : ""}`}
                    onClick={(event) => {
                      event.preventDefault();
                      window.history.replaceState(null, "", `#${id}`);
                      setActiveSection(id);
                      setSidebarOpen(false);
                    }}
                  >
                    <Icon size={14} strokeWidth={1.5} />
                    {label}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <div className="hub-portal-main">
          <header className="hub-portal-header">
            <button
              type="button"
              className="hub-mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>
            <div className="hub-portal-header-body">
              {activeSection === "daily" ? (
                <>
                  <p className="hub-portal-kicker">Today</p>
                  <h2 className="hub-portal-title">Daily Dashboard</h2>
                </>
              ) : (
                <>
                  <p className="hub-portal-kicker">
                    {NAV_LINKS.find((n) => n.id === activeSection)?.group ?? "Hub"}
                  </p>
                  <h2 className="hub-portal-title">
                    {NAV_LINKS.find((n) => n.id === activeSection)?.label ?? "Hub"}
                  </h2>
                </>
              )}
            </div>
            <div className="hub-portal-date">
              <LayoutDashboard size={14} strokeWidth={1.5} />
              <span>{format(new Date(), "EEE, MMM d")}</span>
            </div>
          </header>

          <motion.main className="hub-portal-content" initial="hidden" animate="show">
            {activeSection === "daily" && (
            <motion.section id="daily" variants={sectionVariants} initial="hidden" animate="show">
              <DailyDashboard />
            </motion.section>
            )}

            {activeSection === "tasks" && (
            <motion.section id="tasks" variants={sectionVariants} initial="hidden" animate="show">
              <TasksPage />
            </motion.section>
            )}

            {activeSection === "website" && (
            <motion.section id="website" variants={sectionVariants} initial="hidden" animate="show">
              <Website />
            </motion.section>
            )}

            {activeSection === "market" && (
            <motion.section id="market" variants={sectionVariants} initial="hidden" animate="show">
              <Market />
            </motion.section>
            )}

            {activeSection === "offerings" && (
            <motion.section id="offerings" variants={sectionVariants} initial="hidden" animate="show">
              <Offerings />
            </motion.section>
            )}

            {activeSection === "agents" && (
            <motion.section id="agents" variants={sectionVariants} initial="hidden" animate="show">
              <AgentsRuns />
            </motion.section>
            )}

            {activeSection === "hub-wiring" && (
            <motion.section id="hub-wiring" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Setup</p>
              <h3 className="hub-section-title">Hub Wiring</h3>
              <p className="hub-section-subtitle">Every time you asked to wire something to the Hub — status, what's left, and setup time.</p>
              <HubWiring />
            </motion.section>
            )}

            {activeSection === "onboarding" && (
            <motion.section id="onboarding" variants={sectionVariants} initial="hidden" animate="show">
              <Onboarding />
            </motion.section>
            )}

            {activeSection === "questionnaire" && (
            <motion.section id="questionnaire" variants={sectionVariants} initial="hidden" animate="show">
              <Questionnaire />
            </motion.section>
            )}

            {activeSection === "morning-brief" && (
            <motion.section id="morning-brief" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Legacy view</p>
              <h3 className="hub-section-title">Daily Morning Brief</h3>
              <p className="hub-section-subtitle">Old composite layout — kept reachable by hash. New default = Daily Dashboard.</p>
              <div className="hub-card-grid two-col">
                <div className="hub-section-card">
                  <MorningBrief />
                </div>
                <div className="hub-section-card">
                  <CommunicationIntelligence />
                </div>
                <div className="hub-section-card">
                  <TaskList />
                </div>
                <div className="hub-section-card">
                  <SecondBrain />
                </div>
              </div>
            </motion.section>
            )}

            {activeSection === "agent-daily-brief" && (
            <motion.section id="agent-daily-brief" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Section 2</p>
              <h3 className="hub-section-title">Outstanding Work + Daily Status</h3>
              <p className="hub-section-subtitle">What is blocked, in progress, and completed now.</p>
              <div className="hub-section-card">
                <AgentCommandCenter />
              </div>
            </motion.section>
            )}

            {activeSection === "clients" && (
            <motion.section id="clients" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Section 3</p>
              <h3 className="hub-section-title">Clients</h3>
              <p className="hub-section-subtitle">Live status, current issues, and upcoming priorities.</p>
              <div className="hub-section-card">
                <ClientUpdates />
              </div>
            </motion.section>
            )}

            {activeSection === "sales-dashboard" && (
            <motion.section id="sales-dashboard" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Sales Agent</p>
              <h3 className="hub-section-title">Dashboard</h3>
              <p className="hub-section-subtitle">Pipeline KPIs, agent activity, and approval queue summary.</p>
              <SalesDashboard />
            </motion.section>
            )}

            {activeSection === "sales-icp" && (
            <motion.section id="sales-icp" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Sales Agent</p>
              <h3 className="hub-section-title">Ideal Customer Profile</h3>
              <p className="hub-section-subtitle">Who we're going after. AI-tuned from reply data.</p>
              <SalesICP />
            </motion.section>
            )}

            {activeSection === "sales-pipeline" && (
            <motion.section id="sales-pipeline" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Sales Agent</p>
              <h3 className="hub-section-title">Pipeline</h3>
              <p className="hub-section-subtitle">Every lead, every stage. Click a card to preview the outreach.</p>
              <SalesPipeline />
            </motion.section>
            )}

            {activeSection === "sales-queue" && (
            <motion.section id="sales-queue" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Sales Agent</p>
              <h3 className="hub-section-title">Approval Queue</h3>
              <p className="hub-section-subtitle">Drafts waiting for your approval.</p>
              <SalesApprovalQueue />
            </motion.section>
            )}

            {activeSection === "sales-composer" && (
            <motion.section id="sales-composer" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Sales Agent</p>
              <h3 className="hub-section-title">Compose</h3>
              <p className="hub-section-subtitle">Draft outreach to a specific prospect.</p>
              <SalesComposer />
            </motion.section>
            )}

            {activeSection === "sales-analytics" && (
            <motion.section id="sales-analytics" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Sales Agent</p>
              <h3 className="hub-section-title">Analytics</h3>
              <p className="hub-section-subtitle">Outreach performance across markets.</p>
              <SalesAnalytics />
            </motion.section>
            )}

            {activeSection === "sales-connect" && (
            <motion.section id="sales-connect" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Sales Agent</p>
              <h3 className="hub-section-title">Connect Channels</h3>
              <p className="hub-section-subtitle">Email, SMS, voice — wire up the senders.</p>
              <SalesConnect />
            </motion.section>
            )}

            {activeSection === "marketing-dashboard" && (
            <motion.section id="marketing-dashboard" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Marketing Agent</p>
              <h3 className="hub-section-title">Dashboard</h3>
              <p className="hub-section-subtitle">Platform KPIs, agent activity, and queue summary.</p>
              <MarketingDashboard />
            </motion.section>
            )}

            {activeSection === "marketing-strategy" && (
            <motion.section id="marketing-strategy" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Marketing Agent</p>
              <h3 className="hub-section-title">Strategy</h3>
              <p className="hub-section-subtitle">Directional framework + AI-powered adjustments.</p>
              <MarketingStrategy />
            </motion.section>
            )}

            {activeSection === "marketing-calendar" && (
            <motion.section id="marketing-calendar" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Marketing Agent</p>
              <h3 className="hub-section-title">Content Calendar</h3>
              <p className="hub-section-subtitle">Scheduled, pending, and drafted posts for the week.</p>
              <MarketingCalendar />
            </motion.section>
            )}

            {activeSection === "marketing-queue" && (
            <motion.section id="marketing-queue" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Marketing Agent</p>
              <h3 className="hub-section-title">Approval Queue</h3>
              <p className="hub-section-subtitle">Review AI-generated posts before they go live.</p>
              <MarketingApprovalQueue />
            </motion.section>
            )}

            {activeSection === "marketing-composer" && (
            <motion.section id="marketing-composer" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Marketing Agent</p>
              <h3 className="hub-section-title">Compose</h3>
              <p className="hub-section-subtitle">Write or generate a post for any platform.</p>
              <MarketingComposer />
            </motion.section>
            )}

            {activeSection === "marketing-analytics" && (
            <motion.section id="marketing-analytics" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Marketing Agent</p>
              <h3 className="hub-section-title">Analytics</h3>
              <p className="hub-section-subtitle">Performance across all platforms.</p>
              <MarketingAnalytics />
            </motion.section>
            )}

            {activeSection === "marketing-connect" && (
            <motion.section id="marketing-connect" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Marketing Agent</p>
              <h3 className="hub-section-title">Connect Accounts</h3>
              <p className="hub-section-subtitle">Link your social profiles to enable posting.</p>
              <MarketingConnect />
            </motion.section>
            )}

            {activeSection === "proposals-dashboard" && (
            <motion.section id="proposals-dashboard" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Proposals</p>
              <h3 className="hub-section-title">Documents</h3>
              <p className="hub-section-subtitle">Proposals + contracts. Click a row to open in the editor.</p>
              <ProposalsDashboard />
            </motion.section>
            )}

            {activeSection === "finance-overview" && (
            <motion.section id="finance-overview" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Finance</p>
              <h3 className="hub-section-title">Overview</h3>
              <p className="hub-section-subtitle">Stripe balance, recent charges, 30-day total.</p>
              <FinanceOverview />
            </motion.section>
            )}

            {activeSection === "finance-spend" && (
            <motion.section id="finance-spend" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Finance</p>
              <h3 className="hub-section-title">Spend &amp; Costs</h3>
              <p className="hub-section-subtitle">Every recurring cost, fees, cards, and what to cancel — owned by the AI Finance Agent.</p>
              <FinanceSpend />
            </motion.section>
            )}

            {activeSection === "finance-stripe" && (
            <motion.section id="finance-stripe" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Finance</p>
              <h3 className="hub-section-title">Stripe</h3>
              <p className="hub-section-subtitle">Recent charges + available + pending balance.</p>
              <FinanceStripe />
            </motion.section>
            )}

            {activeSection === "finance-invoices" && (
            <motion.section id="finance-invoices" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Finance</p>
              <h3 className="hub-section-title">Invoices</h3>
              <p className="hub-section-subtitle">Sent + outstanding invoices.</p>
              <FinanceInvoices />
            </motion.section>
            )}

            {activeSection === "finance-arap" && (
            <motion.section id="finance-arap" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Finance</p>
              <h3 className="hub-section-title">AR / AP</h3>
              <p className="hub-section-subtitle">Money owed to Jen + money Jen owes.</p>
              <FinanceArAp />
            </motion.section>
            )}

            {activeSection === "finance-churn" && (
            <motion.section id="finance-churn" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Finance</p>
              <h3 className="hub-section-title">Churn</h3>
              <p className="hub-section-subtitle">Active subs, cancellations, downgrades.</p>
              <FinanceChurn />
            </motion.section>
            )}

            {activeSection === "comms-inbox" && (
            <motion.section id="comms-inbox" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Communications</p>
              <h3 className="hub-section-title">Inbox</h3>
              <p className="hub-section-subtitle">Recent Outlook emails + triage categories.</p>
              <CommsInbox />
            </motion.section>
            )}

            {activeSection === "comms-calls" && (
            <motion.section id="comms-calls" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Communications</p>
              <h3 className="hub-section-title">Calls</h3>
              <p className="hub-section-subtitle">Retell receptionist + call log.</p>
              <CommsCalls />
            </motion.section>
            )}

            {activeSection === "comms-sms" && (
            <motion.section id="comms-sms" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Communications</p>
              <h3 className="hub-section-title">SMS</h3>
              <p className="hub-section-subtitle">Twilio SMS activity + threads.</p>
              <CommsSms />
            </motion.section>
            )}

            {activeSection === "comms-drafts" && (
            <motion.section id="comms-drafts" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Communications</p>
              <h3 className="hub-section-title">Drafts</h3>
              <p className="hub-section-subtitle">Reply drafts waiting on Jen.</p>
              <CommsDrafts />
            </motion.section>
            )}

            {activeSection === "intelligence" && (
            <motion.section id="intelligence" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Section 6</p>
              <h3 className="hub-section-title">Business Intelligence</h3>
              <p className="hub-section-subtitle">Website, market, competitor, financial, and admin signals.</p>
              <div className="hub-card-grid two-col">
                <div className="hub-section-card">
                  <BusinessIntelligence />
                </div>
                <div className="hub-section-card">
                  <p className="hub-subsection-label">Financials</p>
                  <FinancialIntelligence />
                </div>
              </div>
            </motion.section>
            )}

            {activeSection === "systems" && (
            <motion.section id="systems" className="hub-panel" variants={sectionVariants} initial="hidden" animate="show">
              <p className="hub-label">Section 7</p>
              <h3 className="hub-section-title">Systems + Automation</h3>
              <p className="hub-section-subtitle">System health, automations, and agent control.</p>
              <div className="hub-card-grid two-col">
                <div className="hub-section-card">
                  <SystemsStatus />
                </div>
                <div className="hub-section-card">
                  <Automations />
                </div>
                <div className="hub-section-card">
                  <AgentControl />
                </div>
              </div>
            </motion.section>
            )}
          </motion.main>
        </div>
      </div>

      <MobileNav active={activeSection} />
    </div>
  );
}

export default App;
  const groupedNav = NAV_LINKS.reduce<Record<string, typeof NAV_LINKS>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});
