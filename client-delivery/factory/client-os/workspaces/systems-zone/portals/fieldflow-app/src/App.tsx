import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { currentUser, close, onLogin, onLogout } from "./lib/auth";
import SuperDashboard from "./super/SuperDashboard";
import NewNote from "./super/NewNote";
import DispatchHistory from "./super/DispatchHistory";
import AlertsPanel from "./super/AlertsPanel";
import HomeownerDashboard from "./homeowner/HomeownerDashboard";
import TradeConfirm from "./trade/TradeConfirm";
import Landing from "./Landing";

export default function App() {
  const [, setTick] = useState(0);
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    onLogin(() => {
      bump();
      close();
      // Homeowner deep link — stay put. Otherwise default super.
      if (!loc.pathname.startsWith("/home/")) nav("/super");
    });
    onLogout(() => { bump(); nav("/"); });
  }, [nav, loc.pathname]);

  const user = currentUser();

  return (
    <Routes>
      {/* Public trade confirm (no login) */}
      <Route path="/t/:token" element={<TradeConfirm />} />

      {/* Landing / login */}
      <Route path="/" element={<Landing />} />

      {/* Super */}
      <Route path="/super" element={user ? <SuperDashboard /> : <Navigate to="/" replace />} />
      <Route path="/super/new-note" element={user ? <NewNote /> : <Navigate to="/" replace />} />
      <Route path="/super/new-note/:projectId" element={user ? <NewNote /> : <Navigate to="/" replace />} />
      <Route path="/super/dispatches/:projectId" element={user ? <DispatchHistory /> : <Navigate to="/" replace />} />
      <Route path="/super/alerts" element={user ? <AlertsPanel /> : <Navigate to="/" replace />} />

      {/* Homeowner */}
      <Route path="/home/:projectId" element={user ? <HomeownerDashboard /> : <Navigate to="/" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
