"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lock, AlertCircle, Save, ShieldCheck, UserCheck } from "lucide-react";
import { PerformanceReviewResponse } from "@/types/hr";
import { HRService } from "@/lib/hr-service";
import { useAuth } from "@/context/AuthContext";

interface ReviewEvaluationDrawerProps {
  review: PerformanceReviewResponse | null;
  onClose: () => void;
  onUpdated: () => void;
}

export function ReviewEvaluationDrawer({
  review,
  onClose,
  onUpdated,
}: ReviewEvaluationDrawerProps) {
  const { user } = useAuth();

  const [selfScore, setSelfScore] = useState<number>(4.0);
  const [selfNotes, setSelfNotes] = useState<string>("");

  const [managerScore, setManagerScore] = useState<number>(4.0);
  const [feedback, setFeedback] = useState<string>("");

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Sync state whenever review prop changes
  useEffect(() => {
    if (review) {
      setSelfScore(review.self_score ?? 4.0);
      setSelfNotes(review.self_notes ?? "");
      setManagerScore(review.manager_score ?? 4.0);
      setFeedback(review.feedback ?? "");
      setError(null);
    }
  }, [review]);

  if (!review) return null;

  const isReviewee = String(user?.id) === String(review.reviewee_id);
  const isHRorAdmin =
    user?.role && ["SUPERADMIN", "ADMIN", "HR"].includes(user.role);
  const isReviewer = String(user?.id) === String(review.reviewer_id) || isHRorAdmin;

  const handleSelfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await HRService.submitSelfEvaluation(review.id, {
        self_score: parseFloat(String(selfScore)),
        self_notes: selfNotes.trim(),
      });
      onUpdated();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit self-evaluation");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleManagerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await HRService.submitManagerEvaluation(review.id, {
        manager_score: parseFloat(String(managerScore)),
        feedback: feedback.trim(),
      });
      onUpdated();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit manager evaluation");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinalize = async () => {
    if (!confirm("Are you sure? Finalizing will seal this review record permanently.")) return;
    setError(null);
    setIsSubmitting(true);
    try {
      await HRService.finalizeReview(review.id);
      onUpdated();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Finalization failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const employeeName = review.reviewee
    ? `${review.reviewee.first_name} ${review.reviewee.last_name}`
    : "Employee";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-p2p-navy/30 backdrop-blur-xs">
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-p2p-slate flex flex-col p-6 overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between pb-4 border-b border-p2p-slate">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-p2p-cobalt font-bold">
                  {review.cycle} {review.year}
                </span>
                {review.is_finalized && (
                  <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                    <Lock className="w-3 h-3" /> FINALIZED & LOCKED
                  </span>
                )}
              </div>
              <h2 className="text-base font-bold text-p2p-navy font-display">
                {employeeName}&apos;s Appraisal
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Self Appraisal */}
          <div className="py-4 border-b border-p2p-slate">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-p2p-navy uppercase font-mono flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-p2p-cobalt" />
                <span>1. Contributor Self-Appraisal</span>
              </h3>
              <span className="text-xs font-mono font-bold text-p2p-cobalt">
                {review.self_score != null ? `${review.self_score} / 5.0` : "Pending"}
              </span>
            </div>

            {isReviewee && !review.is_finalized ? (
              <form onSubmit={handleSelfSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-mono text-p2p-ink-muted mb-1">
                    Self-Rating (1.0 to 5.0)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1.0"
                    max="5.0"
                    required
                    value={selfScore}
                    onChange={(e) => setSelfScore(parseFloat(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-p2p-ink-muted mb-1">
                    Self-Appraisal & Highlights
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe your major deliverables, outcomes, and accomplishments..."
                    value={selfNotes}
                    onChange={(e) => setSelfNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-3.5 py-1.5 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50 transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Saving..." : "Submit Self-Score"}</span>
                </button>
              </form>
            ) : (
              <div className="p-3 rounded-xl bg-p2p-frost border border-p2p-slate text-xs text-p2p-ink-primary">
                {review.self_notes || "No self-appraisal submitted yet."}
              </div>
            )}
          </div>

          {/* Section 2: Manager Evaluation */}
          <div className="py-4 border-b border-p2p-slate">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-p2p-navy uppercase font-mono flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-p2p-cobalt" />
                <span>2. Supervisor / HR Evaluation</span>
              </h3>
              <span className="text-xs font-mono font-bold text-p2p-cobalt">
                {review.manager_score != null ? `${review.manager_score} / 5.0` : "Pending"}
              </span>
            </div>

            {isReviewer && !review.is_finalized ? (
              <form onSubmit={handleManagerSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-mono text-p2p-ink-muted mb-1">
                    Manager Rating (1.0 to 5.0)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1.0"
                    max="5.0"
                    required
                    value={managerScore}
                    onChange={(e) => setManagerScore(parseFloat(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-p2p-ink-muted mb-1">
                    Manager Feedback & Recommendations
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide constructive feedback, areas of growth, and performance assessment..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-3.5 py-1.5 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50 transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Saving..." : "Submit Manager Rating"}</span>
                </button>
              </form>
            ) : (
              <div className="p-3 rounded-xl bg-p2p-frost border border-p2p-slate text-xs text-p2p-ink-primary">
                {review.feedback || "No supervisor evaluation submitted yet."}
              </div>
            )}
          </div>

          {/* Section 3: Finalization Gate (HR / Admin Only) */}
          {isHRorAdmin && !review.is_finalized && (
            <div className="mt-auto pt-4 space-y-2">
              <span className="text-[10px] font-mono text-p2p-ink-muted block">
                HR Governance: Both self and manager scores must be provided prior to final sealing.
              </span>
              <button
                onClick={handleFinalize}
                disabled={review.self_score == null || review.manager_score == null || isSubmitting}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer shadow-xs transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>{isSubmitting ? "Sealing..." : "Finalize & Seal Review Record"}</span>
              </button>
            </div>
          )}
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}