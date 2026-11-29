"use client";

import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw, ShieldCheck, UserCheck, LayoutDashboard } from "lucide-react";
import { MasterDashboardResponse } from "@/types/dashboard";
import { DashboardService } from "@/lib/dashboard-service";
import { ContributorCockpit } from "./components/ContributorCockpit";
import { SupervisorCockpit } from "./components/SupervisorCockpit";
import { ExecutiveCockpit } from "./components/ExecutiveCockpit";

export default function MasterDashboardPage() {
  const [data, setData] = useState<MasterDashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await DashboardService.getMasterDashboard();
      setData(res);
    } catch (err: unknown) {
      console.error("Dashboard master fetch failure:", err);
      setError("Unable to retrieve cockpit data. Please check connection credentials.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="space-y-6">
      {/* Flight Deck Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div className="flex items-center gap-3.5">
          <div className="p-2 rounded-xl bg-p2p-frost text-p2p-cobalt border border-p2p-slate">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-p2p-navy font-display">
                {data ? `${data.user_name}'s Flight Deck` : "Enterprise Cockpit"}
              </h2>
              {data && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md font-bold uppercase bg-p2p-frost text-p2p-cobalt border border-p2p-slate">
                  {data.view_type} VIEW
                </span>
              )}
            </div>
            <p className="text-xs text-p2p-ink-muted">
              Live operational metrics and workflows tailored to your organizational clearance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {data && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-p2p-frost border border-p2p-slate text-xs font-mono text-p2p-navy">
              <UserCheck className="w-3.5 h-3.5 text-p2p-cobalt" />
              <span>{data.employee_code}</span>
            </div>
          )}

          <button
            onClick={fetchDashboard}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-white hover:bg-p2p-frost transition-all text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-p2p-cobalt" : ""}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* State Transitions */}
      {isLoading && !data ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <RefreshCw className="w-8 h-8 text-p2p-cobalt animate-spin mb-3" />
          <p className="text-xs font-mono text-p2p-ink-muted">
            Resolving role clearance and assembling dynamic cockpit...
          </p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-3">
          <p className="text-xs font-semibold text-rose-700">{error}</p>
          <button
            onClick={fetchDashboard}
            className="px-4 py-1.5 bg-p2p-cobalt text-white rounded-xl text-xs font-semibold hover:bg-p2p-navy transition-all shadow-sm"
          >
            Retry Sync
          </button>
        </div>
      ) : !data ? null : (
        <>
          {data.view_type === "CONTRIBUTOR" && data.contributor_view && (
            <ContributorCockpit data={data.contributor_view} />
          )}

          {data.view_type === "SUPERVISOR" && data.supervisor_view && (
            <SupervisorCockpit data={data.supervisor_view} />
          )}

          {data.view_type === "EXECUTIVE" && data.executive_view && (
            <ExecutiveCockpit data={data.executive_view} />
          )}
        </>
      )}
    </div>
  );
}