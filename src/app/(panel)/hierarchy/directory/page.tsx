"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Search, UserPlus, Filter, ShieldCheck, Mail, Briefcase, ChevronRight } from "lucide-react";
import { UserResponse } from "@/types/user";
import { Role } from "@/types/auth";
import { UserService } from "@/lib/user-service";
import { ProvisionUserModal } from "../components/ProvisionUserModal";
import { UserDetailsDrawer } from "../components/UserDetailsDrawer";
import { TransferManagerModal } from "../components/TransferManagerModal";

export default function EmployeeDirectoryPage() {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [selectedDept, setSelectedDept] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isProvisionOpen, setIsProvisionOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [transferTarget, setTransferTarget] = useState<UserResponse | null>(null);

  const fetchDirectory = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await UserService.listUsers({
        search: search.trim() || undefined,
        role: selectedRole || undefined,
        department: selectedDept || undefined,
        limit: 100,
      });
      setUsers(data);
    } catch (err: unknown) {
      console.error("Directory fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedRole, selectedDept]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDirectory();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchDirectory]);

  return (
    <div className="space-y-6">
      {/* Header and Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Employee Directory & Staff Records
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Searchable personnel registry, department allocations, and reporting nodes
          </p>
        </div>

        <button
          onClick={() => setIsProvisionOpen(true)}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>Provision Employee</span>
        </button>
      </div>

      {/* Filter Hub */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-p2p-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
          />
        </div>

        <div>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
          >
            <option value="">All Roles</option>
            <option value="SUPERADMIN">SUPERADMIN</option>
            <option value="ADMIN">ADMIN</option>
            <option value="OPERATOR">OPERATOR</option>
            <option value="HR">HR</option>
            <option value="TEAM_LEAD">TEAM_LEAD</option>
            <option value="ASSOCIATE">ASSOCIATE</option>
            <option value="INTERN">INTERN</option>
          </select>
        </div>

        <div>
          <input
            type="text"
            placeholder="Filter by Department..."
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
          />
        </div>
      </div>

      {/* Employee Cards Grid */}
      {isLoading ? (
        <div className="text-center py-12 text-xs text-p2p-ink-muted font-mono">
          Querying directory from Render backend...
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-12 text-xs text-p2p-ink-muted">
          No employee records found matching your filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((u) => (
            <div
              key={u.id}
              onClick={() => setSelectedUser(u)}
              className="p2p-node-card bg-white rounded-2xl border border-p2p-slate p-4 cursor-pointer hover:border-p2p-electric shadow-card-modern flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-p2p-frost border border-p2p-slate text-p2p-navy">
                    {u.role}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {u.employee_code}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-p2p-navy font-display line-clamp-1">
                  {u.first_name} {u.last_name}
                </h3>

                <p className="text-xs text-p2p-ink-muted flex items-center gap-1.5 mt-1">
                  <Briefcase className="w-3.5 h-3.5 text-p2p-cobalt shrink-0" />
                  <span className="line-clamp-1">{u.designation || u.department || "Core Team"}</span>
                </p>

                <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="line-clamp-1 font-mono text-[11px]">{u.email}</span>
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-p2p-slate/70 flex items-center justify-between text-xs text-p2p-cobalt font-medium">
                <span>Inspect Profile</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals & Drawers */}
      <ProvisionUserModal
        isOpen={isProvisionOpen}
        onClose={() => setIsProvisionOpen(false)}
        onUserCreated={() => fetchDirectory()}
        existingUsers={users}
      />

      <UserDetailsDrawer
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onOpenTransfer={(u) => setTransferTarget(u)}
        onDeactivateSuccess={() => fetchDirectory()}
      />

      <TransferManagerModal
        isOpen={!!transferTarget}
        targetUser={transferTarget}
        candidateManagers={users}
        onClose={() => setTransferTarget(null)}
        onTransferSuccess={() => fetchDirectory()}
      />
    </div>
  );
}