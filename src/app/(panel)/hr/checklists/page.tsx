"use client";

import React, { useState, useEffect, useCallback } from "react";
import { CheckSquare, ListChecks, Plus, RefreshCw, CheckCircle2, Clock } from "lucide-react";
import { ChecklistStepResponse, ChecklistType } from "@/types/hr";
import { UserResponse } from "@/types/user";
import { HRService } from "@/lib/hr-service";
import { UserService } from "@/lib/user-service";
import { useAuth } from "@/context/AuthContext";
import { AssignChecklistModal } from "../components/AssignChecklistModal";

export default function ChecklistsPage() {
  const { user } = useAuth();
  const [selectedType, setSelectedType] = useState<ChecklistType>("ONBOARDING");
  const [employees, setEmployees] = useState<UserResponse[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [steps, setSteps] = useState<ChecklistStepResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isHRorAdmin = user?.role && ["SUPERADMIN", "ADMIN", "HR"].includes(user.role);

  // Load employee directory for HR / Admins
  useEffect(() => {
    if (user?.id) {
      if (isHRorAdmin) {
        UserService.listUsers({ limit: 100 })
          .then((res: UserResponse[]) => {
            setEmployees(res);
            setSelectedUserId(res[0]?.id || user.id);
          })
          .catch(() => setSelectedUserId(user.id));
      } else {
        setSelectedUserId(user.id);
      }
    }
  }, [user?.id, isHRorAdmin]);

  const fetchChecklists = useCallback(async () => {
    if (!selectedUserId) return;
    setIsLoading(true);
    try {
      const data = await HRService.getUserChecklists(selectedUserId, selectedType);
      setSteps(data);
    } catch (err: unknown) {
      console.error("Checklist load error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedUserId, selectedType]);

  useEffect(() => {
    fetchChecklists();
  }, [fetchChecklists]);

  const handleToggleStep = async (stepId: string, currentCompleted: boolean) => {
    try {
      await HRService.updateChecklistStep(selectedUserId, stepId, {
        is_completed: !currentCompleted,
      });
      fetchChecklists();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to toggle step completion");
    }
  };

  const completedCount = steps.filter((s) => s.is_completed).length;
  const progressPercent = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Onboarding & Offboarding Lifecycle
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Step-by-step milestone checklists ensuring regulatory, IT, and security compliance
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchChecklists()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>

          {isHRorAdmin && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Assign Template</span>
            </button>
          )}
        </div>
      </div>

      {/* Toolbar: Scope & Employee Selector */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-p2p-frost p-1 rounded-xl border border-p2p-slate">
          {(["ONBOARDING", "OFFBOARDING"] as ChecklistType[]).map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                selectedType === t
                  ? "bg-p2p-cobalt text-white shadow-xs"
                  : "text-p2p-ink-muted hover:text-p2p-navy"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {isHRorAdmin && employees.length > 0 && (
          <div className="w-full sm:w-72">
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric outline-none"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.first_name} {e.last_name} ({e.employee_code})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Progress Metric Card */}
      <div className="bg-white rounded-2xl border border-p2p-slate p-5 shadow-card-modern flex items-center justify-between">
        <div>
          <span className="text-[11px] font-mono uppercase text-p2p-ink-muted block">
            Milestone Progression
          </span>
          <h3 className="text-xl font-bold text-p2p-navy font-display mt-0.5">
            {completedCount} of {steps.length} Steps Completed ({progressPercent}%)
          </h3>
        </div>

        <div className="w-36 h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
          <div
            className="h-full bg-gradient-to-r from-p2p-cobalt to-p2p-electric transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Checklists Ledger */}
      <div className="bg-white rounded-2xl border border-p2p-slate overflow-hidden shadow-card-modern">
        {isLoading ? (
          <div className="text-center py-16 text-xs text-p2p-ink-muted font-mono">
            Loading checklist steps from Backend...
          </div>
        ) : steps.length === 0 ? (
          <div className="text-center py-16 text-xs text-p2p-ink-muted">
            No {selectedType.toLowerCase()} checklist milestones assigned to this employee.
          </div>
        ) : (
          <div className="divide-y divide-p2p-slate">
            {steps.map((step) => (
              <div
                key={step.id}
                onClick={() => handleToggleStep(step.id, step.is_completed)}
                className="p-4 flex items-center justify-between gap-4 hover:bg-p2p-frost/60 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={step.is_completed}
                    onChange={() => {}}
                    className="w-4 h-4 rounded text-p2p-cobalt border-slate-300 focus:ring-p2p-electric cursor-pointer"
                  />
                  <div>
                    <h4
                      className={`text-xs font-semibold ${
                        step.is_completed ? "text-slate-400 line-through" : "text-p2p-navy"
                      }`}
                    >
                      {step.task_title}
                    </h4>
                    {step.description && (
                      <p className="text-[11px] text-p2p-ink-muted mt-0.5">{step.description}</p>
                    )}
                  </div>
                </div>

                <div className="text-right font-mono text-[10px] text-slate-500">
                  {step.is_completed && step.completed_at ? (
                    <span className="flex items-center gap-1 text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" /> Done
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-slate-400">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AssignChecklistModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchChecklists()}
        users={employees}
        selectedUserId={selectedUserId}
      />
    </div>
  );
}