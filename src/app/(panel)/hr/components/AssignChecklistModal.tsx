"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ListChecks, X, AlertCircle } from "lucide-react";
import { ChecklistType } from "@/types/hr";
import { HRService } from "@/lib/hr-service";
import { UserResponse } from "@/types/user";

interface AssignChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  users: UserResponse[];
  selectedUserId?: string;
}

const PRESET_TEMPLATES: Record<ChecklistType, string[]> = {
  ONBOARDING: [
    "Digital Employment Agreement Signing",
    "IT Hardware Allocation (Laptop, Charger & Security Token)",
    "Corporate Email & Slack Account Provisioning",
    "Company Culture, Policies & Security Briefing",
    "Reporting Manager & Team Introduction Session",
  ],
  OFFBOARDING: [
    "Corporate Hardware & IT Asset Recovery",
    "Google Workspace & Cloud Permissions Revocation",
    "Documentation, Project Code & Credentials Handover",
    "Confidentiality & NDA Re-affirmation",
    "Exit Interview & Final Clearance Sign-Off",
  ],
};

export function AssignChecklistModal({
  isOpen,
  onClose,
  onSuccess,
  users,
  selectedUserId,
}: AssignChecklistModalProps) {
  const [targetUserId, setTargetUserId] = useState(selectedUserId || (users[0]?.id ?? ""));
  const [type, setType] = useState<ChecklistType>("ONBOARDING");
  const [stepsText, setStepsText] = useState(PRESET_TEMPLATES.ONBOARDING.join("\n"));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTypeChange = (newType: ChecklistType) => {
    setType(newType);
    setStepsText(PRESET_TEMPLATES[newType].join("\n"));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId) {
      setError("Please designate an employee to assign this checklist to.");
      return;
    }

    const steps = stepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    if (steps.length === 0) {
      setError("Please provide at least one milestone step title.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await HRService.assignChecklistTemplate(targetUserId, {
        type,
        steps,
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to assign checklist template");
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
            className="w-full max-w-lg bg-white rounded-3xl border border-p2p-slate p-6 shadow-dock-elevated"
          >
            <div className="flex items-center justify-between pb-3 border-b border-p2p-slate">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-p2p-frost text-p2p-cobalt border border-p2p-slate">
                  <ListChecks className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">
                    Assign Checklist Template
                  </h3>
                  <p className="text-[11px] text-p2p-ink-muted">
                    Bulk-attach onboarding or offboarding steps to an employee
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
                  Target Employee *
                </label>
                <select
                  required
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.first_name} {u.last_name} ({u.employee_code}) — {u.role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                  Lifecycle Phase *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["ONBOARDING", "OFFBOARDING"] as ChecklistType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTypeChange(t)}
                      className={`py-2 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                        type === t
                          ? "bg-p2p-cobalt text-white border-p2p-cobalt shadow-xs"
                          : "bg-p2p-frost text-p2p-ink-muted border-p2p-slate hover:bg-slate-100"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                  Milestone Steps (One per line) *
                </label>
                <textarea
                  rows={5}
                  required
                  value={stepsText}
                  onChange={(e) => setStepsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono text-[11px]"
                />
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
                  {isSubmitting ? "Assigning..." : "Attach Checklist"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}