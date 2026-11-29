"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  Shield,
  Briefcase,
  Layers,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Save,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { UserService } from "@/lib/user-service";
import { UserResponse, UserUpdatePayload } from "@/types/user";
import { RevokeSessionModal } from "@/components/auth/RevokeSessionModal";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");

  // Feedback & Modal states
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);

  useEffect(() => {
    if (user?.id) {
      setIsLoading(true);
      UserService.getUserById(user.id)
        .then((data) => {
          setProfile(data);
          setFirstName(data.first_name || "");
          setLastName(data.last_name || "");
          setDepartment(data.department || "");
          setDesignation(data.designation || "");
        })
        .catch((err) => setErrorMsg(err instanceof Error ? err.message : "Failed to load profile"))
        .finally(() => setIsLoading(false));
    }
  }, [user?.id]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSaving(true);

    try {
      const payload: UserUpdatePayload = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        department: department.trim() || undefined,
        designation: designation.trim() || undefined,
      };

      const updated = await UserService.updateUser(profile.id, payload);
      setProfile(updated);
      setSuccessMsg("Personal profile attributes updated successfully.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update profile attributes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmRevoke = async () => {
    setIsRevoking(true);
    try {
      await logout();
    } finally {
      setIsRevoking(false);
      setIsRevokeModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Account Profile & Identity
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Inspect organizational node placement, credentials, and manage active session lifecycle
          </p>
        </div>

        <button
          onClick={() => setIsRevokeModalOpen(true)}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center gap-1.5 border border-red-200 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Revoke Session (Sign Out)</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-600">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-700">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {isLoading || !profile ? (
        <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
          Resolving employee profile metadata from Render...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Left Column: Fixed Identity Badge */}
          <div className="md:col-span-1 space-y-4">
            <div className="bg-white rounded-2xl border border-p2p-slate p-5 shadow-card-modern flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-p2p-navy to-p2p-cobalt text-white flex items-center justify-center font-bold text-lg shadow-cobalt-glow border-2 border-p2p-electric/40 mb-3">
                {`${profile.first_name?.[0] || ""}${profile.last_name?.[0] || ""}`}
              </div>

              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-p2p-cobalt border border-blue-200 mb-1">
                {profile.employee_code}
              </span>

              <h3 className="text-sm font-bold text-p2p-navy font-display">
                {profile.first_name} {profile.last_name}
              </h3>

              <p className="text-xs text-p2p-ink-muted">{profile.email}</p>

              <div className="w-full mt-4 pt-4 border-t border-p2p-slate/70 space-y-2.5 text-xs text-left">
                <div className="flex items-center justify-between">
                  <span className="text-p2p-ink-muted flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-p2p-cobalt" /> Role
                  </span>
                  <span className="font-mono font-semibold text-p2p-navy">{profile.role}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-p2p-ink-muted flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-p2p-cobalt" /> Member Since
                  </span>
                  <span className="font-mono text-slate-500">
                    {new Date(profile.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Materialized Path Card */}
            <div className="bg-white rounded-2xl border border-p2p-slate p-4 shadow-card-modern">
              <span className="text-[11px] font-mono font-bold uppercase text-p2p-ink-muted flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-p2p-cobalt" /> Tree Path DAG
              </span>
              <div className="mt-2 p-2.5 rounded-xl bg-p2p-frost border border-p2p-slate text-[11px] font-mono text-p2p-navy break-all">
                {profile.path}
              </div>
            </div>
          </div>

          {/* Right Column: Editable Profile & Security Configuration */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Edit Personal Details */}
            <div className="bg-white rounded-2xl border border-p2p-slate p-6 shadow-card-modern">
              <h3 className="text-sm font-bold text-p2p-navy font-display mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-p2p-cobalt" />
                <span>Personal & Operational Attributes</span>
              </h3>

              <form onSubmit={handleProfileUpdate} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] text-p2p-ink-muted mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    />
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
                      placeholder="e.g. Engineering Leadership"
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
                      placeholder="e.g. Principal Architect"
                      className="w-full px-3 py-2 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-4 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSaving ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Session & Security Card */}
            <div className="bg-white rounded-2xl border border-p2p-slate p-6 shadow-card-modern space-y-3">
              <h3 className="text-sm font-bold text-p2p-navy font-display flex items-center gap-2">
                <Shield className="w-4 h-4 text-p2p-cobalt" />
                <span>Security & Session Revocation</span>
              </h3>
              <p className="text-xs text-p2p-ink-muted">
                Each session is issued with a unique JWT identifier (<code className="font-mono text-p2p-navy">jti</code>). Revoking your session blacklists this token identifier into Redis to invalidate replay attempts.
              </p>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-500">
                  Status: <strong>Authenticated Bearer Session</strong>
                </span>

                <button
                  onClick={() => setIsRevokeModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Revoke Session</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Custom Designed Session Revocation Dialog */}
      <RevokeSessionModal
        isOpen={isRevokeModalOpen}
        isSubmitting={isRevoking}
        onClose={() => setIsRevokeModalOpen(false)}
        onConfirm={handleConfirmRevoke}
      />
    </div>
  );
}