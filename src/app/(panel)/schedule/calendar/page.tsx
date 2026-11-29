"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { format, startOfWeek, endOfWeek, addDays, isSameDay } from "date-fns";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Video,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { AggregatedCalendarItem } from "@/types/schedule";
import { ScheduleService } from "@/lib/schedule-service";
import { CreateEventModal } from "../components/CreateEventModal";
import { useScheduleWebSocket } from "@/hooks/useScheduleWebsocket";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<AggregatedCalendarItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Initialize client date once mounted
  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  // Compute stable week boundary timestamps
  const weekStart = useMemo(() => {
    if (!currentDate) return null;
    return startOfWeek(currentDate, { weekStartsOn: 1 });
  }, [currentDate]);

  const weekEnd = useMemo(() => {
    if (!currentDate) return null;
    return endOfWeek(currentDate, { weekStartsOn: 1 });
  }, [currentDate]);

  const weekDays = useMemo(() => {
    if (!weekStart) return [];
    return Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));
  }, [weekStart]);

  // Rely strictly on primitive ISO strings to prevent reference equality re-triggers
  const weekStartISO = weekStart ? weekStart.toISOString() : null;
  const weekEndISO = weekEnd ? weekEnd.toISOString() : null;

  const fetchCalendar = useCallback(async () => {
    if (!weekStartISO || !weekEndISO) return;
    setIsLoading(true);
    try {
      const data = await ScheduleService.getAggregatedCalendar(
        weekStartISO,
        weekEndISO
      );
      setEvents(data);
    } catch (err: unknown) {
      console.error("Calendar fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [weekStartISO, weekEndISO]);

  useEffect(() => {
    if (weekStartISO && weekEndISO) {
      fetchCalendar();
    }
  }, [fetchCalendar, weekStartISO, weekEndISO]);

  // Stable handler for WebSocket push notifications
  const handleWsMessage = useCallback(() => {
    fetchCalendar();
  }, [fetchCalendar]);

  const { isConnected } = useScheduleWebSocket(handleWsMessage);

  const handleDeleteEvent = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Remove this calendar event?")) return;
    try {
      await ScheduleService.deleteCalendarEvent(id);
      fetchCalendar();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  };

  // SSR Prerender Guard
  if (!currentDate || !weekStart || !weekEnd) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 bg-p2p-frost rounded-xl border border-p2p-slate" />
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3 min-h-[480px]">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="min-h-[480px] rounded-2xl border border-p2p-slate bg-white p-3"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-p2p-navy font-display">
              Aggregated Calendar & Deadlines
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold flex items-center gap-1 border ${
                isConnected
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isConnected ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                }`}
              />
              {isConnected ? "WS-LIVE" : "SYNC"}
            </span>
          </div>
          <p className="text-xs text-p2p-ink-muted">
            Unified view of meetings, company milestones, and scheduled task spans
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Week Date Navigator */}
          <div className="flex items-center gap-1 bg-p2p-frost p-1 rounded-xl border border-p2p-slate">
            <button
              onClick={() => setCurrentDate((prev) => (prev ? addDays(prev, -7) : null))}
              className="p-1 rounded-lg text-slate-500 hover:text-p2p-navy hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-semibold px-2 text-p2p-navy">
              {format(weekStart, "MMM d")} - {format(weekEnd, "MMM d, yyyy")}
            </span>
            <button
              onClick={() => setCurrentDate((prev) => (prev ? addDays(prev, 7) : null))}
              className="p-1 rounded-lg text-slate-500 hover:text-p2p-navy hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => fetchCalendar()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Event</span>
          </button>
        </div>
      </div>

      {/* 7-Day Week Calendar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {weekDays.map((day) => {
          const isToday = isSameDay(day, new Date());
          const dayEvents = events.filter((ev) => isSameDay(new Date(ev.start), day));

          return (
            <div
              key={day.toISOString()}
              className={`min-h-[480px] rounded-2xl border p-3 flex flex-col transition-all ${
                isToday
                  ? "bg-blue-50/40 border-p2p-electric shadow-xs"
                  : "bg-white border-p2p-slate"
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-p2p-slate">
                <span className="text-xs font-bold text-p2p-navy font-display">
                  {format(day, "EEE")}
                </span>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold ${
                    isToday ? "bg-p2p-cobalt text-white" : "text-p2p-ink-muted"
                  }`}
                >
                  {format(day, "d")}
                </span>
              </div>

              {/* Event Stack */}
              <div className="flex-1 flex flex-col gap-2">
                {dayEvents.map((ev) => {
                  const isTask = ev.item_type === "TASK_DEADLINE";
                  const isMeeting = ev.item_type === "MEETING";

                  return (
                    <div
                      key={ev.id}
                      className={`p-2 rounded-xl border text-xs shadow-xs transition-transform hover:scale-[1.02] ${
                        isTask
                          ? "bg-slate-50 border-slate-200 text-slate-800"
                          : isMeeting
                          ? "bg-cyan-50/80 border-cyan-200 text-cyan-900"
                          : "bg-purple-50/80 border-purple-200 text-purple-900"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className="font-semibold uppercase tracking-wider flex items-center gap-1">
                          {isMeeting && <Video className="w-3 h-3 text-cyan-600" />}
                          {isTask && <CheckCircle2 className="w-3 h-3 text-slate-500" />}
                          {ev.item_type.replace("_", " ")}
                        </span>
                        {!isTask && (
                          <button
                            onClick={(e) => handleDeleteEvent(ev.id, e)}
                            className="text-slate-400 hover:text-red-500 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      <h4 className="font-semibold text-xs leading-snug line-clamp-2">
                        {ev.title}
                      </h4>

                      <div className="mt-1 pt-1 border-t border-slate-200/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                        <span>{format(new Date(ev.start), "HH:mm")}</span>
                        <span className="truncate max-w-[80px]">{ev.assignee_name}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <CreateEventModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onEventCreated={() => fetchCalendar()}
      />
    </div>
  );
}