import { Fragment, useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { Card, CardHeader } from "./primitives";

const eventStyles: Record<string, string> = {
  meeting: "bg-brand-teal/10 border-l-brand-teal text-slate-900",
  call: "bg-indigo-50 border-l-indigo-500 text-slate-900",
  block: "bg-slate-100 border-l-slate-500 text-slate-800",
  prep: "bg-amber-50 border-l-amber-500 text-slate-900",
};

type WeekEvent = {
  day: number;
  startHour: number;
  durationH: number;
  title: string;
  with?: string;
  type: string;
  href: string;
};

type CalendarWeek = {
  configured: boolean;
  message?: string;
  error?: string;
  weekLabel?: string;
  hours?: number[];
  days?: string[];
  today?: number;
  source?: { label: string; href: string };
  events?: WeekEvent[];
};

export default function CalendarWeekCard() {
  const [week, setWeek] = useState<CalendarWeek | null>(null);
  const [error, setError] = useState<string | null>(null);
  const slotH = 58;

  useEffect(() => {
    fetchApi<CalendarWeek>("/calendar/week")
      .then(setWeek)
      .catch((e) => setError(e.message));
  }, []);

  if (error || (week && (!week.configured || week.error))) {
    return (
      <Card>
        <CardHeader
          eyebrow="Week of"
          title="Calendar"
          hint="Live Google Calendar feed."
          action={{ label: "Open Google Cal", href: "https://calendar.google.com/calendar/u/0/r/week" }}
        />
        <div className="px-5 py-6 text-sm text-slate-600 space-y-2">
          <div className="font-semibold text-slate-900">Calendar isn't connected yet.</div>
          <div>{week?.message || week?.error || error}</div>
          <div className="text-xs text-slate-500">
            Google Calendar → Settings → your calendar → "Secret address in iCal format" → paste as
            CALENDAR_ICS_URL in the Render env for brandedflow-hub-api.
          </div>
        </div>
      </Card>
    );
  }

  if (!week) {
    return (
      <Card>
        <CardHeader eyebrow="Week of" title="Calendar" hint="Loading live calendar…" />
        <div className="px-5 py-6 text-sm text-slate-500">Loading…</div>
      </Card>
    );
  }

  const hours = week.hours ?? [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  const days = week.days ?? ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const events = week.events ?? [];
  const startHour = hours[0];

  return (
    <Card>
      <CardHeader
        eyebrow="Week of"
        title={week.weekLabel ?? ""}
        hint="8am – 6pm · today highlighted · live from Google Calendar."
        source={week.source}
        action={{ label: "Open Google Cal", href: week.source?.href ?? "#" }}
      />
      <div className="px-5 py-4 overflow-x-auto">
        <div className="grid grid-cols-[60px_repeat(5,1fr)] gap-0 min-w-[640px]">
          <div />
          {days.map((d, i) => (
            <div
              key={d}
              className={`font-mono uppercase tracking-eyebrow text-center py-2 font-semibold border-b border-slate-200 ${
                i === week.today ? "bg-brand-teal/10 text-brand-teal" : "text-slate-600"
              }`}
              style={{ fontSize: "clamp(0.65rem, 0.4vw + 0.55rem, 0.78rem)" }}
            >
              {d}
            </div>
          ))}

          {hours.map((h) => (
            <Fragment key={`row-${h}`}>
              <div
                className="font-mono tabular-nums text-slate-500 text-right pr-2 pt-1 font-medium"
                style={{ height: slotH, fontSize: "clamp(0.65rem, 0.4vw + 0.55rem, 0.78rem)" }}
              >
                {h % 12 === 0 ? 12 : h % 12}
                {h < 12 ? "a" : "p"}
              </div>
              {days.map((_, dayIdx) => (
                <div
                  key={`cell-${h}-${dayIdx}`}
                  className={`border-l border-slate-100 border-b border-slate-100 relative ${
                    dayIdx === week.today ? "bg-brand-teal/[0.03]" : ""
                  }`}
                  style={{ height: slotH }}
                />
              ))}
            </Fragment>
          ))}
        </div>

        <div className="relative">
          <div className="absolute inset-0 grid grid-cols-[60px_repeat(5,1fr)] gap-0 pointer-events-none min-w-[640px]">
            <div />
            {days.map((_, dayIdx) => {
              const dayEvents = events.filter((e) => e.day === dayIdx);
              return (
                <div key={dayIdx} className="relative">
                  {dayEvents.map((e, i) => {
                    const top = (e.startHour - startHour) * slotH;
                    const height = e.durationH * slotH - 3;
                    const styles = eventStyles[e.type] || eventStyles.meeting;
                    return (
                      <a
                        key={i}
                        href={e.href}
                        className={`absolute left-1 right-1 rounded border-l-2 px-2 py-1 leading-tight font-medium pointer-events-auto hover:!shadow-md transition-shadow ${styles} overflow-hidden`}
                        style={{
                          top: -slotH * hours.length + top,
                          height,
                          fontSize: "clamp(0.7rem, 0.3vw + 0.6rem, 0.8rem)",
                        }}
                        title={`${e.title}${e.with ? " · " + e.with : ""}`}
                      >
                        <div className="font-semibold tracking-tight truncate">{e.title}</div>
                        {e.with && height > 36 && (
                          <div
                            className="text-slate-700 truncate font-medium"
                            style={{ fontSize: "clamp(0.62rem, 0.25vw + 0.55rem, 0.7rem)" }}
                          >
                            {e.with}
                          </div>
                        )}
                      </a>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
