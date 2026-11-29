import { UserResponse } from "./user";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE" | "BLOCKED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface TaskBase {
  title: string;
  description: string | null;
  priority: Priority;
  start_date: string | null;
  due_date: string | null;
  estimated_hours: number;
}

export interface TaskCreatePayload extends TaskBase {
  assignee_id: string;
  status?: TaskStatus;
  preceding_task_ids?: string[];
}

export interface TaskUpdatePayload {
  title?: string;
  description?: string;
  priority?: Priority;
  assignee_id?: string;
  start_date?: string;
  due_date?: string;
  estimated_hours?: number;
}

export interface TaskStatusTransitionPayload {
  status: TaskStatus;
}

export interface TaskDependencyCreatePayload {
  preceding_id: string;
}

export interface TaskResponse extends TaskBase {
  id: string;
  status: TaskStatus;
  creator_id: string;
  assignee_id: string;
  creator?: UserResponse | null;
  assignee?: UserResponse | null;
  created_at: string;
  updated_at: string;
}

export interface TaskDetailResponse extends TaskResponse {
  preceding_task_ids: string[];
  dependent_task_ids: string[];
}

export interface KanbanColumn {
  status: TaskStatus;
  count: number;
  tasks: TaskResponse[];
}

export interface KanbanBoardResponse {
  columns: Record<TaskStatus, KanbanColumn>;
}

export interface GanttLink {
  id: string;
  source: string;
  target: string;
  type: string;
}

export interface GanttTaskItem {
  id: string;
  text: string;
  start_date: string | null;
  end_date: string | null;
  duration: number;
  progress: number;
  priority: Priority;
  status: TaskStatus;
  assignee_name: string;
}

export interface GanttResponse {
  data: GanttTaskItem[];
  links: GanttLink[];
}

export interface DailyHourAllocation {
  date: string;
  hours: number;
}

export interface UserWorkload {
  user_id: string;
  user_name: string;
  department: string | null;
  daily_capacity_limit: number;
  total_allocated_hours: number;
  is_overallocated: boolean;
  daily_breakdown: DailyHourAllocation[];
}

export interface WorkloadResponse {
  horizon_days: number;
  users: UserWorkload[];
}

export interface TaskFilterParams {
  status?: TaskStatus;
  priority?: Priority;
  assignee_id?: string;
  due_before?: string;
  due_after?: string;
  skip?: number;
  limit?: number;
}