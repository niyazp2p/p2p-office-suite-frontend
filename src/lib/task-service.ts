import { apiClient } from "@/lib/api-client";
import {
  GanttResponse,
  KanbanBoardResponse,
  TaskCreatePayload,
  TaskDetailResponse,
  TaskFilterParams,
  TaskResponse,
  TaskStatusTransitionPayload,
  TaskUpdatePayload,
  WorkloadResponse,
} from "@/types/task";

export const TaskService = {
  // Tabular List with multi-filter scoping
  listTasks: async (params: TaskFilterParams = {}): Promise<TaskResponse[]> => {
    const query = new URLSearchParams();
    if (params.status) query.append("status", params.status);
    if (params.priority) query.append("priority", params.priority);
    if (params.assignee_id) query.append("assignee_id", params.assignee_id);
    if (params.due_before) query.append("due_before", params.due_before);
    if (params.due_after) query.append("due_after", params.due_after);
    if (params.skip !== undefined) query.append("skip", String(params.skip));
    if (params.limit !== undefined) query.append("limit", String(params.limit));

    const q = query.toString();
    return apiClient<TaskResponse[]>(`/tasks${q ? `?${q}` : ""}`);
  },

  // Create Task with downward assignee validation and DAG cycle check
  createTask: async (payload: TaskCreatePayload): Promise<TaskResponse> => {
    return apiClient<TaskResponse>("/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // Get Kanban state grouped columns
  getKanbanBoard: async (): Promise<KanbanBoardResponse> => {
    return apiClient<KanbanBoardResponse>("/tasks/kanban");
  },

  // Drag-and-drop state transition (enforces DONE supervisor gate)
  updateTaskStatus: async (
    taskId: string,
    payload: TaskStatusTransitionPayload
  ): Promise<TaskResponse> => {
    return apiClient<TaskResponse>(`/tasks/${taskId}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  // Gantt chart feed & dependency links
  getGanttData: async (): Promise<GanttResponse> => {
    return apiClient<GanttResponse>("/tasks/gantt");
  },

  // Add dependency link with DFS cycle prevention
  addDependency: async (taskId: string, precedingId: string): Promise<{ detail: string }> => {
    return apiClient<{ detail: string }>(`/tasks/${taskId}/dependencies`, {
      method: "POST",
      body: JSON.stringify({ preceding_id: precedingId }),
    });
  },

  // Remove dependency link
  removeDependency: async (taskId: string, precedingId: string): Promise<{ detail: string }> => {
    return apiClient<{ detail: string }>(`/tasks/${taskId}/dependencies/${precedingId}`, {
      method: "DELETE",
    });
  },

  // Workload capacity analyzer (7, 14, 30-day horizons)
  getWorkloadCapacity: async (horizonDays = 14): Promise<WorkloadResponse> => {
    return apiClient<WorkloadResponse>(`/tasks/workload?horizon_days=${horizonDays}`);
  },

  // Get single task with dependency IDs
  getTaskById: async (taskId: string): Promise<TaskDetailResponse> => {
    return apiClient<TaskDetailResponse>(`/tasks/${taskId}`);
  },

  // Update task attributes & auto-cascade schedule shifts
  updateTask: async (taskId: string, payload: TaskUpdatePayload): Promise<TaskResponse> => {
    return apiClient<TaskResponse>(`/tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  // Delete task
  deleteTask: async (taskId: string): Promise<{ detail: string }> => {
    return apiClient<{ detail: string }>(`/tasks/${taskId}`, {
      method: "DELETE",
    });
  },
};