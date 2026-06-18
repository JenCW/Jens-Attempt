import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Compass,
  CalendarDays,
  CheckSquare,
  PenLine,
  BarChart2,
  Link2,
} from 'lucide-react';
import { ScrollProgress } from './components/ui/ScrollProgress';
import Dashboard from './pages/Dashboard';
import Strategy from './pages/Strategy';
import Calendar from './pages/Calendar';
import ApprovalQueue from './pages/ApprovalQueue';
import Composer from './pages/Composer';
import Analytics from './pages/Analytics';
import Connect from './pages/Connect';
import { api } from './lib/api';

interface QueueSummary {
  queue: Array<{ status: string }>;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard, exact: true },
  { to: '/strategy', label: 'Strategy', Icon: Compass },
  { to: '/calendar', label: 'Calendar', Icon: CalendarDays },
  { to: '/queue', label: 'Approval Queue', Icon: CheckSquare, badge: true },
  { to: '/composer', label: 'Compose', Icon: PenLine },
  { to: '/analytics', label: 'Analytics', Icon: BarChart2 },
  { to: '/connect', label: 'Connect', Icon: Link2 },
];

function Sidebar({ queueCount }: { queueCount: number }) {
  const [agentOnline, setAgentOnline] = useState<boolean | null>(null);

  useEffect(() => {
    api('/health')
      .then(() => setAgentOnline(true))
      .catch(() => setAgentOnline(false));
  }, []);

  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-wordmark">bf marketing</div>
      </div>
      <div className="sidebar-nav">
        {NAV_ITEMS.map(({ to, label, Icon, exact, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={15} />
            {label}
            {badge && queueCount > 0 && (
              <span className="nav-badge">{queueCount}</span>
            )}
          </NavLink>
        ))}
      </div>
      <div className="sidebar-footer">
        <div className="agent-status">
          <div className={`agent-dot ${agentOnline === null ? 'connecting' : agentOnline ? '' : 'connecting'}`} />
          {agentOnline === null
            ? 'connecting...'
            : agentOnline
            ? 'agent active'
            : 'api offline'}
        </div>
      </div>
    </nav>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.2 } },
};

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <Routes location={location}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/strategy" element={<Strategy />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/queue" element={<ApprovalQueue />} />
          <Route path="/composer" element={<Composer />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/connect" element={<Connect />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [queueCount, setQueueCount] = useState(0);

  useEffect(() => {
    api<QueueSummary>('/queue')
      .then((data) => {
        const count = (data.queue ?? []).filter(
          (p) => p.status === 'pending' || p.status === 'draft'
        ).length;
        setQueueCount(count);
      })
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <ScrollProgress />
      <div className="app-layout">
        <Sidebar queueCount={queueCount} />
        <main className="main-content">
          <AnimatedRoutes />
        </main>
      </div>
    </BrowserRouter>
  );
}
