import React from "react";
import Link from "next/link";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { OverallocatedMemberMini } from "@/types/dashboard";

export function OverallocatedAlertWidget({
  members,
}: {
  members: OverallocatedMemberMini[];
}) {
  if (!members || members.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 transition-all">
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-rose-200/60">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600" />
          <h4 className="text-xs font-bold text-rose-950 uppercase font-mono tracking-wider">
            Workload Capacity Warning: {members.length} Member{members.length > 1 ? "s" : ""} Overallocated (&gt;8h/day)
          </h4>
        </div>
        <Link
          href="/tasks/workload"
          className="text-[11px] font-semibold text-rose-700 hover:text-rose-900 flex items-center gap-1 font-mono"
        >
          <span>Open Heatmap</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
        {members.map((m) => (
          <div
            key={m.user_id}
            className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-rose-200 shadow-xs text-xs"
          >
            <span className="font-semibold text-p2p-navy truncate pr-2">{m.name}</span>
            <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 font-mono font-bold text-[10px]">
              {m.peak_hours_day}h peak
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}