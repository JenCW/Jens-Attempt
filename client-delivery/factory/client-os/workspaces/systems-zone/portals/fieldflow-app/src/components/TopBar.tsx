import { useNavigate } from "react-router-dom";
import { ChevronLeft, Bell, LogOut } from "lucide-react";
import { logout } from "../lib/auth";

type Props = {
  title: string;
  back?: boolean;
  rightSlot?: React.ReactNode;
  onAlerts?: () => void;
};

export default function TopBar({ title, back, rightSlot, onAlerts }: Props) {
  const nav = useNavigate();
  return (
    <div className="safe-top sticky top-0 z-20 bg-cream/95 backdrop-blur border-b border-ink/10">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2 min-w-0">
          {back ? (
            <button
              onClick={() => nav(-1)}
              className="p-2 -ml-2 rounded-full hover:bg-ink/5"
              aria-label="Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          ) : null}
          <h1 className="text-xl font-display truncate">{title}</h1>
        </div>
        <div className="flex items-center gap-1">
          {rightSlot}
          {onAlerts ? (
            <button
              onClick={onAlerts}
              className="p-2 rounded-full hover:bg-ink/5"
              aria-label="Alerts"
            >
              <Bell className="w-5 h-5" />
            </button>
          ) : null}
          <button
            onClick={logout}
            className="p-2 rounded-full hover:bg-ink/5"
            aria-label="Sign out"
          >
            <LogOut className="w-5 h-5 opacity-60" />
          </button>
        </div>
      </div>
    </div>
  );
}
