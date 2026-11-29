import React from "react";
import Link from "next/link";
import {
  CheckSquare,
  Clock,
  AlertCircle,
  Target,
  ListTodo,
  CalendarDays,
} from "lucide-react";
import { ContributorDashboard } from "@/types/dashboard";
import { MetricPill } from "./MetricPill";
import { TaskMiniCardWidget } from "./TaskMiniCardWidget";
import { TodayScheduleWidget } from "./TodayScheduleWidget";

export function ContributorCockpit({ data }: { data: ContributorDashboard }) {
  const checklistPercent =
    data.active_checklist_total_steps > 0
      ? Math.round(
          (data.active_checklist_completed_steps / data.active_checklist_total_steps) * 100
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* 4-Pill Bento Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricPill
          label="Active Tasks"
          value={data.pending_tasks_count + data.in_progress_tasks_count}
          subtitle={`${data.in_progress_tasks_count} currently in progress`}
          icon={CheckSquare}
          href="/tasks/kanban"
        />
        <MetricPill
          label="Overdue Alert"
          value={data.overdue_tasks_count}
          subtitle={data.overdue_tasks_count > 0 ? "Requires urgent attention" : "All dates on track"}
          variant={data.overdue_tasks_count > 0 ? "danger" : "default"}
          icon={AlertCircle}
          href="/tasks/list"
        />
        <MetricPill
          label="Logged Hours"
          value={`${data.monthly_approved_hours}h`}
          subtitle={`${data.monthly_pending_hours}h awaiting approval`}
          variant="accent"
          icon={Clock}
          href="/schedule/timesheets"
        />
        <MetricPill
          label="OKR Progress"
          value={`${data.average_okr_progress}%`}
          subtitle={`${data.active_okrs_count} active objective${data.active_okrs_count === 1 ? "" : "s"}`}
          icon={Target}
          href="/hr/okrs"
        />
      </div>

      {/* Onboarding Checklist Progression Banner (Shown if steps exist) */}
      {data.active_checklist_total_steps > 0 && (
        <div className="p-4 rounded-2xl bg-white border border-p2p-slate flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card-modern">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-p2p-frost text-p2p-cobalt border border-p2p-slate">
              <ListTodo className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-p2p-navy font-display">
                Onboarding & Lifecycle Checklist
              </h4>
              <p className="text-xs text-p2p-ink-muted">
                Completed {data.active_checklist_completed_steps} of {data.active_checklist_total_steps} required milestones
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-64">
            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
              <div
                className="h-full bg-p2p-cobalt transition-all duration-300"
                style={{ width: `${checklistPercent}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-p2p-navy">{checklistPercent}%</span>
            <Link
              href="/hr/checklists"
              className="text-xs font-semibold text-p2p-cobalt hover:underline whitespace-nowrap ml-1"
            >
              View
            </Link>
          </div>
        </div>
      )}

      {/* Main Split: Priority Tasks vs. Today's Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-bold text-p2p-navy font-display uppercase tracking-wide">
              Top Priority Tasks
            </h3>
            <Link href="/tasks/list" className="text-xs font-semibold text-p2p-cobalt hover:underline">
              View All Tasks &rarr;
            </Link>
          </div>

          {data.priority_tasks.length === 0 ? (
            <div className="p-8 text-center text-xs text-p2p-ink-muted bg-p2p-frost rounded-2xl border border-p2p-slate">
              No pending priority tasks assigned. You are all caught up!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {data.priority_tasks.map((t) => (
                <TaskMiniCardWidget key={t.id} task={t} />
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-bold text-p2p-navy font-display uppercase tracking-wide flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-p2p-cobalt" />
              <span>Today&apos;s Agenda</span>
            </h3>
            <Link href="/schedule/calendar" className="text-xs font-semibold text-p2p-cobalt hover:underline">
              Calendar &rarr;
            </Link>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-p2p-slate shadow-card-modern">
            <TodayScheduleWidget events={data.today_schedule} />
          </div>
        </div>
      </div>
    </div>
  );
}