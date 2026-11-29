"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Coins, Play, Download, RefreshCw, FileText } from "lucide-react";
import { PayrollBatchResponse, PayrollItemResponse } from "@/types/financials";
import { FinancialService } from "@/lib/financial-service";
import { CalculatePayrollModal } from "../components/CalculatePayrollModal";

export default function PayrollPage() {
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(10);
  const [activeBatch, setActiveBatch] = useState<PayrollBatchResponse | null>(null);
  const [items, setItems] = useState<PayrollItemResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchPayrollExportPreview = useCallback(async () => {
    setIsLoading(true);
    try {
      // Execute test run to fetch currently computed records for selected month
      const batch = await FinancialService.calculateMonthlyPayroll({ year, month });
      setActiveBatch(batch);
      setItems(batch.items);
    } catch (err: unknown) {
      console.error("Payroll preview load error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    fetchPayrollExportPreview();
  }, [fetchPayrollExportPreview]);

  const handleDownloadCSV = async () => {
    try {
      await FinancialService.downloadPayrollCSV(year, month);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "CSV download failed");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Monthly Payroll Batches & Payouts
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Gross salary computation with integrated timesheet hours and loan EMI withholding
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchPayrollExportPreview()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>

          <button
            onClick={handleDownloadCSV}
            className="px-3.5 py-2 rounded-xl bg-p2p-frost hover:bg-slate-100 text-p2p-navy text-xs font-semibold flex items-center gap-1.5 border border-p2p-slate transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-p2p-cobalt" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Calculate Batch</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex items-center gap-3">
        <select
          value={month}
          onChange={(e) => setMonth(parseInt(e.target.value))}
          className="px-3 py-1.5 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>
              {new Date(2026, m - 1).toLocaleString("default", { month: "long" })} ({m})
            </option>
          ))}
        </select>

        <input
          type="number"
          min="2020"
          max="2100"
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value))}
          className="w-24 px-3 py-1.5 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
        />
      </div>

      {/* KPI Batch Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-p2p-slate p-4 shadow-card-modern">
          <span className="text-[11px] font-mono text-p2p-ink-muted uppercase">Total Gross Disbursed</span>
          <h3 className="text-xl font-bold text-p2p-navy font-display mt-1">
            ${activeBatch ? activeBatch.total_gross_disbursed.toLocaleString() : "0.00"}
          </h3>
        </div>

        <div className="bg-white rounded-2xl border border-p2p-slate p-4 shadow-card-modern">
          <span className="text-[11px] font-mono text-amber-600 uppercase">
            Total EMI Deductions Collected
          </span>
          <h3 className="text-xl font-bold text-amber-600 font-display mt-1">
            -${activeBatch ? activeBatch.total_loan_deductions_collected.toLocaleString() : "0.00"}
          </h3>
        </div>

        <div className="bg-white rounded-2xl border border-p2p-slate p-4 shadow-card-modern">
          <span className="text-[11px] font-mono text-emerald-600 uppercase">
            Total Net Disbursed (Zero Tax)
          </span>
          <h3 className="text-xl font-bold text-emerald-600 font-display mt-1">
            ${activeBatch ? activeBatch.total_net_disbursed.toLocaleString() : "0.00"}
          </h3>
        </div>
      </div>

      {/* Payroll Ledger Table */}
      <div className="bg-white rounded-2xl border border-p2p-slate overflow-hidden shadow-card-modern">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-p2p-frost/90 border-b border-p2p-slate text-p2p-ink-muted font-mono uppercase text-[11px]">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Approved Hours</th>
                <th className="py-3 px-4">Base Pay</th>
                <th className="py-3 px-4">Hourly Pay</th>
                <th className="py-3 px-4">Gross Pay</th>
                <th className="py-3 px-4 text-amber-700">Loan EMI Deduction</th>
                <th className="py-3 px-4 text-emerald-700 font-bold">Net Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-p2p-slate">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-p2p-ink-muted font-mono">
                    Computing monthly payroll registers from Render...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-p2p-ink-muted">
                    No payroll calculations recorded for {month}/{year}.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-p2p-frost/60 transition-colors font-mono">
                    <td className="py-3 px-4 font-sans font-semibold text-p2p-navy">
                      {item.user ? `${item.user.first_name} ${item.user.last_name}` : "Member"}
                      <span className="text-[10px] font-mono text-slate-400 block font-normal">
                        {item.user?.employee_code}
                      </span>
                    </td>
                    <td className="py-3 px-4">{item.approved_hours.toFixed(2)}h</td>
                    <td className="py-3 px-4">${item.base_pay.toFixed(2)}</td>
                    <td className="py-3 px-4">${item.hourly_pay.toFixed(2)}</td>
                    <td className="py-3 px-4 font-bold text-p2p-navy">${item.gross_pay.toFixed(2)}</td>
                    <td className="py-3 px-4 text-amber-700">
                      {item.loan_deduction > 0 ? `-$${item.loan_deduction.toFixed(2)}` : "$0.00"}
                    </td>
                    <td className="py-3 px-4 text-emerald-700 font-bold text-sm">
                      ${item.net_pay.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CalculatePayrollModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onBatchCalculated={(batch) => {
          setActiveBatch(batch);
          setItems(batch.items);
        }}
        defaultYear={year}
        defaultMonth={month}
      />
    </div>
  );
}