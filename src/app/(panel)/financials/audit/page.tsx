"use client";

import React, { useState, useEffect, useCallback } from "react";
import { History, RefreshCw, ShieldAlert, CheckCircle2 } from "lucide-react";
import { AuditLogResponse } from "@/types/financials";
import { FinancialService } from "@/lib/financial-service";
import { useAuth } from "@/context/AuthContext";

export default function AuditLogsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLogResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isPrivileged = user?.role === "SUPERADMIN" || user?.role === "ADMIN";

  const fetchAuditLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await FinancialService.listAuditLogs({ limit: 100 });
      setLogs(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load audit logs");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPrivileged) {
      fetchAuditLogs();
    }
  }, [isPrivileged, fetchAuditLogs]);

  if (!isPrivileged) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-p2p-slate shadow-card-modern space-y-3">
        <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
        <h3 className="text-sm font-bold text-p2p-navy font-display">Access Restricted</h3>
        <p className="text-xs text-p2p-ink-muted max-w-sm mx-auto">
          The immutable audit log trail can only be examined by System Administrators and Superadmins.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Immutable Enterprise Audit Log Trail
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Cryptographic ledger tracking user administrative actions, payroll calculations, and security events
          </p>
        </div>

        <button
          onClick={() => fetchAuditLogs()}
          className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors self-start sm:self-auto cursor-pointer"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
          {error}
        </div>
      )}

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-p2p-slate overflow-hidden shadow-card-modern">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-p2p-frost/90 border-b border-p2p-slate text-p2p-ink-muted font-mono uppercase text-[11px]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Metadata Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-p2p-slate">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-p2p-ink-muted font-mono">
                    Querying audit log trail...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-p2p-ink-muted">
                    No enterprise audit events logged yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-p2p-frost/60 transition-colors">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-semibold text-p2p-navy whitespace-nowrap">
                      {log.actor ? `${log.actor.first_name} ${log.actor.last_name}` : "System Daemon"}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-50 text-p2p-cobalt border border-blue-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-p2p-navy">
                      {log.target_entity} {log.target_id ? `(${log.target_id.slice(0, 8)}...)` : ""}
                    </td>
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-500 max-w-xs truncate">
                      {log.details ? JSON.stringify(log.details) : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}