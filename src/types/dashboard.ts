import { Role } from "./auth";
import { Priority, TaskStatus } from "./task";

export interface TaskMiniCard {
  id: string;
  title: string;
  status: TaskStatus;
  priority: Priority;
  due_date: string | null;
  estimated_hours: number;
  assignee_name: string | null;
}

export interface UpcomingEventMini {
  id: string;
  title: string;
  start: string;
  end: string;
  type: "MEETING" | "EVENT" | "TASK_DEADLINE";
}

export interface OverallocatedMemberMini {
  user_id: string;
  name: string;
  peak_hours_day: number;
}

export interface ContributorDashboard {
  pending_tasks_count: number;
  in_progress_tasks_count: number;
  completed_tasks_count: number;
  overdue_tasks_count: number;
  monthly_approved_hours: number;
  monthly_pending_hours: number;
  active_checklist_completed_steps: number;
  active_checklist_total_steps: number;
  active_okrs_count: number;
  average_okr_progress: number;
  priority_tasks: TaskMiniCard[];
  today_schedule: UpcomingEventMini[];
}

export interface TeamLeadDashboard {
  team_members_count: number;
  direct_reports_count: number;
  team_active_tasks_count: number;
  team_in_review_tasks_count: number;
  team_blocked_tasks_count: number;
  pending_timesheets_to_approve_count: number;
  overallocated_members: OverallocatedMemberMini[];
  review_queue: TaskMiniCard[];
  urgent_team_tasks: TaskMiniCard[];
}

export interface ExecutiveHRDashboard {
  total_company_headcount: number;
  active_employees: number;
  deactivated_employees: number;
  open_onboardings_count: number;
  open_offboardings_count: number;
  pending_performance_reviews_count: number;
  finalized_performance_reviews_count: number;
  current_month_gross_payroll: number;
  current_month_net_payroll: number;
  total_tax_withheld: number;
  total_company_tasks: number;
  company_blocked_tasks: number;
}

export interface MasterDashboardResponse {
  user_id: string;
  role: Role;
  employee_code: string;
  user_name: string;
  view_type: "CONTRIBUTOR" | "SUPERVISOR" | "EXECUTIVE";
  contributor_view?: ContributorDashboard | null;
  supervisor_view?: TeamLeadDashboard | null;
  executive_view?: ExecutiveHRDashboard | null;
}

export interface HealthStatusResponse {
  status: "ok" | "ready" | "degraded" | "unreachable" | string;
  database?: "connected" | string;
  redis?: "connected" | string;
}