import { Routes, Route, Navigate } from "react-router-dom";
import AdminApp from "./admin/AdminApp";
import ProposalPage from "./client/ProposalPage";

export default function App() {
  return (
    <Routes>
      {/* Admin routes */}
      <Route path="/admin/*" element={<AdminApp />} />
      {/* Client-facing document view */}
      <Route path="/p/:slug" element={<ProposalPage />} />
      {/* Default redirect to admin */}
      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
