"use client";

import React, { useState, useEffect } from "react";
import { Users, Layers, ShieldCheck, ChevronRight } from "lucide-react";
import { UserResponse } from "@/types/user";
import { UserService } from "@/lib/user-service";
import { useAuth } from "@/context/AuthContext";

export default function SubtreeDelegationPage() {
  const { user } = useAuth();
  const [subordinates, setSubordinates] = useState<UserResponse[]>([]);
  const [directOnly, setDirectOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);
    UserService.getSubordinates(user.id, directOnly)
      .then(setSubordinates)
      .catch((err) => console.error("Subordinates fetch error:", err))
      .finally(() => setIsLoading(false));
  }, [user, directOnly]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Operational Subtree Delegation
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Inspect valid assignees for downward task delegation matching your materialized path
          </p>
        </div>

        {/* Direct Only Toggle */}
        <div className="flex items-center gap-2 bg-p2p-frost p-1 rounded-xl border border-p2p-slate self-start sm:self-auto">
          <button
            onClick={() => setDirectOnly(false)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              !directOnly ? "bg-p2p-cobalt text-white shadow-sm" : "text-p2p-ink-muted hover:text-p2p-navy"
            }`}
          >
            Entire Subtree
          </button>
          <button
            onClick={() => setDirectOnly(true)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              directOnly ? "bg-p2p-cobalt text-white shadow-sm" : "text-p2p-ink-muted hover:text-p2p-navy"
            }`}
          >
            Direct Reports Only
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-xs text-p2p-ink-muted font-mono">
          Resolving downward reporting tree...
        </div>
      ) : subordinates.length === 0 ? (
        <div className="text-center py-12 text-xs text-p2p-ink-muted">
          No downstream subordinates found in your reporting branch.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subordinates.map((sub) => (
            <div
              key={sub.id}
              className="bg-white rounded-2xl border border-p2p-slate p-4 shadow-card-modern"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-p2p-cobalt border border-blue-200">
                  {sub.role}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{sub.employee_code}</span>
              </div>
              <h3 className="text-sm font-bold text-p2p-navy font-display">
                {sub.first_name} {sub.last_name}
              </h3>
              <p className="text-xs text-p2p-ink-muted mt-0.5">{sub.designation || sub.department}</p>
              <p className="text-[11px] font-mono text-slate-400 mt-2 truncate">
                Path: {sub.path}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}