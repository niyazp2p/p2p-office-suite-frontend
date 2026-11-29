import React from "react";
import { CalendarDays, Video, BookmarkCheck } from "lucide-react";
import { UpcomingEventMini } from "@/types/dashboard";

export function TodayScheduleWidget({ events }: { events: UpcomingEventMini[] }) {
  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (!events || events.length === 0) {
    return (
      <div className="p-6 text-center text-xs text-p2p-ink-muted bg-p2p-frost rounded-xl border border-p2p-slate">
        No meetings or calendar milestones scheduled for today.
      </div>
    );
  }

  return (
    <div className="divide-y divide-p2p-slate/70">
      {events.map((evt) => {
        const isMeeting = evt.type === "MEETING";
        return (
          <div key={evt.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-3">
            <div
              className={`p-2 rounded-xl mt-0.5 border ${
                isMeeting
                  ? "bg-blue-50/80 border-blue-200 text-p2p-cobalt"
                  : "bg-cyan-50/80 border-cyan-200 text-cyan-800"
              }`}
            >
              {isMeeting ? <Video className="w-3.5 h-3.5" /> : <CalendarDays className="w-3.5 h-3.5" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-p2p-navy truncate">
                  {evt.title}
                </span>
                <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-p2p-frost text-p2p-ink-muted border border-p2p-slate">
                  {evt.type}
                </span>
              </div>
              <p className="text-[11px] font-mono text-p2p-ink-muted mt-0.5">
                {formatTime(evt.start)} – {formatTime(evt.end)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}