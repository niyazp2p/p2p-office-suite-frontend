"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { ShieldCheck, UserCheck, Briefcase, ChevronRight } from "lucide-react";
import { Role } from "@/types/auth";

export interface OrgNodeData {
  id: string;
  employee_code: string;
  name: string;
  role: Role;
  department: string | null;
  designation: string | null;
  childCount: number;
  onInspect: (id: string) => void;
  onAddReport: (id: string) => void;
}

const roleBadgeColor: Record<Role, { bg: string; text: string; border: string }> = {
  SUPERADMIN: { bg: "bg-[#0B192C]", text: "text-[#00D2FF]", border: "border-[#00D2FF]/40" },
  ADMIN: { bg: "bg-[#0F2444]", text: "text-white", border: "border-[#0066FF]/50" },
  OPERATOR: { bg: "bg-slate-800", text: "text-slate-200", border: "border-slate-600" },
  HR: { bg: "bg-purple-900/90", text: "text-purple-200", border: "border-purple-400/40" },
  TEAM_LEAD: { bg: "bg-blue-900/90", text: "text-blue-100", border: "border-blue-400/40" },
  ASSOCIATE: { bg: "bg-slate-100", text: "text-slate-800", border: "border-slate-300" },
  INTERN: { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-300" },
};

function OrgTreeNode({ data }: NodeProps) {
  const nodeData = data as unknown as OrgNodeData;
  const badge = roleBadgeColor[nodeData.role] || roleBadgeColor.ASSOCIATE;

  return (
    <div className="relative group min-w-[260px] bg-white rounded-2xl border border-p2p-slate hover:border-p2p-electric shadow-card-modern p-4 transition-all duration-200 hover:shadow-electric-glow">
      {/* Target input handle (top) */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2.5 !h-2.5 !bg-p2p-electric !border-2 !border-white"
      />

      {/* Header: Role Badge + Subordinates Counter */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span
          className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-md border ${badge.bg} ${badge.text} ${badge.border}`}
        >
          {nodeData.role}
        </span>
        <span className="text-[10px] font-mono text-p2p-ink-muted bg-p2p-frost px-2 py-0.5 rounded-full border border-p2p-slate">
          {nodeData.employee_code}
        </span>
      </div>

      {/* Body: Full Name and Designation */}
      <div className="mb-3">
        <h4 className="text-sm font-bold text-p2p-navy tracking-tight line-clamp-1 font-display">
          {nodeData.name}
        </h4>
        <p className="text-xs text-p2p-ink-muted line-clamp-1 flex items-center gap-1.5 mt-0.5">
          <Briefcase className="w-3 h-3 text-p2p-cobalt shrink-0" />
          <span>{nodeData.designation || nodeData.department || "Core Team"}</span>
        </p>
      </div>

      {/* Footer: Downstream Counter & Quick Actions */}
      <div className="pt-2.5 border-t border-p2p-slate/70 flex items-center justify-between text-xs">
        <span className="text-[11px] font-mono text-slate-500">
          Reports: <strong className="text-p2p-navy">{nodeData.childCount}</strong>
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              nodeData.onInspect(nodeData.id);
            }}
            className="p-1 rounded-md text-p2p-ink-muted hover:text-p2p-cobalt hover:bg-p2p-frost transition-colors"
            title="Inspect Profile"
          >
            <UserCheck className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              nodeData.onAddReport(nodeData.id);
            }}
            className="px-2 py-0.5 rounded-md bg-p2p-frost hover:bg-p2p-cobalt hover:text-white text-[10px] font-semibold text-p2p-navy border border-p2p-slate transition-colors"
            title="Provision subordinate under this node"
          >
            + Report
          </button>
        </div>
      </div>

      {/* Source output handle (bottom) */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5 !bg-p2p-cobalt !border-2 !border-white"
      />
    </div>
  );
}

export default memo(OrgTreeNode);