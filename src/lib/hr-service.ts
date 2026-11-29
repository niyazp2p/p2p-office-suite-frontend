import { apiClient } from "@/lib/api-client";
import {
  ChecklistBatchCreatePayload,
  ChecklistStepResponse,
  ChecklistStepUpdatePayload,
  ChecklistType,
  ManagerEvaluationUpdatePayload,
  OKRCreatePayload,
  OKRCycle,
  OKRResponse,
  OKRUpdatePayload,
  PerformanceReviewCreatePayload,
  PerformanceReviewResponse,
  SelfEvaluationUpdatePayload,
} from "@/types/hr";

export const HRService = {
  // ---------------------------------------------------------------------------
  // 1. Checklists (Onboarding & Offboarding)
  // ---------------------------------------------------------------------------
  getUserChecklists: async (
    userId: string,
    type?: ChecklistType
  ): Promise<ChecklistStepResponse[]> => {
    const q = type ? `?type=${encodeURIComponent(type)}` : "";
    return apiClient<ChecklistStepResponse[]>(`/hr/checklists/${userId}${q}`);
  },

  assignChecklistTemplate: async (
    userId: string,
    payload: ChecklistBatchCreatePayload
  ): Promise<ChecklistStepResponse[]> => {
    return apiClient<ChecklistStepResponse[]>(`/hr/checklists/${userId}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateChecklistStep: async (
    userId: string,
    stepId: string,
    payload: ChecklistStepUpdatePayload
  ): Promise<ChecklistStepResponse> => {
    return apiClient<ChecklistStepResponse>(
      `/hr/checklists/${userId}/steps/${stepId}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  // ---------------------------------------------------------------------------
  // 2. OKRs (Objectives & Key Results)
  // ---------------------------------------------------------------------------
  listOKRs: async (params: {
    user_id?: string;
    cycle?: OKRCycle | string;
    year?: number;
  } = {}): Promise<OKRResponse[]> => {
    const query = new URLSearchParams();
    if (params.user_id) query.append("user_id", params.user_id);
    if (params.cycle) query.append("cycle", params.cycle);
    if (params.year !== undefined) query.append("year", String(params.year));

    const qs = query.toString();
    return apiClient<OKRResponse[]>(`/hr/okrs${qs ? `?${qs}` : ""}`);
  },

  createOKR: async (payload: OKRCreatePayload): Promise<OKRResponse> => {
    return apiClient<OKRResponse>("/hr/okrs", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        target_value: Number(payload.target_value),
        current_value:
          payload.current_value !== undefined
            ? Number(payload.current_value)
            : 0.0,
      }),
    });
  },

  updateOKR: async (
    okrId: string,
    payload: OKRUpdatePayload
  ): Promise<OKRResponse> => {
    const formattedPayload: Record<string, unknown> = { ...payload };
    if (payload.target_value !== undefined) {
      formattedPayload.target_value = Number(payload.target_value);
    }
    if (payload.current_value !== undefined) {
      formattedPayload.current_value = Number(payload.current_value);
    }

    return apiClient<OKRResponse>(`/hr/okrs/${okrId}`, {
      method: "PATCH",
      body: JSON.stringify(formattedPayload),
    });
  },

  deleteOKR: async (okrId: string): Promise<{ detail: string }> => {
    return apiClient<{ detail: string }>(`/hr/okrs/${okrId}`, {
      method: "DELETE",
    });
  },

  // ---------------------------------------------------------------------------
  // 3. Performance Review Cycles & Appraisals
  // ---------------------------------------------------------------------------
  listReviews: async (params: {
    year?: number;
    cycle?: OKRCycle | string;
  } = {}): Promise<PerformanceReviewResponse[]> => {
    const query = new URLSearchParams();
    if (params.year !== undefined) query.append("year", String(params.year));
    if (params.cycle) query.append("cycle", params.cycle);

    const qs = query.toString();
    return apiClient<PerformanceReviewResponse[]>(
      `/hr/reviews${qs ? `?${qs}` : ""}`
    );
  },

  initiateReview: async (
    payload: PerformanceReviewCreatePayload
  ): Promise<PerformanceReviewResponse> => {
    return apiClient<PerformanceReviewResponse>("/hr/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  submitSelfEvaluation: async (
    reviewId: string,
    payload: SelfEvaluationUpdatePayload
  ): Promise<PerformanceReviewResponse> => {
    return apiClient<PerformanceReviewResponse>(`/hr/reviews/${reviewId}/self`, {
      method: "PATCH",
      body: JSON.stringify({
        self_score: Number(payload.self_score),
        self_notes: payload.self_notes.trim(),
      }),
    });
  },

  submitManagerEvaluation: async (
    reviewId: string,
    payload: ManagerEvaluationUpdatePayload
  ): Promise<PerformanceReviewResponse> => {
    return apiClient<PerformanceReviewResponse>(
      `/hr/reviews/${reviewId}/manager`,
      {
        method: "PATCH",
        body: JSON.stringify({
          manager_score: Number(payload.manager_score),
          feedback: payload.feedback.trim(),
        }),
      }
    );
  },

  finalizeReview: async (
    reviewId: string
  ): Promise<PerformanceReviewResponse> => {
    return apiClient<PerformanceReviewResponse>(
      `/hr/reviews/${reviewId}/finalize`,
      {
        method: "POST",
      }
    );
  },
};