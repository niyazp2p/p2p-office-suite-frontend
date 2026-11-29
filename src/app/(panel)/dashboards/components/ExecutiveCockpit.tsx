import React from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  Award,
  AlertTriangle,
  CreditCard,
  Network,
  History,
  Activity,
  ArrowUpRight,
} from "lucide-react";
import { ExecutiveHRDashboard } from "@/types/dashboard";
import { MetricPill } from "./MetricPill";

export function ExecutiveCockpit({ data }: { data: ExecutiveHRDashboard }) {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

  return (
    <div className="space-y-6">
      {/* 4-Pill Bento Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricPill
          label="Total Headcount"
          value={data.total_company_headcount}
          subtitle={`${data.active_employees} active · ${data.deactivated_employees} inactive`}
          icon={Users}
          href="/hierarchy/directory"
        />
        <MetricPill
          label="Talent Lifecycle"
          value={data.open_onboardings_count + data.open_offboardings_count}
          subtitle={`${data.open_onboardings_count} onboarding · ${data.open_offboardings_count} offboarding`}
          icon={UserCheck}
          href="/hr/checklists"
        />
        <MetricPill
          label="Performance Cycles"
          value={data.finalized_performance_reviews_count}
          subtitle={`${data.pending_performance_reviews_count} reviews in draft/eval`}
          icon={Award}
          href="/hr/reviews"
        />
        <MetricPill
          label="Company Task Health"
          value={data.total_company_tasks}
          subtitle={`${data.company_blocked_tasks} tasks currently blocked`}
          variant={data.company_blocked_tasks > 0 ? "warning" : "default"}
          icon={AlertTriangle}
          href="/tasks/list"
        />
      </div>

      {/* Financial Burn Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-p2p-navy to-[#0F2444] text-white shadow-dock-elevated border border-p2p-electric/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 text-p2p-electric border border-white/10">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-p2p-electric">
                Enterprise Payroll Overview
              </span>
              <h3 className="text-base font-bold font-display">
                Current Month Compensation Disbursement
              </h3>
            </div>
          </div>
          <Link
            href="/financials/payroll"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-all self-start sm:self-auto border border-white/10"
          >
            <span>Payroll Engine</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
            <span className="text-[10px] font-mono uppercase text-slate-300">Gross Payroll</span>
            <div className="text-xl font-bold font-mono text-white mt-1">
              {formatCurrency(data.current_month_gross_payroll)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
            <span className="text-[10px] font-mono uppercase text-slate-300">Net Disbursement</span>
            <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
              {formatCurrency(data.current_month_net_payroll)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
            <span className="text-[10px] font-mono uppercase text-slate-300">Tax Withholding</span>
            <div className="text-xl font-bold font-mono text-cyan-300 mt-1">
              {formatCurrency(data.total_tax_withheld)}
            </div>
          </div>
        </div>
      </div>

      {/* Governance & Infrastructure Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/hierarchy/tree"
          className="p-4 rounded-2xl bg-white border border-p2p-slate hover:border-p2p-electric p2p-card-hover shadow-card-modern flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-p2p-frost text-p2p-cobalt border border-p2p-slate">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-p2p-navy font-display">Org Hierarchy DAG</h4>
              <p className="text-[11px] text-p2p-ink-muted">Inspect tree structure & reporting</p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-p2p-ink-muted group-hover:text-p2p-cobalt transition-colors" />
        </Link>

        <Link
          href="/financials/audit"
          className="p-4 rounded-2xl bg-white border border-p2p-slate hover:border-p2p-electric p2p-card-hover shadow-card-modern flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-p2p-frost text-p2p-cobalt border border-p2p-slate">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-p2p-navy font-display">Immutable Audit Trail</h4>
              <p className="text-[11px] text-p2p-ink-muted">Inspect write activity & mutations</p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-p2p-ink-muted group-hover:text-p2p-cobalt transition-colors" />
        </Link>

        <Link
          href="/dashboards/health"
          className="p-4 rounded-2xl bg-white border border-p2p-slate hover:border-p2p-electric p2p-card-hover shadow-card-modern flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-p2p-navy font-display">System Health Probes</h4>
              <p className="text-[11px] text-p2p-ink-muted">DB & Redis cluster readiness</p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-p2p-ink-muted group-hover:text-p2p-cobalt transition-colors" />
        </Link>
      </div>
    </div>
  );
}