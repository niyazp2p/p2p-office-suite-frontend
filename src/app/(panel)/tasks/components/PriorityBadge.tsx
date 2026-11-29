import React from "react";
import { Priority } from "@/types/task";

const priorityStyles: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-700 border-slate-300",
  MEDIUM: "bg-blue-50 text-blue-700 border-blue-200",
  HIGH: "bg-amber-50 text-amber-700 border-amber-300",
  URGENT: "bg-red-50 text-red-600 border-red-300 font-bold",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={`px-2 py-0.5 text-[10px] font-mono rounded-md border uppercase inline-block ${
        priorityStyles[priority] || priorityStyles.MEDIUM
      }`}
    >
      {priority}
    </span>
  );
}