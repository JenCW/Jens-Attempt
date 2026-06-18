import { LayoutDashboard, TrendingUp, Calendar, Users, DollarSign } from "lucide-react";

const NAV_ITEMS = [
  { id: "morning-brief", icon: LayoutDashboard, label: "Brief" },
  { id: "sales-pipeline", icon: TrendingUp, label: "Sales" },
  { id: "marketing-content", icon: Calendar, label: "Marketing" },
  { id: "clients", icon: Users, label: "Clients" },
  { id: "financials", icon: DollarSign, label: "Financials" },
] as const;

export function MobileNav({ active }: { active: string }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {NAV_ITEMS.map(({ id, icon: Icon, label }) => (
        <a
          key={id}
          href={`#${id}`}
          className={`mobile-nav-item${active === id ? " active" : ""}`}
          aria-current={active === id ? "page" : undefined}
        >
          <Icon size={20} strokeWidth={1.5} />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
