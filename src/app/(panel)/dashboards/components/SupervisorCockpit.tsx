import React from "react";
import Link from "next/link";
import {
  Users,
  GitPullRequest,
  AlertOctagon,
  FileCheck2,
  ListOrdered,
  Flame,
} from "lucide-react";
import { TeamLeadDashboard } from "@/types/dashboard";
import { MetricPill } from "./MetricPill";
import { TaskMiniCardWidget } from "./TaskMiniCardWidget";
import { OverallocatedAlertWidget } from "./OverallocatedAlertWidget";

export function SupervisorCockpit({ data }: { data: TeamLeadDashboard }) {
  return (
    <div className="space-y-6">
      {/* 4-Pill Bento Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricPill
          label="Downstream Team"
          value={data.team_members_count}
          subtitle={`${data.direct_reports_count} direct reports`}
          icon={Users}
          href="/hierarchy/subordinates"
        />
        <MetricPill
          label="Awaiting Lead Review"
          value={data.team_in_review_tasks_count}
          subtitle="Tasks awaiting sign-off into DONE"
          variant={data.team_in_review_tasks_count > 0 ? "accent" : "default"}
          icon={GitPullRequest}
          href="/tasks/kanban"
        />
        <MetricPill
          label="Blocked Downstream"
          value={data.team_blocked_tasks_count}
          subtitle={data.team_blocked_tasks_count > 0 ? "Requires blocker resolution" : "Zero active blockers"}
          variant={data.team_blocked_tasks_count > 0 ? "danger" : "default"}
          icon={AlertOctagon}
          href="/tasks/list"
        />
        <MetricPill
          label="Pending Timesheets"
          value={data.pending_timesheets_to_approve_count}
          subtitle="Awaiting supervisor approval"
          variant={data.pending_timesheets_to_approve_count > 0 ? "warning" : "default"}
          icon={FileCheck2}
          href="/schedule/approvals"
        />
      </div>

      {/* Overallocated Members Alert Widget */}
      <OverallocatedAlertWidget members={data.overallocated_members} />

      {/* Split Queues: Review Queue vs Urgent Team Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Lead Review Queue */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-bold text-p2p-navy font-display uppercase tracking-wide flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-p2p-cobalt" />
              <span>Inspection & Sign-Off Queue</span>
            </h3>
            <span className="text-xs font-mono text-p2p-ink-muted">
              {data.review_queue.length} items
            </span>
          </div>

          {data.review_queue.length === 0 ? (
            <div className="p-8 text-center text-xs text-p2p-ink-muted bg-p2p-frost rounded-2xl border border-p2p-slate">
              No tasks currently waiting for supervisor review.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {data.review_queue.map((t) => (
                <TaskMiniCardWidget key={t.id} task={t} />
              ))}
            </div>
          )}
        </div>

        {/* Right: Urgent High Priority Team Tasks */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-bold text-p2p-navy font-display uppercase tracking-wide flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-500" />
              <span>Urgent Team Deadlines</span>
            </h3>
            <Link href="/tasks/gantt" className="text-xs font-semibold text-p2p-cobalt hover:underline">
              Gantt View &rarr;
            </Link>
          </div>

          {data.urgent_team_tasks.length === 0 ? (
            <div className="p-8 text-center text-xs text-p2p-ink-muted bg-p2p-frost rounded-2xl border border-p2p-slate">
              No high or urgent priority tasks currently pending.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {data.urgent_team_tasks.map((t) => (
                <TaskMiniCardWidget key={t.id} task={t} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}