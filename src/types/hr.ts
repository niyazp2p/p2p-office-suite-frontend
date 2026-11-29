import { UserResponse } from "./user";

export type ChecklistType = "ONBOARDING" | "OFFBOARDING";
export type OKRCycle = "QUARTERLY" | "ANNUAL" | "Q1" | "Q2" | "Q3" | "Q4";

// ============================================================================
// 1. Onboarding & Offboarding Checklist Interfaces
// ============================================================================
export interface ChecklistStepBase {
  task_title: string;
  description?: string | null;
  type: ChecklistType;
}

export interface ChecklistStepCreatePayload extends ChecklistStepBase {}

export interface ChecklistStepUpdatePayload {
  is_completed: boolean;
}

export interface ChecklistStepResponse extends ChecklistStepBase {
  id: string;
  user_id: string;
  is_completed: boolean;
  completed_at: string | null;
  assigned_by: string | null;
  created_at: string;
  updated_at?: string;
}

export interface ChecklistBatchCreatePayload {
  type: ChecklistType;
  steps: string[];
}

// ============================================================================
// 2. OKR (Objectives & Key Results) Interfaces
// ============================================================================
export interface OKRBase {
  title: string;
  description?: string | null;
  target_value: number;
  current_value?: number;
  unit: string;
  cycle: OKRCycle;
  year: number;
}

export interface OKRCreatePayload extends OKRBase {
  user_id?: string;
}

export interface OKRUpdatePayload {
  title?: string;
  description?: string | null;
  current_value?: number;
  target_value?: number;
  unit?: string;
}

export interface OKRResponse extends OKRBase {
  id: string;
  user_id: string;
  user?: UserResponse | null;
  current_value: number;
  progress_percentage: number;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// 3. Performance Review Interfaces
// ============================================================================
export interface PerformanceReviewBase {
  reviewee_id: string;
  cycle: OKRCycle;
  year: number;
}

export interface PerformanceReviewCreatePayload extends PerformanceReviewBase {}

export interface SelfEvaluationUpdatePayload {
  self_score: number; // 1.0 to 5.0
  self_notes: string;
}

export interface ManagerEvaluationUpdatePayload {
  manager_score: number; // 1.0 to 5.0
  feedback: string;
}

export interface PerformanceReviewResponse extends PerformanceReviewBase {
  id: string;
  reviewer_id: string;
  self_score: number | null;
  self_notes: string | null;
  manager_score: number | null;
  feedback: string | null;
  is_finalized: boolean;
  finalized_by: string | null;
  finalized_at: string | null;
  created_at: string;
  updated_at: string;
  reviewee?: UserResponse | null;
  reviewer?: UserResponse | null;
}