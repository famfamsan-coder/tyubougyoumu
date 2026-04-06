"use client";

import { useEffect, useState } from "react";
import { Notice } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { today, formatDateTime, PRIORITY_LABELS } from "@/lib/utils";

export default function StickyBottomBar() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [open, setOpen] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchNotices() {
      const { data } = await supabase
        .from("notices")
        .select("*")
        .eq("display_date", today())
        .order("created_at", { ascending: false });
      if (data) setNotices(data as Notice[]);
    }
    fetchNotices();

    const channel = supabase
      .channel("notices-bottom")
      .on("postgres_changes", { event: "*", schema: "public", table: "notices" }, fetchNotices)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (notices.length === 0) return null;

  const priorityBadge = (priority: Notice["priority"]) => {
    const map = {
      urgent: "bg-red-100 text-red-700",
      important: "bg-amber-100 text-amber-700",
      normal: "bg-gray-100 text-gray-600",
    };
    return map[priority];
  };

  const typeBadge = (type: Notice["type"]) =>
    type === "preset" ? "事前登録" : "朝礼メモ";

  return (
    <div className="no-print fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        <span className="flex items-center gap-2">
          <span>📋</span>
          本日のメモ・お知らせ
          <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
            {notices.length}件
          </span>
        </span>
        <span className="text-slate-400">{open ? "▼" : "▲"}</span>
      </button>

      {open && (
        <div className="max-h-48 overflow-y-auto divide-y divide-slate-100">
          {notices.map((n) => (
            <div key={n.id} className="px-4 py-2.5 flex items-start gap-2">
              <div className="flex flex-col gap-1 shrink-0">
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${priorityBadge(n.priority)}`}>
                  {PRIORITY_LABELS[n.priority]}
                </span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                  {typeBadge(n.type)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                {n.title && (
                  <p className="text-xs font-semibold text-slate-700 truncate">{n.title}</p>
                )}
                <p className="text-sm text-slate-800 line-clamp-2">{n.content}</p>
                <p className="text-xs text-slate-400 mt-0.5">{formatDateTime(n.created_at)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
