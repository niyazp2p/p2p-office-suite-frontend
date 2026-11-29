"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Target, Plus, RefreshCw, Trash2 } from "lucide-react";
import { OKRCycle, OKRResponse } from "@/types/hr";
import { UserResponse } from "@/types/user";
import { HRService } from "@/lib/hr-service";
import { UserService } from "@/lib/user-service";
import { useAuth } from "@/context/AuthContext";
import { CreateOKRModal } from "../components/CreateOKRModal";

export default function OKRsPage() {
  const { user } = useAuth();
  const [cycleFilter, setCycleFilter] = useState<string>("");
  const [yearFilter, setYearFilter] = useState<number>(2026);
  const [okrs, setOkrs] = useState<OKRResponse[]>([]);
  const [subordinates, setSubordinates] = useState<UserResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Populate subordinates for downward delegation
  useEffect(() => {
    if (user?.id) {
      UserService.getSubordinates(user.id, false)
        .then(setSubordinates)
        .catch(() => {});
    }
  }, [user?.id]);

  const fetchOKRs = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await HRService.listOKRs({
        cycle: cycleFilter ? (cycleFilter as OKRCycle) : undefined,
        year: yearFilter,
      });
      setOkrs(data);
    } catch (err: unknown) {
      console.error("OKR load error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [cycleFilter, yearFilter]);

  useEffect(() => {
    fetchOKRs();
  }, [fetchOKRs]);

  const handleUpdateCurrentValue = async (okrId: string, val: number) => {
    try {
      await HRService.updateOKR(okrId, { current_value: val });
      fetchOKRs();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to update OKR metric");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this OKR?")) return;
    try {
      await HRService.deleteOKR(id);
      fetchOKRs();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Objectives & Key Results (OKRs)
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Track measurable quarterly goals and align performance with organizational objectives
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchOKRs()}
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
            <span>Declare OKR</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex items-center gap-3">
        <select
          value={cycleFilter}
          onChange={(e) => setCycleFilter(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
        >
          <option value="">All Cycles</option>
          <option value="Q1">Q1</option>
          <option value="Q2">Q2</option>
          <option value="Q3">Q3</option>
          <option value="Q4">Q4</option>
          <option value="ANNUAL">ANNUAL</option>
        </select>

        <input
          type="number"
          min="2020"
          max="2100"
          value={yearFilter}
          onChange={(e) => setYearFilter(parseInt(e.target.value))}
          className="w-24 px-3 py-1.5 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
        />
      </div>

      {/* Bento OKR Grid */}
      {isLoading ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
          Loading OKR cards from Render...
        </div>
      ) : okrs.length === 0 ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted">
          No OKRs match the active filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {okrs.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-white border border-p2p-slate shadow-card-modern flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-p2p-cobalt border border-blue-200 font-bold">
                    {item.cycle} {item.year}
                  </span>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-slate-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="text-xs font-bold text-p2p-navy line-clamp-2">{item.title}</h3>
                {item.description && (
                  <p className="text-[11px] text-p2p-ink-muted mt-1 line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>

              {/* Progress Bar & Slider */}
              <div className="mt-4 pt-3 border-t border-p2p-slate/70">
                <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                  <span className="text-p2p-ink-muted">
                    {item.current_value} / {item.target_value} {item.unit}
                  </span>
                  <strong className="text-p2p-navy">{item.progress_percentage}%</strong>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200 mb-2">
                  <div
                    className="h-full bg-gradient-to-r from-p2p-cobalt to-p2p-electric transition-all"
                    style={{ width: `${item.progress_percentage}%` }}
                  />
                </div>

                {/* Quick Slider Adjustment */}
                <input
                  type="range"
                  min="0"
                  max={item.target_value}
                  step="1"
                  value={item.current_value}
                  onChange={(e) => handleUpdateCurrentValue(item.id, parseFloat(e.target.value))}
                  className="w-full accent-p2p-cobalt cursor-pointer"
                />

                <div className="mt-2 text-[10px] font-mono text-p2p-ink-muted flex items-center justify-between">
                  <span>Owner: {item.user ? item.user.first_name : "Me"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateOKRModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchOKRs()}
        subordinates={subordinates}
        currentUserId={user?.id}
      />
    </div>
  );
}