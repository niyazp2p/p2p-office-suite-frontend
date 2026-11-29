"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calculator, X, AlertCircle, ShieldCheck } from "lucide-react";
import { FinancialService } from "@/lib/financial-service";
import { PayrollBatchResponse } from "@/types/financials";

interface CalculatePayrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBatchCalculated: (batch: PayrollBatchResponse) => void;
  defaultYear?: number;
  defaultMonth?: number;
}

export function CalculatePayrollModal({
  isOpen,
  onClose,
  onBatchCalculated,
  defaultYear = 2026,
  defaultMonth = 10,
}: CalculatePayrollModalProps) {
  const [year, setYear] = useState<number>(defaultYear);
  const [month, setMonth] = useState<number>(defaultMonth);
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIdempotencyKey(crypto.randomUUID());
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const batch = await FinancialService.calculateMonthlyPayroll(
        {
          year: Number(year),
          month: Number(month),
          bonuses: {},
        },
        idempotencyKey
      );
      onBatchCalculated(batch);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payroll batch calculation failed");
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
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">
                    Execute Monthly Payroll Run
                  </h3>
                  <p className="text-[11px] text-p2p-ink-muted">
                    Calculate gross base + timesheet hours minus active loan EMIs
                  </p>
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Year *</label>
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
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Month *</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {new Date(2026, m - 1).toLocaleString("default", { month: "long" })} ({m})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-p2p-frost border border-p2p-slate flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-p2p-cobalt shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="text-[10px] font-mono uppercase text-p2p-ink-muted block">
                    Redis Idempotency Key Lock
                  </span>
                  <span className="text-[10px] font-mono text-p2p-navy break-all font-semibold">
                    {idempotencyKey || "Generating key..."}
                  </span>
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
                  {isSubmitting ? "Calculating..." : "Compute Payroll"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}