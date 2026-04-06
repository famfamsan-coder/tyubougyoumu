"use client";

import { useEffect, useState } from "react";
import { Notice } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { today } from "@/lib/utils";

export default function StickyTopBar() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    const stored = localStorage.getItem("dismissed_notices");
    if (stored) {
      try {
        setDismissed(new Set(JSON.parse(stored)));
      } catch {}
    }
  }, []);

  useEffect(() => {
    async function fetchNotices() {
      const { data } = await supabase
        .from("notices")
        .select("*")
        .eq("display_date", today())
        .in("priority", ["urgent", "important"])
        .order("created_at", { ascending: false });
      if (data) setNotices(data as Notice[]);
    }
    fetchNotices();

    const channel = supabase
      .channel("notices-top")
      .on("postgres_changes", { event: "*", schema: "public", table: "notices" }, fetchNotices)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const visible = notices.filter((n) => !dismissed.has(n.id));

  useEffect(() => {
    if (visible.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((i) => (i + 1) % visible.length);
      }, 4000);
      return () => clearInterval(timer);
    }
  }, [visible.length]);

  function dismiss(id: string) {
    const next = new Set(dismissed);
    next.add(id);
    setDismissed(next);
    localStorage.setItem("dismissed_notices", JSON.stringify([...next]));
    setCurrentIndex(0);
  }

  if (visible.length === 0) return null;

  const notice = visible[currentIndex % visible.length];
  const isUrgent = notice.priority === "urgent";

  return (
    <div
      className={`no-print sticky top-0 z-50 flex items-center justify-between px-4 py-2 text-white text-sm font-medium shadow-md ${
        isUrgent ? "bg-red-600" : "bg-amber-500"
      }`}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="shrink-0">{isUrgent ? "🚨" : "⚠️"}</span>
        <span className="truncate">
          {notice.title ? `【${notice.title}】` : ""}
          {notice.content}
        </span>
        {visible.length > 1 && (
          <span className="shrink-0 text-xs opacity-75">
            {(currentIndex % visible.length) + 1}/{visible.length}
          </span>
        )}
      </div>
      <button
        onClick={() => dismiss(notice.id)}
        className="shrink-0 ml-3 text-white/80 hover:text-white text-lg leading-none"
        aria-label="閉じる"
      >
        ×
      </button>
    </div>
  );
}
