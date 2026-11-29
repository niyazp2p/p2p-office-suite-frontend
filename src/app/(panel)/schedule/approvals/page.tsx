"use client";

import React, { useState, useEffect, useCallback } from "react";
import { CheckCheck, RefreshCw, AlertCircle, Lock } from "lucide-react";
import { TimesheetResponse } from "@/types/schedule";
import { ScheduleService } from "@/lib/schedule-service";

export default function ApprovalsPage() {
  const [pendingEntries, setPendingEntries] = useState<TimesheetResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchPending = useCallback(async () => {
    setIsLoading(true);
    setActionError(null);
    try {
      const data = await ScheduleService.listTimesheets({ is_approved: false });
      setPendingEntries(data.entries);
    } catch (err: unknown) {
      console.error("Approvals fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const handleApprove = async (id: string) => {
    setActionError(null);
    try {
      await ScheduleService.approveTimesheet(id);
      fetchPending();
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Access Denied: Supervisory authority required over this employee's reporting path."
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Supervisor Timesheet Approval Loop
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Authorize and lock submitted timesheets for downstream team members in your subtree
          </p>
        </div>

        <button
          onClick={() => fetchPending()}
          className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors self-start sm:self-auto cursor-pointer"
          title="Refresh Queue"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
        </button>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Pending Approval List */}
      {isLoading ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
          Querying pending verification queue...
        </div>
      ) : pendingEntries.length === 0 ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted">
          All submitted timesheets for your subordinates have been approved and locked.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-p2p-slate overflow-hidden shadow-card-modern">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-p2p-frost/90 border-b border-p2p-slate text-p2p-ink-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Allocated Hours</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4 text-right">Approval Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-p2p-slate">
                {pendingEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-p2p-frost/60 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-600">{entry.date}</td>
                    <td className="py-3 px-4 font-semibold text-p2p-navy">
                      {entry.user ? `${entry.user.first_name} ${entry.user.last_name}` : "Member"}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-p2p-navy">
                      {entry.hours_spent} hrs
                    </td>
                    <td className="py-3 px-4 text-p2p-ink-primary max-w-sm truncate">
                      {entry.notes || "—"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleApprove(entry.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Approve & Lock</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}