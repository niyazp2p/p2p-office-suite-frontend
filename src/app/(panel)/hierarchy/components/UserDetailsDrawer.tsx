"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, Mail, Calendar, Key, Trash2, GitFork, CheckCircle, XCircle } from "lucide-react";
import { UserResponse } from "@/types/user";
import { UserService } from "@/lib/user-service";

interface UserDetailsDrawerProps {
  user: UserResponse | null;
  onClose: () => void;
  onOpenTransfer: (u: UserResponse) => void;
  onDeactivateSuccess: () => void;
}

export function UserDetailsDrawer({
  user,
  onClose,
  onOpenTransfer,
  onDeactivateSuccess,
}: UserDetailsDrawerProps) {
  const [overridePassword, setOverridePassword] = useState("");
  const [overrideStatus, setOverrideStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) return null;

  const handleAdminReset = async () => {
    if (!overridePassword || overridePassword.length < 8) {
      setOverrideStatus("Password must be at least 8 chars.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await UserService.adminResetPassword(user.id, overridePassword);
      setOverrideStatus(res.detail);
      setOverridePassword("");
    } catch (err: unknown) {
      setOverrideStatus(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    if (!confirm(`Are you sure you want to deactivate ${user.first_name} ${user.last_name}?`)) return;
    try {
      await UserService.deactivateUser(user.id);
      onDeactivateSuccess();
      onClose();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Deactivation failed.");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-p2p-navy/30 backdrop-blur-xs">
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full max-w-md bg-white h-full shadow-2xl border-l border-p2p-slate flex flex-col p-6 overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-p2p-slate">
            <div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-p2p-frost text-p2p-ink-muted border border-p2p-slate">
                {user.employee_code}
              </span>
              <h2 className="text-lg font-bold text-p2p-navy mt-1 font-display">
                {user.first_name} {user.last_name}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-p2p-frost"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Core Info */}
          <div className="py-4 space-y-3 text-xs border-b border-p2p-slate">
            <div className="flex items-center justify-between">
              <span className="text-p2p-ink-muted flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-p2p-cobalt" />
                Role
              </span>
              <span className="font-mono font-semibold text-p2p-navy">{user.role}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-p2p-ink-muted flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-p2p-cobalt" />
                Email
              </span>
              <span className="font-mono text-p2p-navy">{user.email}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-p2p-ink-muted">Department</span>
              <span className="font-medium text-p2p-navy">{user.department || "Unassigned"}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-p2p-ink-muted">Designation</span>
              <span className="font-medium text-p2p-navy">{user.designation || "Staff"}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-p2p-ink-muted">Account Status</span>
              {user.is_active ? (
                <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <CheckCircle className="w-3.5 h-3.5" /> Active
                </span>
              ) : (
                <span className="flex items-center gap-1 text-red-500 font-semibold">
                  <XCircle className="w-3.5 h-3.5" /> Deactivated
                </span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-p2p-ink-muted flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Member Since
              </span>
              <span className="font-mono text-slate-500">
                {new Date(user.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Materialized Path Inspection */}
          <div className="py-4 border-b border-p2p-slate">
            <span className="text-[11px] font-mono font-semibold text-p2p-ink-muted uppercase">
              Materialized Path DAG
            </span>
            <div className="mt-1.5 p-2.5 rounded-xl bg-p2p-frost border border-p2p-slate text-[11px] font-mono text-p2p-navy break-all">
              {user.path}
            </div>
          </div>

          {/* Admin Override Password Section */}
          <div className="py-4 border-b border-p2p-slate">
            <span className="text-[11px] font-mono font-semibold text-p2p-ink-muted uppercase flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-p2p-cobalt" />
              Admin Password Override
            </span>
            <div className="mt-2 flex gap-2">
              <input
                type="password"
                placeholder="New password (min 8)"
                value={overridePassword}
                onChange={(e) => setOverridePassword(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-p2p-slate bg-p2p-frost focus:border-p2p-electric outline-none"
              />
              <button
                onClick={handleAdminReset}
                disabled={isSubmitting}
                className="px-3 py-1.5 rounded-xl bg-p2p-navy hover:bg-p2p-navy-surface text-white text-xs font-semibold whitespace-nowrap disabled:opacity-50"
              >
                Reset
              </button>
            </div>
            {overrideStatus && (
              <p className="mt-1 text-[11px] text-p2p-cobalt font-mono">{overrideStatus}</p>
            )}
          </div>

          {/* Actions */}
          <div className="mt-auto pt-6 flex flex-col gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenTransfer(user);
              }}
              className="w-full py-2.5 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-navy text-xs font-semibold flex items-center justify-center gap-2 transition-colors hover:bg-p2p-frost"
            >
              <GitFork className="w-4 h-4 text-p2p-cobalt" />
              <span>Transfer to New Manager</span>
            </button>

            {user.is_active && (
              <button
                onClick={handleDeactivate}
                className="w-full py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center justify-center gap-2 border border-red-200 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Soft Deactivate Account</span>
              </button>
            )}
          </div>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}