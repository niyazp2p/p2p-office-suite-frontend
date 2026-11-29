import React from "react";
import Link from "next/link";
import { Clock, User } from "lucide-react";
import { TaskMiniCard } from "@/types/dashboard";
import { PriorityBadge } from "../../tasks/components/PriorityBadge";
import { StatusBadge } from "../../tasks/components/StatusBadge";

export function TaskMiniCardWidget({ task }: { task: TaskMiniCard }) {
  const formattedDate = task.due_date
    ? new Date(task.due_date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : "No deadline";

  return (
    <Link
      href="/tasks/list"
      className="group flex flex-col p-3.5 rounded-xl bg-white border border-p2p-slate hover:border-p2p-electric hover:shadow-card-modern transition-all"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>
        <span className="text-[10px] font-mono font-medium text-p2p-ink-muted flex items-center gap-1">
          <Clock className="w-3 h-3 text-p2p-cobalt" />
          {task.estimated_hours}h
        </span>
      </div>

      <h4 className="text-xs font-semibold text-p2p-navy font-display line-clamp-1 group-hover:text-p2p-cobalt transition-colors">
        {task.title}
      </h4>

      <div className="mt-2.5 pt-2 border-t border-p2p-slate/60 flex items-center justify-between text-[11px] text-p2p-ink-muted font-mono">
        <span className="flex items-center gap-1 truncate max-w-[150px]">
          <User className="w-3 h-3 text-p2p-ink-muted shrink-0" />
          {task.assignee_name || "Unassigned"}
        </span>
        <span className="text-[10px]">{formattedDate}</span>
      </div>
    </Link>
  );
}