"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { SelfCheck, SanitationCheck, TemperatureCheck } from "@/lib/types";
import { currentYearMonth, getDaysInMonth } from "@/lib/utils";

export default function ChecklistHistoryPage() {
  const [yearMonth, setYearMonth] = useState(currentYearMonth());
  const [selfChecks, setSelfChecks] = useState<SelfCheck[]>([]);
  const [sanitChecks, setSanitChecks] = useState<SanitationCheck[]>([]);
  const [tempChecks, setTempChecks] = useState<TemperatureCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [storeName, setStoreName] = useState("");
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [year, month] = yearMonth.split("-");
      const start = `${year}-${month}-01`;
      const daysInMonth = getDaysInMonth(Number(year), Number(month));
      const end = `${year}-${month}-${String(daysInMonth).padStart(2, "0")}`;

      const [selfRes, sanitRes, tempRes, settingsRes] = await Promise.all([
        supabase.from("self_checks").select("*").gte("check_date", start).lte("check_date", end).order("check_date"),
        supabase.from("sanitation_checks").select("*").gte("check_date", start).lte("check_date", end).order("check_date"),
        supabase.from("temperature_checks").select("*").gte("check_date", start).lte("check_date", end).order("check_date"),
        supabase.from("settings").select("store_name").single(),
      ]);

      setSelfChecks((selfRes.data as SelfCheck[]) ?? []);
      setSanitChecks((sanitRes.data as SanitationCheck[]) ?? []);
      setTempChecks((tempRes.data as TemperatureCheck[]) ?? []);
      setStoreName(settingsRes.data?.store_name ?? "");
      setLoading(false);
    }
    fetchData();
  }, [yearMonth]);

  const [year, month] = yearMonth.split("-");
  const daysInMonth = getDaysInMonth(Number(year), Number(month));
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const d = i + 1;
    return `${year}-${month}-${String(d).padStart(2, "0")}`;
  });

  const selfByDate = Object.fromEntries(selfChecks.map((c) => [c.check_date, c]));
  const sanitByDate = Object.fromEntries(sanitChecks.map((c) => [c.check_date, c]));
  const tempByDate = Object.fromEntries(tempChecks.map((c) => [c.check_date, c]));

  const dot = (done: boolean) => (
    <span className={`inline-block w-5 h-5 rounded-full text-xs flex items-center justify-center text-white font-bold ${done ? "bg-emerald-500" : "bg-slate-200 text-slate-400"}`}>
      {done ? "✓" : "—"}
    </span>
  );

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between no-print">
        <h1 className="text-xl font-bold text-slate-800">チェックリスト履歴</h1>
        <div className="flex items-center gap-2">
          <input type="month" value={yearMonth} onChange={(e) => setYearMonth(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button onClick={() => window.print()} className="text-sm border border-slate-300 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-50">
            🖨️ 印刷
          </button>
        </div>
      </div>

      {/* 印刷ヘッダー */}
      <div className="print-only mb-6">
        <h2 className="text-2xl font-bold text-center">{storeName} チェックリスト記録</h2>
        <p className="text-center text-lg">{year}年{month}月</p>
        <p className="text-center text-sm mt-1">作成日: {new Date().toLocaleDateString("ja-JP")}</p>
        <hr className="mt-3" />
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">読み込み中...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="text-left px-3 py-2 border border-slate-200 text-xs font-semibold text-slate-600 w-20">日付</th>
                <th className="text-center px-2 py-2 border border-slate-200 text-xs font-semibold text-slate-600">自己チェック</th>
                <th className="text-center px-2 py-2 border border-slate-200 text-xs font-semibold text-slate-600">体温</th>
                <th className="text-center px-2 py-2 border border-slate-200 text-xs font-semibold text-slate-600">洗浄消毒</th>
                <th className="text-center px-2 py-2 border border-slate-200 text-xs font-semibold text-slate-600">冷蔵1</th>
                <th className="text-center px-2 py-2 border border-slate-200 text-xs font-semibold text-slate-600">冷蔵2</th>
                <th className="text-center px-2 py-2 border border-slate-200 text-xs font-semibold text-slate-600">冷凍1</th>
                <th className="text-center px-2 py-2 border border-slate-200 text-xs font-semibold text-slate-600">冷凍2</th>
                <th className="text-center px-2 py-2 border border-slate-200 text-xs font-semibold text-slate-600 text-red-600">異常</th>
              </tr>
            </thead>
            <tbody>
              {days.map((dateStr) => {
                const self = selfByDate[dateStr];
                const sanit = sanitByDate[dateStr];
                const temp = tempByDate[dateStr];
                const dayNum = parseInt(dateStr.split("-")[2]);
                const dayOfWeek = new Date(dateStr).getDay();
                const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                return (
                  <tr key={dateStr} className={isWeekend ? "bg-slate-50" : "bg-white"}>
                    <td className="px-3 py-2 border border-slate-200 text-xs text-slate-600 font-medium">
                      {dayNum}日（{["日","月","火","水","木","金","土"][dayOfWeek]}）
                    </td>
                    <td className="px-2 py-2 border border-slate-200 text-center">{dot(!!self)}</td>
                    <td className="px-2 py-2 border border-slate-200 text-center text-xs">
                      {self?.temperature != null ? `${self.temperature}℃` : "—"}
                    </td>
                    <td className="px-2 py-2 border border-slate-200 text-center">{dot(!!sanit)}</td>
                    <td className="px-2 py-2 border border-slate-200 text-center text-xs">
                      {temp?.fridge_1_temp != null ? `${temp.fridge_1_temp}℃` : "—"}
                    </td>
                    <td className="px-2 py-2 border border-slate-200 text-center text-xs">
                      {temp?.fridge_2_temp != null ? `${temp.fridge_2_temp}℃` : "—"}
                    </td>
                    <td className="px-2 py-2 border border-slate-200 text-center text-xs">
                      {temp?.freezer_1_temp != null ? `${temp.freezer_1_temp}℃` : "—"}
                    </td>
                    <td className="px-2 py-2 border border-slate-200 text-center text-xs">
                      {temp?.freezer_2_temp != null ? `${temp.freezer_2_temp}℃` : "—"}
                    </td>
                    <td className="px-2 py-2 border border-slate-200 text-center text-xs">
                      {temp?.has_abnormality ? <span className="text-red-600 font-bold">!</span> : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
