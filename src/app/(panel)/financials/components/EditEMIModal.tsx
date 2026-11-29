"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, X, AlertCircle } from "lucide-react";
import { FinancialService } from "@/lib/financial-service";
import { LoanEMIResponse } from "@/types/financials";

interface EditEMIModalProps {
  emi: LoanEMIResponse | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditEMIModal({ emi, onClose, onSuccess }: EditEMIModalProps) {
  const [newAmount, setNewAmount] = useState<number>(emi?.amount || 0);
  const [newDate, setNewDate] = useState<string>(emi?.custom_deduction_date || "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!emi) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await FinancialService.updateCustomEMIDate(emi.id, {
        new_amount: Number(newAmount),
        new_date: newDate || undefined,
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update EMI schedule");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-p2p-navy/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-sm bg-white rounded-3xl border border-p2p-slate p-6 shadow-dock-elevated"
        >
          <div className="flex items-center justify-between pb-3 border-b border-p2p-slate">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-p2p-frost text-p2p-cobalt border border-p2p-slate">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-p2p-navy font-display">
                  Reschedule Installment #{emi.installment_number}
                </h3>
                <p className="text-[11px] text-p2p-ink-muted">Adjust deduction date or amount</p>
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
              <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                Installment Amount ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={newAmount}
                onChange={(e) => setNewAmount(parseFloat(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                Custom Deduction Date (Optional)
              </label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
              />
            </div>

            <div className="flex gap-2 pt-3 border-t border-p2p-slate">
              <button
                type="button"
                onClick={onClose}
                className="w-1/2 py-2 rounded-xl text-xs font-medium text-p2p-ink-muted hover:bg-p2p-frost border border-p2p-slate cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-1/2 py-2 rounded-xl text-xs font-semibold bg-p2p-cobalt text-white hover:bg-p2p-cobalt-hover shadow-cobalt-glow transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}