"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, X, AlertCircle, ShieldAlert } from "lucide-react";
import { Role } from "@/types/auth";
import { UserCreatePayload, UserResponse } from "@/types/user";
import { UserService } from "@/lib/user-service";

interface ProvisionUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserCreated: (user: UserResponse) => void;
  preselectedManagerId?: string | null;
  existingUsers: UserResponse[];
}

export function ProvisionUserModal({
  isOpen,
  onClose,
  onUserCreated,
  preselectedManagerId,
  existingUsers,
}: ProvisionUserModalProps) {
  const [permittedRoles, setPermittedRoles] = useState<Role[]>([]);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState<Role>("ASSOCIATE");
  const [password, setPassword] = useState("Password123!");
  const [department, setDepartment] = useState("Engineering");
  const [designation, setDesignation] = useState("Software Engineer");
  const [managerId, setManagerId] = useState<string>(preselectedManagerId || "");
  const [customEmployeeCode, setCustomEmployeeCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      UserService.getPermittedRoles()
        .then((res) => {
          setPermittedRoles(res.permitted_to_create);
          if (res.permitted_to_create.length > 0) {
            setRole(res.permitted_to_create[0]);
          }
        })
        .catch(() => {
          setError("Failed to load permitted role authorization.");
        });
      if (preselectedManagerId) {
        setManagerId(preselectedManagerId);
      }
    }
  }, [isOpen, preselectedManagerId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const payload: UserCreatePayload = {
        email: email.trim(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        role,
        password,
        department: department.trim() || undefined,
        designation: designation.trim() || undefined,
        manager_id: managerId || undefined,
        employee_code: customEmployeeCode.trim() || undefined,
      };

      const newUser = await UserService.provisionUser(payload);
      onUserCreated(newUser);
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error provisioning user node.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-p2p-navy/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-lg bg-white rounded-3xl border border-p2p-slate p-6 shadow-dock-elevated max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-p2p-slate">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-p2p-frost border border-p2p-slate text-p2p-cobalt">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-p2p-navy font-display">
                    Provision New User Node
                  </h3>
                  <p className="text-[11px] text-p2p-ink-muted">
                    Add employee to organization tree & compute materialized path
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-600">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {permittedRoles.length === 0 ? (
              <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-800">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Your active role has no authorization to provision subordinate accounts.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Jane"
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Doe"
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                    Corporate Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane.doe@p2psoftwares.com"
                    className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      Role (Permitted Matrix) *
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as Role)}
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                    >
                      {permittedRoles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      Reporting Manager
                    </label>
                    <select
                      value={managerId}
                      onChange={(e) => setManagerId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    >
                      <option value="">-- No Direct Manager (Root) --</option>
                      {existingUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.first_name} {u.last_name} ({u.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Engineering"
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="Tech Lead"
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      Temporary Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      Employee Code (Leave empty to auto-generate)
                    </label>
                    <input
                      type="text"
                      value={customEmployeeCode}
                      onChange={(e) => setCustomEmployeeCode(e.target.value.toUpperCase())}
                      placeholder="P2P-2026-XXXX"
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-3 border-t border-p2p-slate">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-1/2 py-2.5 rounded-xl text-xs font-medium text-p2p-ink-muted hover:bg-p2p-frost border border-p2p-slate"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-1/2 py-2.5 rounded-xl text-xs font-semibold bg-p2p-cobalt text-white hover:bg-p2p-cobalt-hover shadow-cobalt-glow transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? "Provisioning..." : "Provision Node"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}