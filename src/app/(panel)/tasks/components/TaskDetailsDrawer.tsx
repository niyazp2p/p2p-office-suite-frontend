"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Clock, User, Link2, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { TaskDetailResponse, TaskStatus } from "@/types/task";
import { TaskService } from "@/lib/task-service";
import { StatusBadge } from "./StatusBadge";
import { PriorityBadge } from "./PriorityBadge";

interface TaskDetailsDrawerProps {
  taskId: string | null;
  onClose: () => void;
  onTaskUpdated: () => void;
}

export default function TaskDetailsDrawer({
  taskId,
  onClose,
  onTaskUpdated,
}: TaskDetailsDrawerProps) {
  const [task, setTask] = useState<TaskDetailResponse | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (taskId) {
      setIsLoading(true);
      setStatusError(null);
      TaskService.getTaskById(taskId)
        .then(setTask)
        .catch((err) => console.error(err))
        .finally(() => setIsLoading(false));
    } else {
      setTask(null);
    }
  }, [taskId]);

  if (!taskId) return null;

  const handleStatusChange = async (newStatus: TaskStatus) => {
    setStatusError(null);
    try {
      await TaskService.updateTaskStatus(taskId, { status: newStatus });
      const refreshed = await TaskService.getTaskById(taskId);
      setTask(refreshed);
      onTaskUpdated();
    } catch (err: unknown) {
      setStatusError(err instanceof Error ? err.message : "Status transition denied.");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      await TaskService.deleteTask(taskId);
      onTaskUpdated();
      onClose();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-p2p-navy/30 backdrop-blur-xs">
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full max-w-md bg-white h-full shadow-2xl border-l border-p2p-slate flex flex-col p-6 overflow-y-auto"
        >
          {isLoading || !task ? (
            <div className="flex-1 flex items-center justify-center text-xs text-p2p-ink-muted font-mono">
              Fetching task graph from Render...
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-p2p-slate">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <h2 className="text-base font-bold text-p2p-navy font-display line-clamp-2">
                    {task.title}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-p2p-frost"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Gate Error Alert */}
              {statusError && (
                <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{statusError}</span>
                </div>
              )}

              {/* Description */}
              <div className="py-4 border-b border-p2p-slate">
                <span className="text-[11px] font-mono uppercase text-p2p-ink-muted">
                  Description
                </span>
                <p className="mt-1 text-xs text-p2p-ink-primary whitespace-pre-wrap leading-relaxed">
                  {task.description || "No description provided."}
                </p>
              </div>

              {/* Assignee & Dates */}
              <div className="py-4 space-y-3 text-xs border-b border-p2p-slate">
                <div className="flex items-center justify-between">
                  <span className="text-p2p-ink-muted flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-p2p-cobalt" /> Assignee
                  </span>
                  <span className="font-semibold text-p2p-navy">
                    {task.assignee
                      ? `${task.assignee.first_name} ${task.assignee.last_name}`
                      : "Unassigned"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-p2p-ink-muted flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-p2p-cobalt" /> Start Date
                  </span>
                  <span className="font-mono text-slate-600">
                    {task.start_date ? new Date(task.start_date).toLocaleDateString() : "Not set"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-p2p-ink-muted flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-p2p-cobalt" /> Due Date
                  </span>
                  <span className="font-mono font-semibold text-p2p-navy">
                    {task.due_date ? new Date(task.due_date).toLocaleDateString() : "Not set"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-p2p-ink-muted flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-p2p-cobalt" /> Estimated Hours
                  </span>
                  <span className="font-mono font-semibold text-p2p-navy">
                    {task.estimated_hours}h
                  </span>
                </div>
              </div>

              {/* DAG Dependencies Section */}
              <div className="py-4 border-b border-p2p-slate space-y-2">
                <span className="text-[11px] font-mono uppercase text-p2p-ink-muted flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-p2p-cobalt" /> Finish-to-Start DAG Edges
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-p2p-frost border border-p2p-slate">
                    <span className="text-[10px] font-mono text-p2p-ink-muted block">Preceding</span>
                    <strong className="text-sm font-mono text-p2p-navy">
                      {task.preceding_task_ids.length}
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-p2p-frost border border-p2p-slate">
                    <span className="text-[10px] font-mono text-p2p-ink-muted block">Dependent</span>
                    <strong className="text-sm font-mono text-p2p-navy">
                      {task.dependent_task_ids.length}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Status State Transition Gate */}
              <div className="py-4 border-b border-p2p-slate">
                <span className="text-[11px] font-mono uppercase text-p2p-ink-muted mb-2 block">
                  Workflow State Gate
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "BLOCKED"] as TaskStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(st)}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-mono font-semibold transition-all ${
                          task.status === st
                            ? "bg-p2p-cobalt text-white shadow-xs"
                            : "bg-p2p-frost hover:bg-p2p-slate text-p2p-ink-muted hover:text-p2p-navy border border-p2p-slate"
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-auto pt-4 flex gap-2">
                <button
                  onClick={handleDelete}
                  className="w-full py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center justify-center gap-1.5 border border-red-200 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Task</span>
                </button>
              </div>
            </>
          )}
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}