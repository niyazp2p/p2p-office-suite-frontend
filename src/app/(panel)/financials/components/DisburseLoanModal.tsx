"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Landmark, X, AlertCircle } from "lucide-react";
import { FinancialService } from "@/lib/financial-service";
import { UserResponse } from "@/types/user";

interface DisburseLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  users: UserResponse[];
}

export function DisburseLoanModal({
  isOpen,
  onClose,
  onSuccess,
  users,
}: DisburseLoanModalProps) {
  const [targetUserId, setTargetUserId] = useState(users[0]?.id || "");
  const [totalAmount, setTotalAmount] = useState<number>(1200);
  const [totalInstallments, setTotalInstallments] = useState<number>(3);
  const [reason, setReason] = useState("");
  const [startYear, setStartYear] = useState<number>(2026);
  const [startMonth, setStartMonth] = useState<number>(11);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId) {
      setError("Please select an employee recipient.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await FinancialService.createLoanOrAdvance({
        user_id: targetUserId,
        total_amount: Number(totalAmount),
        total_installments: Number(totalInstallments),
        reason: reason.trim() || null,
        start_year: Number(startYear),
        start_month: Number(startMonth),
      });
      onSuccess();
      onClose();
      setReason("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to disburse advance loan");
    } finally {
      setIsSubmitting(false);
    }
  };

  const monthlyEMI =
    totalInstallments > 0 ? (totalAmount / totalInstallments).toFixed(2) : "0.00";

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
                  <Landmark className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">
                    Disburse Salary Advance / Loan
                  </h3>
                  <p className="text-[11px] text-p2p-ink-muted">
                    Authorize principal amount and generate monthly EMI deductions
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
              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                  Employee Recipient *
                </label>
                <select
                  required
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.first_name} {u.last_name} ({u.employee_code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                    Total Amount (Rs.) *
                  </label>
                  <input
                    type="number"
                    step="50"
                    min="50"
                    required
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                    Installments (Months) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={totalInstallments}
                    onChange={(e) => setTotalInstallments(parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                    Start Year *
                  </label>
                  <input
                    type="number"
                    min="2020"
                    max="2100"
                    required
                    value={startYear}
                    onChange={(e) => setStartYear(parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                    Start Month *
                  </label>
                  <select
                    value={startMonth}
                    onChange={(e) => setStartMonth(parseInt(e.target.value))}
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

              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">Reason / Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Relocation advance or medical emergency..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between text-xs">
                <span className="text-p2p-ink-muted font-mono">Calculated Monthly EMI:</span>
                <strong className="text-p2p-cobalt font-mono text-sm">Rs.{monthlyEMI}/mo</strong>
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
                  {isSubmitting ? "Disbursing..." : "Disburse Loan"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}