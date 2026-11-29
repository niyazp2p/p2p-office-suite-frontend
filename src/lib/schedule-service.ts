import { apiClient } from "@/lib/api-client";
import {
  AggregatedCalendarItem,
  CalendarEventCreatePayload,
  CalendarEventResponse,
  TimesheetCreatePayload,
  TimesheetFilterParams,
  TimesheetResponse,
  TimesheetSummaryResponse,
  TimesheetUpdatePayload,
} from "@/types/schedule";

export const ScheduleService = {
  // --- Calendar Endpoints ---
  getAggregatedCalendar: async (
    startTime: string,
    endTime: string
  ): Promise<AggregatedCalendarItem[]> => {
    const q = new URLSearchParams({
      start_time: startTime,
      end_time: endTime,
    });
    return apiClient<AggregatedCalendarItem[]>(`/calendar/events?${q.toString()}`);
  },

  createCalendarEvent: async (
    payload: CalendarEventCreatePayload
  ): Promise<CalendarEventResponse> => {
    return apiClient<CalendarEventResponse>("/calendar/events", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  deleteCalendarEvent: async (eventId: string): Promise<{ detail: string }> => {
    return apiClient<{ detail: string }>(`/calendar/events/${eventId}`, {
      method: "DELETE",
    });
  },

  // --- Timesheet Endpoints ---
  listTimesheets: async (
    params: TimesheetFilterParams = {}
  ): Promise<TimesheetSummaryResponse> => {
    const q = new URLSearchParams();
    if (params.user_id) q.append("user_id", params.user_id);
    if (params.task_id) q.append("task_id", params.task_id);
    if (params.start_date) q.append("start_date", params.start_date);
    if (params.end_date) q.append("end_date", params.end_date);
    if (params.is_approved !== undefined) q.append("is_approved", String(params.is_approved));
    if (params.skip !== undefined) q.append("skip", String(params.skip));
    if (params.limit !== undefined) q.append("limit", String(params.limit));

    const qs = q.toString();
    return apiClient<TimesheetSummaryResponse>(`/timesheets${qs ? `?${qs}` : ""}`);
  },

  createTimesheet: async (payload: TimesheetCreatePayload): Promise<TimesheetResponse> => {
    return apiClient<TimesheetResponse>("/timesheets", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateTimesheet: async (
    entryId: string,
    payload: TimesheetUpdatePayload
  ): Promise<TimesheetResponse> => {
    return apiClient<TimesheetResponse>(`/timesheets/${entryId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteTimesheet: async (entryId: string): Promise<{ detail: string }> => {
    return apiClient<{ detail: string }>(`/timesheets/${entryId}`, {
      method: "DELETE",
    });
  },

  approveTimesheet: async (entryId: string): Promise<TimesheetResponse> => {
    return apiClient<TimesheetResponse>(`/timesheets/${entryId}/approve`, {
      method: "POST",
    });
  },
};