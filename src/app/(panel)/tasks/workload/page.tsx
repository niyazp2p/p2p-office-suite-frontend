"use client";

import React, { useState, useEffect } from "react";
import { Activity, RefreshCw, AlertTriangle, CheckCircle2, User } from "lucide-react";
import { WorkloadResponse } from "@/types/task";
import { TaskService } from "@/lib/task-service";

export default function TaskWorkloadPage() {
  const [horizon, setHorizon] = useState<number>(14);
  const [workload, setWorkload] = useState<WorkloadResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWorkload = (days: number) => {
    setIsLoading(true);
    TaskService.getWorkloadCapacity(days)
      .then(setWorkload)
      .catch((err) => console.error("Workload fetch error:", err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchWorkload(horizon);
  }, [horizon]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Team Workload & Capacity Analyzer
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Aggregated assigned hours across reporting branches; automatically flags &gt;8h/day overallocations
          </p>
        </div>

        {/* Horizon Controller */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-p2p-frost border border-p2p-slate self-start sm:self-auto font-mono text-xs">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              onClick={() => setHorizon(d)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                horizon === d
                  ? "bg-p2p-cobalt text-white shadow-xs"
                  : "text-p2p-ink-muted hover:text-p2p-navy"
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {isLoading || !workload ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
          Recalculating capacity matrix...
        </div>
      ) : workload.users.length === 0 ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted">
          No active team members in your operational subtree.
        </div>
      ) : (
        <div className="space-y-4">
          {workload.users.map((u) => (
            <div
              key={u.user_id}
              className={`p-5 rounded-2xl bg-white border shadow-card-modern ${
                u.is_overallocated ? "border-red-300 ring-1 ring-red-200" : "border-p2p-slate"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-p2p-navy font-display">{u.user_name}</h3>
                    {u.is_overallocated ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-red-100 text-red-700 font-bold">
                        <AlertTriangle className="w-3 h-3" /> OVERALLOCATED (&gt;8h/day)
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-100 text-emerald-700 font-bold">
                        <CheckCircle2 className="w-3 h-3" /> BALANCED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-p2p-ink-muted mt-0.5">
                    {u.department || "Core Engineering Branch"}
                  </p>
                </div>

                <div className="text-left sm:text-right font-mono">
                  <span className="text-[11px] text-p2p-ink-muted block">Total Allocated</span>
                  <strong className="text-sm text-p2p-navy">{u.total_allocated_hours} hrs</strong>
                </div>
              </div>

              {/* Daily Allocation Heatmap Bars */}
              <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5 pt-3 border-t border-p2p-slate/70">
                {u.daily_breakdown.map((day) => {
                  const isOver = day.hours > 8.0;
                  return (
                    <div
                      key={day.date}
                      className={`p-2 rounded-xl text-center border flex flex-col justify-between transition-colors ${
                        isOver
                          ? "bg-red-50 border-red-200 text-red-700"
                          : day.hours > 0
                          ? "bg-blue-50 border-blue-200 text-p2p-cobalt"
                          : "bg-p2p-frost border-p2p-slate text-slate-400"
                      }`}
                    >
                      <span className="text-[9px] font-mono block">
                        {new Date(day.date).getDate()}
                      </span>
                      <strong className="text-[11px] font-mono">{day.hours}h</strong>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}