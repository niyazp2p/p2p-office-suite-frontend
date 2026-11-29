"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, X, AlertCircle } from "lucide-react";
import { TimesheetCreatePayload } from "@/types/schedule";
import { TaskResponse } from "@/types/task";
import { ScheduleService } from "@/lib/schedule-service";
import { TaskService } from "@/lib/task-service";

interface LogTimeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTimeLogged: () => void;
}

export function LogTimeModal({ isOpen, onClose, onTimeLogged }: LogTimeModalProps) {
  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [hoursSpent, setHoursSpent] = useState<number>(4.0);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDate(new Date().toISOString().slice(0, 10));
      TaskService.listTasks({ limit: 100 })
        .then(setTasks)
        .catch(() => {});
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const payload: TimesheetCreatePayload = {
        task_id: selectedTaskId || null,
        date: date || new Date().toISOString().slice(0, 10),
        hours_spent: Number(hoursSpent),
        notes: notes.trim() || null,
      };

      await ScheduleService.createTimesheet(payload);
      onTimeLogged();
      onClose();
      setNotes("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to record timesheet entry");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-p2p-navy/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-white rounded-3xl border border-p2p-slate p-6 shadow-dock-elevated"
          >
            <div className="flex items-center justify-between pb-3 border-b border-p2p-slate">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-p2p-frost text-p2p-cobalt border border-p2p-slate">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">Log Working Hours</h3>
                  <p className="text-[11px] text-p2p-ink-muted">Submit billable hours for supervisor review</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-600">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                  Linked Task (Optional)
                </label>
                <select
                  value={selectedTaskId}
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                >
                  <option value="">-- General Operational Work (No Task) --</option>
                  {tasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Hours Spent *</label>
                  <input
                    type="number"
                    step="0.25"
                    min="0.25"
                    max="24"
                    required
                    value={hoursSpent}
                    onChange={(e) => setHoursSpent(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Log Notes</label>
                <textarea
                  rows={3}
                  placeholder="Summary of progress, challenges, or deliverables achieved..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-p2p-slate">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-1/2 py-2.5 rounded-xl text-xs font-medium text-p2p-ink-muted hover:bg-p2p-frost border border-p2p-slate"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-1/2 py-2.5 rounded-xl text-xs font-semibold bg-p2p-cobalt text-white hover:bg-p2p-cobalt-hover shadow-cobalt-glow transition-all disabled:opacity-50"
                >
                  {isSubmitting ? "Logging..." : "Submit Log"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}