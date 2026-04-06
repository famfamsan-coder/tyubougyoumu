"use client";

import { OodaTask, OodaStatus } from "@/lib/types";
import { OODA_STATUS_LABELS } from "@/lib/utils";
import TaskCard from "./TaskCard";

const columns: { status: OodaStatus; color: string; bg: string }[] = [
  { status: "observe", color: "text-blue-700", bg: "bg-blue-50" },
  { status: "orient", color: "text-purple-700", bg: "bg-purple-50" },
  { status: "decide", color: "text-amber-700", bg: "bg-amber-50" },
  { status: "act", color: "text-emerald-700", bg: "bg-emerald-50" },
  { status: "completed", color: "text-slate-500", bg: "bg-slate-50" },
];

type Props = { tasks: OodaTask[] };

export default function KanbanBoard({ tasks }: Props) {
  return (
    <div className="overflow-x-auto pb-4 no-print">
      <div className="flex gap-3 min-w-max">
        {columns.map(({ status, color, bg }) => {
          const col = tasks.filter((t) => t.status === status);
          return (
            <div key={status} className={`${bg} rounded-xl p-3 w-60 shrink-0`}>
              <div className={`flex items-center justify-between mb-3`}>
                <h3 className={`text-sm font-bold ${color}`}>
                  {OODA_STATUS_LABELS[status]}
                </h3>
                <span className={`text-xs ${color} bg-white rounded-full px-2 py-0.5 border`}>
                  {col.length}
                </span>
              </div>
              <div className="space-y-2">
                {col.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
                {col.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-4">タスクなし</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
