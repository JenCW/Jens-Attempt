import { TaskList } from "@/components/TaskList";
import CommFeedCard from "@/components/daily-dashboard/CommFeedCard";
import CalendarWeekCard from "@/components/daily-dashboard/CalendarWeekCard";
import TriagedEmailsCard from "@/components/daily-dashboard/TriagedEmailsCard";
import ReceptionistLogCard from "@/components/daily-dashboard/ReceptionistLogCard";
import MarketingCard from "@/components/daily-dashboard/MarketingCard";
import SalesCard from "@/components/daily-dashboard/SalesCard";

export default function DailyDashboard() {
  return (
    <div className="font-sans text-slate-900 flex flex-col gap-3">
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2">
          <CommFeedCard />
        </div>
        <div className="rounded-2xl bg-[#0E0E0E] border border-[rgba(255,255,255,0.07)] shadow-[0_8px_30px_rgba(0,0,0,0.25)] overflow-hidden">
          <div className="flex items-baseline justify-between px-5 pt-4 pb-3 border-b border-[rgba(255,255,255,0.06)]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#21B9B2] mb-1">To-dos</div>
              <div className="text-[12px] text-[#8A8A85]">Check a card to finish it — it marks done at the source.</div>
            </div>
            <a href="#tasks" className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C7C76] hover:text-[#2BE9D9] no-underline">
              Open all →
            </a>
          </div>
          <div className="px-5 py-4">
            <TaskList />
          </div>
        </div>
      </section>

      <CalendarWeekCard />

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <TriagedEmailsCard />
        <ReceptionistLogCard />
      </section>

      <MarketingCard />

      <SalesCard />
    </div>
  );
}
