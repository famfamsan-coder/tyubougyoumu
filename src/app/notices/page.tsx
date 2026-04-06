"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Notice } from "@/lib/types";
import { today, formatDateTime, PRIORITY_LABELS } from "@/lib/utils";

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [selectedDate, setSelectedDate] = useState(today());
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchNotices() {
      setLoading(true);
      const { data } = await supabase
        .from("notices")
        .select("*")
        .eq("display_date", selectedDate)
        .order("created_at", { ascending: false });
      setNotices((data as Notice[]) ?? []);
      setLoading(false);
    }
    fetchNotices();
  }, [selectedDate]);

  async function deleteNotice(id: string) {
    if (!confirm("このメモを削除しますか？")) return;
    await supabase.from("notices").delete().eq("id", id);
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }

  const priorityStyle = {
    urgent: "bg-red-50 border-red-200",
    important: "bg-amber-50 border-amber-200",
    normal: "bg-white border-slate-200",
  };
  const priorityBadgeStyle = {
    urgent: "bg-red-600 text-white",
    important: "bg-amber-500 text-white",
    normal: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">お知らせ・メモ</h1>
        <Link
          href="/notices/register"
          className="bg-blue-700 text-white text-sm px-4 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors no-print"
        >
          + 事前登録
        </Link>
      </div>

      <div className="flex items-center gap-3 no-print">
        <label className="text-sm text-slate-600 font-medium">表示日:</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => setSelectedDate(today())}
          className="text-sm text-blue-600 hover:underline"
        >
          今日
        </button>
      </div>

      {/* 印刷ヘッダー */}
      <div className="print-only mb-4">
        <h2 className="text-lg font-bold">お知らせ・メモ一覧</h2>
        <p className="text-sm">{selectedDate}</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">読み込み中...</div>
      ) : notices.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <p>この日のメモ・お知らせはありません</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border p-4 ${priorityStyle[n.priority]}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${priorityBadgeStyle[n.priority]}`}>
                    {PRIORITY_LABELS[n.priority]}
                  </span>
                  <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                    {n.type === "preset" ? "事前登録" : "朝礼メモ"}
                  </span>
                </div>
                <button
                  onClick={() => deleteNotice(n.id)}
                  className="text-slate-300 hover:text-red-400 text-sm no-print shrink-0"
                  title="削除"
                >
                  🗑️
                </button>
              </div>
              {n.title && (
                <p className="text-sm font-semibold text-slate-800 mt-2">{n.title}</p>
              )}
              <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">{n.content}</p>
              <p className="text-xs text-slate-400 mt-2">{formatDateTime(n.created_at)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="no-print pt-4">
        <button
          onClick={() => window.print()}
          className="text-sm text-slate-500 border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors"
        >
          🖨️ 印刷
        </button>
      </div>
    </div>
  );
}
