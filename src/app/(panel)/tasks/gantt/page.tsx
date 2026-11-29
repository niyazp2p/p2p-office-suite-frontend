"use client";

import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw, Plus, Calendar, Link2 } from "lucide-react";
import { GanttResponse } from "@/types/task";
import { TaskService } from "@/lib/task-service";
import { PriorityBadge } from "../components/PriorityBadge";
import { StatusBadge } from "../components/StatusBadge";
import TaskDetailsDrawer from "../components/TaskDetailsDrawer";

export default function TaskGanttPage() {
  const [ganttData, setGanttData] = useState<GanttResponse | null>(null);
  const [inspectTaskId, setInspectTaskId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchGantt = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await TaskService.getGanttData();
      setGanttData(data);
    } catch (err: unknown) {
      console.error("Gantt fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGantt();
  }, [fetchGantt]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Gantt Schedule & Dependency Timeline
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Finish-to-Start DAG dependency chains with automated cascading date shifts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchGantt()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>
        </div>
      </div>

      {isLoading || !ganttData ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
          Calculating timeline dependencies from Render...
        </div>
      ) : ganttData.data.length === 0 ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted">
          No scheduled tasks with dates found in your operational branch.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Dependency Links Counter */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-p2p-frost border border-p2p-slate text-xs font-mono text-p2p-navy w-fit">
            <Link2 className="w-3.5 h-3.5 text-p2p-cobalt" />
            <span>Active Dependency Constraints: {ganttData.links.length}</span>
          </div>

          {/* Timeline Nodes Grid */}
          <div className="bg-white rounded-2xl border border-p2p-slate divide-y divide-p2p-slate shadow-card-modern overflow-hidden">
            {ganttData.data.map((item) => (
              <div
                key={item.id}
                onClick={() => setInspectTaskId(item.id)}
                className="p-4 hover:bg-p2p-frost/60 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={item.status} />
                    <PriorityBadge priority={item.priority} />
                    <span className="text-[10px] font-mono text-p2p-ink-muted">
                      {item.duration} day{item.duration > 1 ? "s" : ""}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">{item.text}</h3>
                  <p className="text-xs text-p2p-ink-muted mt-0.5">
                    Assignee: <strong className="text-p2p-navy">{item.assignee_name}</strong>
                  </p>
                </div>

                {/* Horizontal Progress Timeline Bar */}
                <div className="w-full md:w-64">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mb-1">
                    <span>{item.start_date ? new Date(item.start_date).toLocaleDateString() : "—"}</span>
                    <span>{item.end_date ? new Date(item.end_date).toLocaleDateString() : "—"}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                    <div
                      className="h-full bg-gradient-to-r from-p2p-cobalt to-p2p-electric transition-all"
                      style={{ width: `${Math.round(item.progress * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <TaskDetailsDrawer
        taskId={inspectTaskId}
        onClose={() => setInspectTaskId(null)}
        onTaskUpdated={() => fetchGantt()}
      />
    </div>
  );
}