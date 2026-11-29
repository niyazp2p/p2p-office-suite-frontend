"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { UserService } from "@/lib/user-service";
import { Role } from "@/types/auth";

const ALL_ROLES: Role[] = [
  "SUPERADMIN",
  "ADMIN",
  "OPERATOR",
  "HR",
  "TEAM_LEAD",
  "ASSOCIATE",
  "INTERN",
];

export default function RoleGovernancePage() {
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [permitted, setPermitted] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    UserService.getPermittedRoles()
      .then((res) => {
        setCurrentRole(res.current_role);
        setPermitted(res.permitted_to_create);
      })
      .catch((err) => console.error("Role governance error:", err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-p2p-slate">
        <h2 className="text-base font-bold text-p2p-navy font-display">
          Role Creation Matrix & Governance
        </h2>
        <p className="text-xs text-p2p-ink-muted">
          Active RBAC policy enforcing PRD Section 3.2 creation privileges for your current session
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-xs text-p2p-ink-muted font-mono">
          Checking permission bounds...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Badge */}
          <div className="p-4 rounded-2xl bg-white border border-p2p-slate flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono text-p2p-ink-muted uppercase">Your Active Role</span>
              <h3 className="text-lg font-bold text-p2p-navy font-display">{currentRole}</h3>
            </div>
            <div className="px-3 py-1 rounded-xl bg-p2p-frost border border-p2p-slate text-xs font-mono text-p2p-cobalt">
              Authorized to create: {permitted.length} roles
            </div>
          </div>

          {/* Matrix Grid */}
          <div className="bg-white rounded-2xl border border-p2p-slate overflow-hidden">
            <div className="p-4 bg-p2p-frost/80 border-b border-p2p-slate font-semibold text-xs text-p2p-navy">
              Target Provisioning Roles
            </div>
            <div className="divide-y divide-p2p-slate">
              {ALL_ROLES.map((target) => {
                const isAllowed = permitted.includes(target);
                return (
                  <div key={target} className="p-4 flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-p2p-navy">{target}</span>
                    {isAllowed ? (
                      <span className="flex items-center gap-1.5 text-emerald-600 font-semibold font-mono">
                        <CheckCircle2 className="w-4 h-4" /> AUTHORIZED
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-slate-400 font-mono">
                        <XCircle className="w-4 h-4" /> PROHIBITED
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}