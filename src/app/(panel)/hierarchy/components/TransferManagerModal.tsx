"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitFork, X, AlertTriangle, AlertCircle } from "lucide-react";
import { UserResponse } from "@/types/user";
import { UserService } from "@/lib/user-service";

interface TransferManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: UserResponse | null;
  candidateManagers: UserResponse[];
  onTransferSuccess: () => void;
}

export function TransferManagerModal({
  isOpen,
  onClose,
  targetUser,
  candidateManagers,
  onTransferSuccess,
}: TransferManagerModalProps) {
  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!targetUser) return null;

  // Filter out candidates that would create cycles: cannot be oneself or a downstream report
  const validCandidates = candidateManagers.filter((m) => {
    if (m.id === targetUser.id) return false;
    // Downstream check: manager's path starts with target's path + target.id + "/"
    const targetSubtreePrefix = `${targetUser.path}${targetUser.id}/`;
    return !m.path.startsWith(targetSubtreePrefix);
  });

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedManagerId) {
      setError("Please select a new manager.");
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      await UserService.transferManager(targetUser.id, {
        new_manager_id: selectedManagerId,
      });
      onTransferSuccess();
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Hierarchy transfer failed.");
      }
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
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-p2p-frost border border-p2p-slate text-p2p-cobalt">
                  <GitFork className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">
                    Transfer Manager (Subtree Re-parenting)
                  </h3>
                  <p className="text-[11px] text-p2p-ink-muted">
                    Re-parent {targetUser.first_name} {targetUser.last_name} and update descendants
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-p2p-cobalt mt-0.5 shrink-0" />
              <span>
                All direct and indirect reports in this employee&apos;s subtree will automatically have
                their materialized paths recalculated.
              </span>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-600">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleTransfer} className="space-y-4 text-xs">
              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                  Designate New Reporting Manager
                </label>
                <select
                  required
                  value={selectedManagerId}
                  onChange={(e) => setSelectedManagerId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                >
                  <option value="">-- Select Candidate Manager --</option>
                  {validCandidates.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.first_name} {m.last_name} ({m.role}) — {m.department || "No Dept"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2 border-t border-p2p-slate">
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
                  {isSubmitting ? "Re-parenting..." : "Execute Re-parent"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}