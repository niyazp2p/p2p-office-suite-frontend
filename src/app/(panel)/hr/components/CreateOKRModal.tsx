"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, X, AlertCircle } from "lucide-react";
import { OKRCreatePayload, OKRCycle } from "@/types/hr";
import { HRService } from "@/lib/hr-service";
import { UserResponse } from "@/types/user";

interface CreateOKRModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  subordinates: UserResponse[];
  currentUserId?: string;
}

export function CreateOKRModal({
  isOpen,
  onClose,
  onSuccess,
  subordinates,
  currentUserId,
}: CreateOKRModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetValue, setTargetValue] = useState<number>(100.0);
  const [currentValue, setCurrentValue] = useState<number>(0.0);
  const [unit, setUnit] = useState("%");
  const [cycle, setCycle] = useState<OKRCycle>("Q1");
  const [year, setYear] = useState<number>(2026);
  const [targetUserId, setTargetUserId] = useState<string>(currentUserId || "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const payload: OKRCreatePayload = {
        title: title.trim(),
        description: description.trim() || null,
        target_value: Number(targetValue),
        current_value: Number(currentValue),
        unit: unit.trim() || "%",
        cycle,
        year: Number(year),
        user_id: targetUserId || undefined,
      };

      await HRService.createOKR(payload);
      onSuccess();
      onClose();
      setTitle("");
      setDescription("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to declare OKR");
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
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">Declare OKR Objective</h3>
                  <p className="text-[11px] text-p2p-ink-muted">Set quarterly or annual performance target</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer">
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
                  Assignee Scope *
                </label>
                <select
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                >
                  {currentUserId && <option value={currentUserId}>Assign to Myself</option>}
                  {subordinates.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.first_name} {s.last_name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Optimize API Response Latency below 100ms"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Key result details and measurement strategy..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Target *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={targetValue}
                    onChange={(e) => setTargetValue(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Current</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.0"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Unit</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Cycle</label>
                  <select
                    value={cycle}
                    onChange={(e) => setCycle(e.target.value as OKRCycle)}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  >
                    <option value="Q1">Q1</option>
                    <option value="Q2">Q2</option>
                    <option value="Q3">Q3</option>
                    <option value="Q4">Q4</option>
                    <option value="QUARTERLY">QUARTERLY</option>
                    <option value="ANNUAL">ANNUAL</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Year</label>
                  <input
                    type="number"
                    min="2020"
                    max="2100"
                    required
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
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
                  {isSubmitting ? "Creating..." : "Set OKR"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}