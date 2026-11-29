"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, RefreshCw, Filter, Search, ArrowUpDown } from "lucide-react";
import { Priority, TaskResponse, TaskStatus } from "@/types/task";
import { TaskService } from "@/lib/task-service";
import { PriorityBadge } from "../components/PriorityBadge";
import { StatusBadge } from "../components/StatusBadge";
import { CreateTaskModal } from "../components/CreateTaskModal";
import TaskDetailsDrawer from "../components/TaskDetailsDrawer";

export default function TaskListPage() {
  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [inspectTaskId, setInspectTaskId] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await TaskService.listTasks({
        status: statusFilter ? (statusFilter as TaskStatus) : undefined,
        priority: priorityFilter ? (priorityFilter as Priority) : undefined,
        limit: 100,
      });
      setTasks(data);
    } catch (err: unknown) {
      console.error("Failed to load tasks:", err);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            High-Performance Tabular Tasks
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Paginated spreadsheet layout scoped to your downstream operational subtree
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchTasks()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-p2p-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
          >
            <option value="">All Statuses</option>
            <option value="TODO">TODO</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="IN_REVIEW">IN_REVIEW</option>
            <option value="DONE">DONE</option>
            <option value="BLOCKED">BLOCKED</option>
          </select>
        </div>

        <div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
          >
            <option value="">All Priorities</option>
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="URGENT">URGENT</option>
          </select>
        </div>
      </div>

      {/* Spreadsheet Table */}
      <div className="bg-white rounded-2xl border border-p2p-slate overflow-hidden shadow-card-modern">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-p2p-frost/90 border-b border-p2p-slate text-p2p-ink-muted font-mono uppercase text-[11px]">
                <th className="py-3 px-4">Task Title</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Assignee</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 text-right">Est. Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-p2p-slate">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-p2p-ink-muted font-mono">
                    Querying tasks from Render backend...
                  </td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-p2p-ink-muted">
                    No tasks match the active filters.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => setInspectTaskId(t.id)}
                    className="hover:bg-p2p-frost/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-p2p-navy max-w-xs truncate">
                      {t.title}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3 px-4">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="py-3 px-4 text-p2p-ink-primary">
                      {t.assignee
                        ? `${t.assignee.first_name} ${t.assignee.last_name}`
                        : "Unassigned"}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {t.due_date ? new Date(t.due_date).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-p2p-navy text-right">
                      {t.estimated_hours}h
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals & Drawers */}
      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onTaskCreated={() => fetchTasks()}
        existingTasks={tasks}
      />

      <TaskDetailsDrawer
        taskId={inspectTaskId}
        onClose={() => setInspectTaskId(null)}
        onTaskUpdated={() => fetchTasks()}
      />
    </div>
  );
}