"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Clock, Plus, RefreshCw, Lock, Trash2, CheckCircle2 } from "lucide-react";
import { TimesheetSummaryResponse } from "@/types/schedule";
import { ScheduleService } from "@/lib/schedule-service";
import { LogTimeModal } from "../components/LogTimeModal";

export default function TimesheetsPage() {
  const [summary, setSummary] = useState<TimesheetSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchTimesheets = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await ScheduleService.listTimesheets({ limit: 100 });
      setSummary(data);
    } catch (err: unknown) {
      console.error("Timesheets fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimesheets();
  }, [fetchTimesheets]);

  const handleDeleteEntry = async (id: string) => {
    if (!confirm("Are you sure you want to delete this pending timesheet log?")) return;
    try {
      await ScheduleService.deleteTimesheet(id);
      fetchTimesheets();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete timesheet");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Daily Working Hours & Timesheets
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Log time allocated to tasks; approved entries are immutable and locked against tampering
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchTimesheets()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Working Hours</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-p2p-slate p-4 shadow-card-modern">
          <span className="text-[11px] font-mono text-p2p-ink-muted uppercase">Total Hours Logged</span>
          <h3 className="text-xl font-bold text-p2p-navy font-display mt-1">
            {summary ? summary.total_hours : 0}h
          </h3>
        </div>

        <div className="bg-white rounded-2xl border border-p2p-slate p-4 shadow-card-modern">
          <span className="text-[11px] font-mono text-emerald-600 uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approved & Locked
          </span>
          <h3 className="text-xl font-bold text-emerald-600 font-display mt-1">
            {summary ? summary.approved_hours : 0}h
          </h3>
        </div>

        <div className="bg-white rounded-2xl border border-p2p-slate p-4 shadow-card-modern">
          <span className="text-[11px] font-mono text-amber-600 uppercase flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Pending Verification
          </span>
          <h3 className="text-xl font-bold text-amber-600 font-display mt-1">
            {summary ? summary.pending_hours : 0}h
          </h3>
        </div>
      </div>

      {/* Timesheets Ledger Table */}
      <div className="bg-white rounded-2xl border border-p2p-slate overflow-hidden shadow-card-modern">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-p2p-frost/90 border-b border-p2p-slate text-p2p-ink-muted font-mono uppercase text-[11px]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Hours</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-p2p-slate">
              {isLoading || !summary ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-p2p-ink-muted font-mono">
                    Querying timesheet records...
                  </td>
                </tr>
              ) : summary.entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-p2p-ink-muted">
                    No timesheet logs found for your operational branch.
                  </td>
                </tr>
              ) : (
                summary.entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-p2p-frost/60 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-600">{entry.date}</td>
                    <td className="py-3 px-4 font-semibold text-p2p-navy">
                      {entry.user ? `${entry.user.first_name} ${entry.user.last_name}` : "Member"}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-p2p-navy">
                      {entry.hours_spent}h
                    </td>
                    <td className="py-3 px-4">
                      {entry.is_approved ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Lock className="w-3 h-3" /> LOCKED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          PENDING
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-p2p-ink-primary max-w-xs truncate">
                      {entry.notes || "—"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!entry.is_approved ? (
                        <button
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete Pending Log"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400">Immutable</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <LogTimeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onTimeLogged={() => fetchTimesheets()}
      />
    </div>
  );
}