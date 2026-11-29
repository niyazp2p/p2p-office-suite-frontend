import React from "react";
import { TaskStatus } from "@/types/task";

const statusStyles: Record<TaskStatus, string> = {
  TODO: "bg-slate-100 text-slate-700 border-slate-300",
  IN_PROGRESS: "bg-cyan-50 text-cyan-800 border-cyan-300",
  IN_REVIEW: "bg-blue-50 text-blue-800 border-blue-300",
  DONE: "bg-emerald-50 text-emerald-700 border-emerald-300 font-bold",
  BLOCKED: "bg-red-50 text-red-700 border-red-300",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`px-2 py-0.5 text-[10px] font-mono rounded-md border uppercase inline-block ${
        statusStyles[status] || statusStyles.TODO
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}