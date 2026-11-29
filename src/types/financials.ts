import { UserResponse } from "./user";

export type LoanStatus = "PENDING" | "APPROVED" | "REJECTED" | "ACTIVE" | "PAID";
export type EMIStatus = "PENDING" | "PAID" | "SKIPPED";

export interface PayrollRecordBase {
  base_salary: number;
  hourly_rate: number;
  tax_rate_percent: number;
  health_deduction: number;
  is_active: boolean;
}

export interface PayrollRecordCreateOrUpdatePayload extends PayrollRecordBase {}

export interface PayrollRecordResponse extends PayrollRecordBase {
  id: string;
  user_id: string;
  user?: UserResponse | null;
  created_at: string;
  updated_at: string;
}

// --- Loans & Custom EMI Schemas ---
export interface CustomEMIScheduleItem {
  deduction_year: number;
  deduction_month: number;
  amount: number;
  custom_deduction_date?: string | null;
}

export interface LoanCreateRequestPayload {
  user_id: string;
  total_amount: number;
  total_installments: number;
  reason?: string | null;
  start_year: number;
  start_month: number;
  custom_schedule?: CustomEMIScheduleItem[] | null;
}

export interface LoanEMIResponse {
  id: string;
  loan_id: string;
  installment_number: number;
  deduction_year: number;
  deduction_month: number;
  custom_deduction_date: string | null;
  amount: number;
  status: EMIStatus;
  paid_at: string | null;
}

export interface EmployeeLoanResponse {
  id: string;
  user_id: string;
  total_amount: number;
  total_installments: number;
  remaining_balance: number;
  reason: string | null;
  status: LoanStatus;
  approved_by: string | null;
  disbursed_at: string | null;
  created_at: string;
  updated_at: string;
  emis: LoanEMIResponse[];
  user?: UserResponse | null;
}

// --- Payroll Calculation & Batch Run Schemas ---
export interface PayrollCalculateRequestPayload {
  year: number;
  month: number;
  bonuses?: Record<string, number>;
}

export interface PayrollItemResponse {
  id: string;
  calculation_batch_id: string;
  user_id: string;
  year: number;
  month: number;
  approved_hours: number;
  base_pay: number;
  hourly_pay: number;
  bonus: number;
  gross_pay: number;
  loan_deduction: number;
  tax_deduction: number;
  health_deduction: number;
  net_pay: number;
  calculated_at: string;
  user?: UserResponse | null;
}

export interface PayrollBatchResponse {
  calculation_batch_id: string;
  year: number;
  month: number;
  total_gross_disbursed: number;
  total_loan_deductions_collected: number;
  total_net_disbursed: number;
  records_processed: number;
  items: PayrollItemResponse[];
}

// --- Audit Log Trail ---
export interface AuditLogResponse {
  id: string;
  actor_id: string | null;
  action: string;
  target_entity: string;
  target_id: string | null;
  details: Record<string, unknown> | null;
  timestamp: string;
  actor?: UserResponse | null;
}