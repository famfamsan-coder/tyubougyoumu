"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { today } from "@/lib/utils";

type RecurrenceType = "none" | "weekly" | "monthly";

export default function CleaningRegisterPage() {
  const [locationName, setLocationName] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledDate, setScheduledDate] = useState(today());
  const [assignee, setAssignee] = useState("");
  const [recurrence, setRecurrence] = useState<RecurrenceType>("none");
  const [dayOfWeek, setDayOfWeek] = useState(1); // 月曜
  const [dayOfMonth, setDayOfMonth] = useState(1);
  const [monthsAhead, setMonthsAhead] = useState(3);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  async function generateDates(): Promise<string[]> {
    if (recurrence === "none") return [scheduledDate];

    const dates: string[] = [];
    const [startY, startM, startD] = scheduledDate.split("-").map(Number);
    const endDate = new Date(startY, startM - 1 + monthsAhead, startD);

    if (recurrence === "weekly") {
      let current = new Date(startY, startM - 1, startD);
      // 指定した曜日に合わせる
      const diff = (dayOfWeek - current.getDay() + 7) % 7;
      current.setDate(current.getDate() + diff);
      while (current <= endDate) {
        dates.push(current.toISOString().split("T")[0]);
        current.setDate(current.getDate() + 7);
      }
    } else if (recurrence === "monthly") {
      let y = startY;
      let m = startM;
      for (let i = 0; i <= monthsAhead; i++) {
        const lastDay = new Date(y, m, 0).getDate();
        const d = Math.min(dayOfMonth, lastDay);
        dates.push(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
        m++;
        if (m > 12) { m = 1; y++; }
      }
    }
    return dates;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!locationName.trim()) return;
    setSaving(true);
    setError(null);

    const dates = await generateDates();
    const records = dates.map((date) => ({
      location_name: locationName.trim(),
      description: description || null,
      scheduled_date: date,
      assignee: assignee || null,
      recurrence_type: recurrence,
      recurrence_day_of_week: recurrence === "weekly" ? dayOfWeek : null,
      recurrence_day_of_month: recurrence === "monthly" ? dayOfMonth : null,
    }));

    const { error } = await supabase.from("cleaning_tasks").insert(records);
    setSaving(false);
    if (error) {
      setError("登録に失敗しました: " + error.message);
      return;
    }
    router.push("/cleaning");
  }

  const dayNames = ["日", "月", "火", "水", "木", "金", "土"];

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600">←</button>
        <h1 className="text-xl font-bold text-slate-800">清掃スケジュール登録</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            清掃箇所名 <span className="text-red-500">*</span>
          </label>
          <input type="text" value={locationName} onChange={(e) => setLocationName(e.target.value)} required
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例: 厨房換気扇" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">清掃内容（説明）</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="清掃方法・注意点など" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">予定日</label>
          <input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} required
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">担当者</label>
          <input type="text" value={assignee} onChange={(e) => setAssignee(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="担当者名" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">繰り返し設定</label>
          <div className="flex gap-2">
            {(["none", "weekly", "monthly"] as RecurrenceType[]).map((r) => (
              <button key={r} type="button" onClick={() => setRecurrence(r)}
                className={`flex-1 text-xs py-2.5 rounded-lg border font-medium transition-all ${
                  recurrence === r ? "bg-blue-700 text-white border-blue-700" : "border-slate-300 text-slate-500 hover:border-blue-300"
                }`}>
                {r === "none" ? "なし" : r === "weekly" ? "毎週" : "毎月"}
              </button>
            ))}
          </div>

          {recurrence === "weekly" && (
            <div className="mt-3">
              <label className="text-xs text-slate-600 mb-2 block">繰り返す曜日</label>
              <div className="flex gap-1">
                {dayNames.map((d, i) => (
                  <button key={i} type="button" onClick={() => setDayOfWeek(i)}
                    className={`flex-1 py-2 text-xs rounded-lg border font-medium transition-all ${
                      dayOfWeek === i ? "bg-blue-700 text-white border-blue-700" :
                      i === 0 ? "border-red-200 text-red-500 hover:bg-red-50" :
                      i === 6 ? "border-blue-200 text-blue-500 hover:bg-blue-50" :
                      "border-slate-300 text-slate-500 hover:border-blue-300"
                    }`}>{d}</button>
                ))}
              </div>
            </div>
          )}

          {recurrence === "monthly" && (
            <div className="mt-3">
              <label className="text-xs text-slate-600 mb-1 block">毎月何日</label>
              <input type="number" min="1" max="31" value={dayOfMonth} onChange={(e) => setDayOfMonth(parseInt(e.target.value))}
                className="w-24 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <span className="text-sm text-slate-600 ml-2">日</span>
            </div>
          )}

          {recurrence !== "none" && (
            <div className="mt-3 flex items-center gap-2">
              <label className="text-xs text-slate-600">先</label>
              <select value={monthsAhead} onChange={(e) => setMonthsAhead(parseInt(e.target.value))}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value={1}>1ヶ月</option>
                <option value={2}>2ヶ月</option>
                <option value={3}>3ヶ月</option>
                <option value={6}>6ヶ月</option>
                <option value={12}>12ヶ月</option>
              </select>
              <span className="text-xs text-slate-600">先まで自動生成</span>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()}
            className="flex-1 border border-slate-300 text-slate-600 font-semibold py-3 rounded-lg hover:bg-slate-50 text-sm">
            キャンセル
          </button>
          <button type="submit" disabled={saving || !locationName.trim()}
            className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg text-sm disabled:opacity-50">
            {saving ? "登録中..." : "登録する"}
          </button>
        </div>
      </form>
    </div>
  );
}
