"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sparkles, RefreshCw, Lock, AlertCircle, UserCheck } from "lucide-react";
import { OKRCycle, PerformanceReviewResponse } from "@/types/hr";
import { UserResponse } from "@/types/user";
import { HRService } from "@/lib/hr-service";
import { UserService } from "@/lib/user-service";
import { useAuth } from "@/context/AuthContext";
import { ReviewEvaluationDrawer } from "../components/ReviewEvaluationDrawer";

export default function PerformanceReviewsPage() {
  const { user } = useAuth();
  const [year, setYear] = useState<number>(2026);
  const [cycle, setCycle] = useState<OKRCycle>("ANNUAL");
  const [reviews, setReviews] = useState<PerformanceReviewResponse[]>([]);
  const [subordinates, setSubordinates] = useState<UserResponse[]>([]);
  const [selectedReview, setSelectedReview] = useState<PerformanceReviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Load subordinates for supervisors and HR to allow initiating reviews
  useEffect(() => {
    if (user?.id) {
      UserService.getSubordinates(user.id, false)
        .then((subs) => setSubordinates(subs || []))
        .catch(() => setSubordinates([]));
    }
  }, [user?.id]);

  const fetchReviews = useCallback(async () => {
    setIsLoading(true);
    setActionError(null);
    try {
      const data = await HRService.listReviews({ year, cycle });
      setReviews(data || []);
    } catch (err: unknown) {
      console.error("Reviews load error:", err);
      setActionError(err instanceof Error ? err.message : "Failed to load performance reviews");
    } finally {
      setIsLoading(false);
    }
  }, [year, cycle]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleInitiateReview = async (revieweeId: string) => {
    setActionError(null);
    try {
      await HRService.initiateReview({
        reviewee_id: revieweeId,
        year: Number(year),
        cycle,
      });
      fetchReviews();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to initiate appraisal cycle");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-p2p-navy font-display">
              Performance & Appraisal Cycles
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-p2p-cobalt border border-p2p-electric/30 font-bold">
              {cycle} {year}
            </span>
          </div>
          <p className="text-xs text-p2p-ink-muted">
            Self-appraisals, supervisory ratings, and permanent HR compliance locks
          </p>
        </div>

        <button
          onClick={() => fetchReviews()}
          disabled={isLoading}
          className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors self-start sm:self-auto cursor-pointer disabled:opacity-50"
          title="Refresh Reviews"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
        </button>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Toolbar Filters & Initiate Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={cycle}
            onChange={(e) => setCycle(e.target.value as OKRCycle)}
            className="px-3 py-1.5 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
          >
            <option value="ANNUAL">ANNUAL</option>
            <option value="QUARTERLY">QUARTERLY</option>
            <option value="Q1">Q1</option>
            <option value="Q2">Q2</option>
            <option value="Q3">Q3</option>
            <option value="Q4">Q4</option>
          </select>

          <input
            type="number"
            min="2020"
            max="2100"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value) || 2026)}
            className="w-24 px-3 py-1.5 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
          />
        </div>

        {/* Initiate Subordinate Review Dropdown */}
        {subordinates.length > 0 && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              id="initiate-sub-picker"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleInitiateReview(e.target.value);
                  e.target.value = "";
                }
              }}
              className="w-full sm:w-auto px-3 py-1.5 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none cursor-pointer"
            >
              <option value="" disabled>
                + Initiate Subordinate Review...
              </option>
              {subordinates.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.first_name} {s.last_name} ({s.role})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-2xl border border-p2p-slate overflow-hidden shadow-card-modern">
        {isLoading ? (
          <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
            Loading performance review records...
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-16 text-xs text-p2p-ink-muted">
            No active appraisal records found for {cycle} {year}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-p2p-frost/90 border-b border-p2p-slate text-p2p-ink-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Reviewer</th>
                  <th className="py-3 px-4">Self-Score</th>
                  <th className="py-3 px-4">Manager-Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-p2p-slate">
                {reviews.map((r) => {
                  const employeeName = r.reviewee
                    ? `${r.reviewee.first_name} ${r.reviewee.last_name}`
                    : "Employee";
                  const reviewerName = r.reviewer
                    ? `${r.reviewer.first_name} ${r.reviewer.last_name}`
                    : "Designated Lead";

                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedReview(r)}
                      className="hover:bg-p2p-frost/60 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-p2p-navy">
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-p2p-cobalt shrink-0" />
                          <span>{employeeName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-p2p-ink-primary">{reviewerName}</td>
                      <td className="py-3 px-4 font-mono font-semibold">
                        {r.self_score != null ? `${r.self_score} / 5.0` : "—"}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold">
                        {r.manager_score != null ? `${r.manager_score} / 5.0` : "—"}
                      </td>
                      <td className="py-3 px-4">
                        {r.is_finalized ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <Lock className="w-3 h-3" /> FINALIZED
                          </span>
                        ) : r.self_score != null && r.manager_score != null ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-50 text-p2p-cobalt border border-blue-200">
                            READY TO SEAL
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            IN PROGRESS
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button className="px-2.5 py-1 rounded-lg bg-p2p-frost hover:bg-p2p-electric/20 text-p2p-cobalt border border-p2p-slate font-mono text-[11px] font-semibold transition-colors">
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Evaluation & Finalization Drawer */}
      <ReviewEvaluationDrawer
        review={selectedReview}
        onClose={() => setSelectedReview(null)}
        onUpdated={() => fetchReviews()}
      />
    </div>
  );
}