import { apiClient } from "@/lib/api-client";
import {
  AuditLogResponse,
  EmployeeLoanResponse,
  LoanCreateRequestPayload,
  LoanEMIResponse,
  LoanStatus,
  PayrollBatchResponse,
  PayrollCalculateRequestPayload,
  PayrollRecordCreateOrUpdatePayload,
  PayrollRecordResponse,
} from "@/types/financials";

export const FinancialService = {
  // 1. Compensation Profile
  getPayrollProfile: async (userId: string): Promise<PayrollRecordResponse> => {
    return apiClient<PayrollRecordResponse>(`/financials/payroll/profile/${userId}`);
  },

  setOrUpdatePayrollProfile: async (
    userId: string,
    payload: PayrollRecordCreateOrUpdatePayload
  ): Promise<PayrollRecordResponse> => {
    return apiClient<PayrollRecordResponse>(`/financials/payroll/profile/${userId}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // 2. Advance Salary & Loans
  createLoanOrAdvance: async (
    payload: LoanCreateRequestPayload
  ): Promise<EmployeeLoanResponse> => {
    return apiClient<EmployeeLoanResponse>("/financials/loans", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  listLoans: async (params: {
    user_id?: string;
    loan_status?: LoanStatus;
  } = {}): Promise<EmployeeLoanResponse[]> => {
    const q = new URLSearchParams();
    if (params.user_id) q.append("user_id", params.user_id);
    if (params.loan_status) q.append("loan_status", params.loan_status);
    const qs = q.toString();
    return apiClient<EmployeeLoanResponse[]>(`/financials/loans${qs ? `?${qs}` : ""}`);
  },

  updateCustomEMIDate: async (
    emiId: string,
    payload: { new_date?: string; new_amount?: number }
  ): Promise<LoanEMIResponse> => {
    const q = new URLSearchParams();
    if (payload.new_date) q.append("new_date", payload.new_date);
    if (payload.new_amount !== undefined) q.append("new_amount", String(payload.new_amount));
    const qs = q.toString();
    return apiClient<LoanEMIResponse>(`/financials/loans/emis/${emiId}${qs ? `?${qs}` : ""}`, {
      method: "PATCH",
    });
  },

  // 3. Automated Payroll Batch Calculation
  calculateMonthlyPayroll: async (
    payload: PayrollCalculateRequestPayload,
    idempotencyKey?: string
  ): Promise<PayrollBatchResponse> => {
    const headers: Record<string, string> = {};
    if (idempotencyKey) {
      headers["Idempotency-Key"] = idempotencyKey;
    }
    return apiClient<PayrollBatchResponse>("/financials/payroll/calculate", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
  },

  // 4. CSV Payslip Export Downloader
  downloadPayrollCSV: async (year: number, month: number): Promise<void> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("p2p_token") || "" : "";
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://p2p-office-suite.onrender.com/api/v1";
    const res = await fetch(`${baseUrl}/financials/payroll/export?year=${year}&month=${month}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to download payroll export: ${res.statusText}`);
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payroll_${year}_${String(month).padStart(2, "0")}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // 5. Immutable Audit Logs
  listAuditLogs: async (params: {
    action?: string;
    target_entity?: string;
    skip?: number;
    limit?: number;
  } = {}): Promise<AuditLogResponse[]> => {
    const q = new URLSearchParams();
    if (params.action) q.append("action", params.action);
    if (params.target_entity) q.append("target_entity", params.target_entity);
    if (params.skip !== undefined) q.append("skip", String(params.skip));
    if (params.limit !== undefined) q.append("limit", String(params.limit));
    const qs = q.toString();
    return apiClient<AuditLogResponse[]>(`/financials/audit-logs${qs ? `?${qs}` : ""}`);
  },
};