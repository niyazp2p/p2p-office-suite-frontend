"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Landmark, Plus, RefreshCw, ChevronDown, ChevronUp, Calendar, CheckCircle2 } from "lucide-react";
import { EmployeeLoanResponse, LoanEMIResponse } from "@/types/financials";
import { UserResponse } from "@/types/user";
import { FinancialService } from "@/lib/financial-service";
import { UserService } from "@/lib/user-service";
import { DisburseLoanModal } from "../components/DisburseLoanModal";
import { EditEMIModal } from "../components/EditEMIModal";

export default function LoansPage() {
  const [loans, setLoans] = useState<EmployeeLoanResponse[]>([]);
  const [employees, setEmployees] = useState<UserResponse[]>([]);
  const [expandedLoanId, setExpandedLoanId] = useState<string | null>(null);
  const [editingEMI, setEditingEMI] = useState<LoanEMIResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDisburseModalOpen, setIsDisburseModalOpen] = useState(false);

  const fetchLoans = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await FinancialService.listLoans();
      setLoans(data);
    } catch (err: unknown) {
      console.error("Loan list load error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLoans();
    UserService.listUsers({ limit: 100 })
      .then(setEmployees)
      .catch(() => {});
  }, [fetchLoans]);

  const toggleExpand = (id: string) => {
    setExpandedLoanId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Salary Advances & Loan Repayment Plans
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Track company loan disbursements, amortization schedules, and custom payroll deductions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchLoans()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>

          <button
            onClick={() => setIsDisburseModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Disburse Advance / Loan</span>
          </button>
        </div>
      </div>

      {/* Loans Grid */}
      {isLoading ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
          Loading loan and EMI registries from Render...
        </div>
      ) : loans.length === 0 ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted">
          No employee loans or advance salary balances on record.
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => {
            const isExpanded = expandedLoanId === loan.id;
            const isPaid = loan.status === "PAID";

            return (
              <div
                key={loan.id}
                className="bg-white rounded-2xl border border-p2p-slate shadow-card-modern overflow-hidden"
              >
                {/* Master Loan Header */}
                <div
                  onClick={() => toggleExpand(loan.id)}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-p2p-frost/40 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-p2p-frost border border-p2p-slate flex items-center justify-center text-p2p-cobalt font-bold text-xs">
                      {loan.user ? `${loan.user.first_name?.[0]}${loan.user.last_name?.[0]}` : "P2P"}
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-p2p-navy font-display">
                        {loan.user ? `${loan.user.first_name} ${loan.user.last_name}` : "Member"}
                      </h3>
                      <p className="text-[11px] text-p2p-ink-muted font-mono">
                        {loan.user?.employee_code} • {loan.reason || "General Staff Advance"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-p2p-ink-muted block uppercase">Principal</span>
                      <strong className="text-p2p-navy font-bold">Rs.{loan.total_amount.toLocaleString()}</strong>
                    </div>

                    <div>
                      <span className="text-[10px] text-p2p-ink-muted block uppercase">Remaining</span>
                      <strong className={isPaid ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>
                        Rs.{loan.remaining_balance.toFixed(2)}
                      </strong>
                    </div>

                    <div>
                      <span className="text-[10px] text-p2p-ink-muted block uppercase">Status</span>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          isPaid
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-blue-50 text-p2p-cobalt border border-blue-200"
                        }`}
                      >
                        {loan.status}
                      </span>
                    </div>

                    <button className="p-1 rounded-lg text-slate-400 hover:text-p2p-navy">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Collapsible EMI Installments Drawer */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-p2p-slate/70 bg-p2p-frost/30">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider font-mono text-p2p-ink-muted mb-2">
                      Amortization & Installment Schedule ({loan.emis.length} EMIs)
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {loan.emis.map((emi) => (
                        <div
                          key={emi.id}
                          className="p-3 rounded-xl bg-white border border-p2p-slate text-xs flex items-center justify-between shadow-xs"
                        >
                          <div>
                            <span className="text-[10px] font-mono text-p2p-ink-muted block">
                              Installment #{emi.installment_number} ({emi.deduction_month}/{emi.deduction_year})
                            </span>
                            <strong className="text-p2p-navy font-mono text-sm">Rs.{emi.amount.toFixed(2)}</strong>
                          </div>

                          <div className="text-right">
                            {emi.status === "PAID" ? (
                              <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-600">
                                <CheckCircle2 className="w-3 h-3" /> PAID
                              </span>
                            ) : (
                              <button
                                onClick={() => setEditingEMI(emi)}
                                className="px-2 py-1 rounded-lg bg-p2p-frost hover:bg-slate-100 text-[10px] font-mono font-semibold text-p2p-cobalt border border-p2p-slate cursor-pointer"
                              >
                                Reschedule
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <DisburseLoanModal
        isOpen={isDisburseModalOpen}
        onClose={() => setIsDisburseModalOpen(false)}
        onSuccess={() => fetchLoans()}
        users={employees}
      />

      <EditEMIModal
        emi={editingEMI}
        onClose={() => setEditingEMI(null)}
        onSuccess={() => fetchLoans()}
      />
    </div>
  );
}