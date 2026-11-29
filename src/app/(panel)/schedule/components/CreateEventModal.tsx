"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarPlus, X, AlertCircle } from "lucide-react";
import { CalendarEventCreatePayload } from "@/types/schedule";
import { ScheduleService } from "@/lib/schedule-service";

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEventCreated: () => void;
  initialDate?: string;
}

export function CreateEventModal({
  isOpen,
  onClose,
  onEventCreated,
  initialDate,
}: CreateEventModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  // Defer date reads until client mounts to satisfy Turbopack prerender rules
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isMeeting, setIsMeeting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      const defaultStart = initialDate
        ? `${initialDate}T09:00`
        : now.toISOString().slice(0, 16);

      const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
      const defaultEnd = initialDate
        ? `${initialDate}T10:00`
        : oneHourLater.toISOString().slice(0, 16);

      setStartTime(defaultStart);
      setEndTime(defaultEnd);
      setError(null);
    }
  }, [isOpen, initialDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const payload: CalendarEventCreatePayload = {
        title: title.trim(),
        description: description.trim() || null,
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        is_meeting: isMeeting,
      };

      await ScheduleService.createCalendarEvent(payload);
      onEventCreated();
      onClose();
      setTitle("");
      setDescription("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create event");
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
                  <CalendarPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">Schedule Event</h3>
                  <p className="text-[11px] text-p2p-ink-muted">Create agenda block or team meeting</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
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
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Architecture Sprint Planning"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Meeting agenda or details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Start Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">End Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="is_meeting"
                  checked={isMeeting}
                  onChange={(e) => setIsMeeting(e.target.checked)}
                  className="rounded border-slate-300 text-p2p-cobalt focus:ring-p2p-electric cursor-pointer"
                />
                <label htmlFor="is_meeting" className="text-xs text-p2p-navy cursor-pointer">
                  Team Meeting / Synchronous Sync
                </label>
              </div>

              <div className="flex gap-2 pt-3 border-t border-p2p-slate">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-1/2 py-2.5 rounded-xl text-xs font-medium text-p2p-ink-muted hover:bg-p2p-frost border border-p2p-slate cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-1/2 py-2.5 rounded-xl text-xs font-semibold bg-p2p-cobalt text-white hover:bg-p2p-cobalt-hover shadow-cobalt-glow transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Saving..." : "Add to Calendar"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}