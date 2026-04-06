"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { OodaTask } from "@/lib/types";
import { OODA_STATUS_LABELS, OODA_CATEGORY_LABELS, currentYearMonth } from "@/lib/utils";

export default function OodaReportPage() {
  const [yearMonth, setYearMonth] = useState(currentYearMonth());
  const [tasks, setTasks] = useState<OodaTask[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchTasks() {
      setLoading(true);
      const [year, month] = yearMonth.split("-");
      const start = `${year}-${month}-01`;
      const endDate = new Date(Number(year), Number(month), 0);
      const end = `${year}-${month}-${String(endDate.getDate()).padStart(2, "0")}`;
      const { data } = await supabase
        .from("ooda_tasks")
        .select("*")
        .gte("created_at", start)
        .lte("created_at", end + "T23:59:59")
        .order("created_at", { ascending: true });
      setTasks((data as OodaTask[]) ?? []);
      setLoading(false);
    }
    fetchTasks();
  }, [yearMonth]);

  const statusCount = tasks.reduce<Record<string, number>>((acc, t) => {
    acc[t.status] = (acc[t.status] ?? 0) + 1;
    return acc;
  }, {});

  const categoryCount = tasks.reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between no-print">
        <h1 className="text-xl font-bold text-slate-800">OODA月次レポート</h1>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={yearMonth}
            onChange={(e) => setYearMonth(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => window.print()}
            className="text-sm border border-slate-300 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-50"
          >
            🖨️
          </button>
        </div>
      </div>

      <div className="print-only mb-4">
        <h2 className="text-xl font-bold">OODAループ 月次レポート — {yearMonth}</h2>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">読み込み中...</div>
      ) : (
        <>
          {/* 集計 */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500 mb-3">ステータス別</p>
              <div className="space-y-2">
                {Object.entries(OODA_STATUS_LABELS).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm">
                    <span className="text-slate-600">{v}</span>
                    <span className="font-bold text-slate-800">{statusCount[k] ?? 0}件</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500 mb-3">カテゴリ別</p>
              <div className="space-y-2">
                {Object.entries(OODA_CATEGORY_LABELS).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm">
                    <span className="text-slate-600">{v}</span>
                    <span className="font-bold text-slate-800">{categoryCount[k] ?? 0}件</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* タスク一覧 */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-700">タスク一覧（{tasks.length}件）</h3>
            </div>
            {tasks.length === 0 ? (
              <p className="text-center text-slate-400 py-8 text-sm">この月のタスクはありません</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {tasks.map((t) => (
                  <div key={t.id} className="px-4 py-3 flex items-start gap-3">
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded shrink-0 mt-0.5">
                      {OODA_STATUS_LABELS[t.status]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-800 truncate">{t.observe_content}</p>
                      <p className="text-xs text-slate-400">{OODA_CATEGORY_LABELS[t.category]}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
