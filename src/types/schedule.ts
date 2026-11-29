import { UserResponse } from "./user";

export type CalendarItemType = "EVENT" | "MEETING" | "TASK_DEADLINE";

export interface CalendarEventBase {
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  is_meeting: boolean;
}

export interface CalendarEventCreatePayload extends CalendarEventBase {
  user_id?: string;
}

export interface CalendarEventResponse extends CalendarEventBase {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  user?: UserResponse | null;
}

export interface AggregatedCalendarItem {
  id: string;
  title: string;
  start: string;
  end: string;
  item_type: CalendarItemType;
  status_or_priority: string | null;
  assignee_name: string | null;
  is_all_day?: boolean;
}

export interface TimesheetBase {
  task_id: string | null;
  date: string; // YYYY-MM-DD
  hours_spent: number;
  notes: string | null;
}

export interface TimesheetCreatePayload extends TimesheetBase {}

export interface TimesheetUpdatePayload {
  hours_spent?: number;
  notes?: string;
  date?: string;
  task_id?: string;
}

export interface TimesheetResponse extends TimesheetBase {
  id: string;
  user_id: string;
  is_approved: boolean;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
  user?: UserResponse | null;
  approver?: UserResponse | null;
}

export interface TimesheetSummaryResponse {
  total_hours: number;
  approved_hours: number;
  pending_hours: number;
  entries: TimesheetResponse[];
}

export interface TimesheetFilterParams {
  user_id?: string;
  task_id?: string;
  start_date?: string;
  end_date?: string;
  is_approved?: boolean;
  skip?: number;
  limit?: number;
}