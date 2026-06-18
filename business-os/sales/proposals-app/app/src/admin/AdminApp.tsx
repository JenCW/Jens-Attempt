import { useState } from "react";
import { Routes, Route, NavLink, useNavigate } from "react-router-dom";
import Dashboard from "./Dashboard";
import DocumentEditor from "./DocumentEditor";
import DocumentDetail from "./DocumentDetail";
import { FileText, Plus, LayoutDashboard } from "lucide-react";

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || "";

function AuthGate({ onAuth }: { onAuth: (key: string) => void }) {
  const [val, setVal] = useState("");
  const [err, setErr] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ADMIN_PASSWORD || val === ADMIN_PASSWORD) {
      // Store admin key for API calls (password doubles as API key hint)
      onAuth(val);
    } else {
      setErr(true);
    }
  }

  return (
    <div className="admin-view flex items-center justify-center min-h-screen">
      <div className="w-full max-w-sm px-8">
        <p className="text-caps text-admin-muted mb-8">branded+flow</p>
        <h1 className="font-serif text-3xl text-admin-text mb-8">Proposals</h1>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="password"
            placeholder="Password"
            value={val}
            onChange={(e) => { setVal(e.target.value); setErr(false); }}
            autoFocus
            className="w-full bg-admin-surface border border-admin-border rounded px-4 py-3 text-admin-text placeholder-admin-muted focus:outline-none focus:border-white/30"
          />
          {err && <p className="text-red-400 text-sm">Incorrect password</p>}
          <button
            type="submit"
            className="w-full bg-white text-ink py-3 text-sm font-medium hover:bg-paper/90 transition-colors"
          >
            Enter
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [adminKey, setAdminKey] = useState<string | null>(
    () => sessionStorage.getItem("proposals_admin_key")
  );

  function handleAuth(key: string) {
    sessionStorage.setItem("proposals_admin_key", key);
    setAdminKey(key);
  }

  if (!adminKey && ADMIN_PASSWORD) {
    return <AuthGate onAuth={handleAuth} />;
  }

  return (
    <div className="admin-view flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 border-r border-admin-border flex-shrink-0 flex flex-col p-6">
        <p className="text-caps text-admin-muted mb-8">branded+flow</p>
        <nav className="space-y-1 flex-1">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                isActive
                  ? "bg-admin-surface text-admin-text"
                  : "text-admin-muted hover:text-admin-text"
              }`
            }
          >
            <LayoutDashboard size={15} />
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/new"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                isActive
                  ? "bg-admin-surface text-admin-text"
                  : "text-admin-muted hover:text-admin-text"
              }`
            }
          >
            <Plus size={15} />
            New Document
          </NavLink>
        </nav>
        <button
          onClick={() => {
            sessionStorage.removeItem("proposals_admin_key");
            setAdminKey(null);
          }}
          className="text-xs text-admin-muted hover:text-admin-text transition-colors text-left"
        >
          Sign out
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route index element={<Dashboard adminKey={adminKey || ""} />} />
          <Route path="new" element={<DocumentEditor adminKey={adminKey || ""} mode="create" />} />
          <Route path=":id/edit" element={<DocumentEditor adminKey={adminKey || ""} mode="edit" />} />
          <Route path=":id" element={<DocumentDetail adminKey={adminKey || ""} />} />
        </Routes>
      </main>
    </div>
  );
}
