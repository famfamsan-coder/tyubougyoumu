"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CleaningTask, CleaningStatus } from "@/lib/types";
import Link from "next/link";
import { getDaysInMonth } from "@/lib/utils";

const statusColors: Record<CleaningStatus, string> = {
  pending: "bg-slate-300",
  completed: "bg-emerald-500",
  incomplete: "bg-red-500",
  carried_over: "bg-yellow-400",
};

const statusLabels: Record<CleaningStatus, string> = {
  pending: "未実施",
  completed: "完了",
  incomplete: "未完了",
  carried_over: "持ち越し",
};

export default function CleaningPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [tasks, setTasks] = useState<CleaningTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [carriedOverDate, setCarriedOverDate] = useState("");
  const supabase = createClient();

  const daysInMonth = getDaysInMonth(year, month);
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;

  useEffect(() => {
    async function fetchTasks() {
      setLoading(true);
      const start = `${monthStr}-01`;
      const end = `${monthStr}-${String(daysInMonth).padStart(2, "0")}`;
      const { data } = await supabase
        .from("cleaning_tasks")
        .select("*")
        .gte("scheduled_date", start)
        .lte("scheduled_date", end)
        .order("scheduled_date");
      setTasks((data as CleaningTask[]) ?? []);
      setLoading(false);
    }
    fetchTasks();
  }, [year, month]);

  async function updateStatus(id: string, status: CleaningStatus, carriedTo?: string) {
    setUpdatingId(id);
    const update: Partial<CleaningTask> = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (status === "completed") update.completed_at = new Date().toISOString();
    if (status === "carried_over" && carriedTo) update.carried_over_to = carriedTo;
    await supabase.from("cleaning_tasks").update(update).eq("id", id);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...update } : t)));
    setUpdatingId(null);
    setCarriedOverDate("");
  }

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12); }
    else setMonth(m => m - 1);
    setSelectedDate(null);
  };
  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1); }
    else setMonth(m => m + 1);
    setSelectedDate(null);
  };

  const tasksByDate = tasks.reduce<Record<string, CleaningTask[]>>((acc, t) => {
    acc[t.scheduled_date] = [...(acc[t.scheduled_date] ?? []), t];
    return acc;
  }, {});

  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const selectedTasks = selectedDate ? (tasksByDate[selectedDate] ?? []) : [];

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between no-print">
        <h1 className="text-xl font-bold text-slate-800">清掃リスト</h1>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="text-sm border border-slate-300 text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-50">🖨️</button>
          <Link href="/cleaning/register" className="bg-blue-700 text-white text-sm px-4 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors">
            + 登録
          </Link>
        </div>
      </div>

      {/* 月ナビゲーション */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-4 py-3 no-print">
        <button onClick={prevMonth} className="text-slate-500 hover:text-slate-700 px-2 py-1">◀</button>
        <span className="font-bold text-slate-800">{year}年{month}月</span>
        <button onClick={nextMonth} className="text-slate-500 hover:text-slate-700 px-2 py-1">▶</button>
      </div>

      {/* 凡例 */}
      <div className="flex flex-wrap gap-3 text-xs no-print">
        {(Object.entries(statusLabels) as [CleaningStatus, string][]).map(([s, l]) => (
          <div key={s} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-full ${statusColors[s]}`} />
            <span className="text-slate-600">{l}</span>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">読み込み中...</div>
      ) : (
        <>
          {/* カレンダーグリッド */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3 overflow-hidden">
            <div className="grid grid-cols-7 mb-2">
              {["日","月","火","水","木","金","土"].map((d, i) => (
                <div key={d} className={`text-center text-xs font-semibold py-1 ${i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : "text-slate-500"}`}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfWeek }, (_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {days.map((day) => {
                const dateStr = `${monthStr}-${String(day).padStart(2, "0")}`;
                const dayTasks = tasksByDate[dateStr] ?? [];
                const isSelected = selectedDate === dateStr;
                const isToday = dateStr === new Date().toISOString().split("T")[0];
                const dayOfWeek = new Date(dateStr).getDay();
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                    className={`rounded-lg p-1 min-h-14 flex flex-col items-center transition-colors ${
                      isSelected ? "bg-blue-100 ring-2 ring-blue-500" : "hover:bg-slate-50"
                    }`}
                  >
                    <span className={`text-xs font-semibold mb-1 ${
                      isToday ? "bg-blue-700 text-white rounded-full w-5 h-5 flex items-center justify-center" :
                      dayOfWeek === 0 ? "text-red-500" : dayOfWeek === 6 ? "text-blue-500" : "text-slate-700"
                    }`}>{day}</span>
                    <div className="flex flex-wrap gap-0.5 justify-center">
                      {dayTasks.slice(0, 4).map((t) => (
                        <span key={t.id} className={`w-2 h-2 rounded-full ${statusColors[t.status]}`} />
                      ))}
                      {dayTasks.length > 4 && <span className="text-xs text-slate-400">+{dayTasks.length - 4}</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 選択日のタスク */}
          {selectedDate && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-700 mb-3">{selectedDate} の清掃タスク</h3>
              {selectedTasks.length === 0 ? (
                <p className="text-sm text-slate-400">清掃タスクなし</p>
              ) : (
                <div className="space-y-3">
                  {selectedTasks.map((task) => (
                    <div key={task.id} className="border border-slate-100 rounded-xl p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{task.location_name}</p>
                          {task.description && <p className="text-xs text-slate-500 mt-0.5">{task.description}</p>}
                          {task.assignee && <p className="text-xs text-slate-500">担当: {task.assignee}</p>}
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full text-white font-medium shrink-0 ${statusColors[task.status]}`}>
                          {statusLabels[task.status]}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <button onClick={() => updateStatus(task.id, "completed")} disabled={updatingId === task.id || task.status === "completed"}
                          className="text-xs bg-emerald-500 text-white px-3 py-1.5 rounded-lg disabled:opacity-40 hover:bg-emerald-600">
                          ✓ 完了
                        </button>
                        <button onClick={() => updateStatus(task.id, "incomplete")} disabled={updatingId === task.id || task.status === "incomplete"}
                          className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg disabled:opacity-40 hover:bg-red-600">
                          ✗ 未完了
                        </button>
                        <div className="flex items-center gap-1">
                          <button onClick={() => { if (carriedOverDate) updateStatus(task.id, "carried_over", carriedOverDate); }}
                            disabled={updatingId === task.id || !carriedOverDate}
                            className="text-xs bg-yellow-400 text-white px-3 py-1.5 rounded-lg disabled:opacity-40 hover:bg-yellow-500">
                            持ち越し
                          </button>
                          <input type="date" value={carriedOverDate} onChange={(e) => setCarriedOverDate(e.target.value)}
                            className="text-xs border border-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-yellow-400" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
