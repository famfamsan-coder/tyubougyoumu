"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { today } from "@/lib/utils";

type Priority = "normal" | "important" | "urgent";

export default function QuickMemoInput() {
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    const { error } = await supabase.from("notices").insert({
      type: "memo",
      content: content.trim(),
      priority,
      display_date: today(),
    });
    setLoading(false);
    if (!error) {
      setContent("");
      setPriority("normal");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    }
  }

  const priorityConfig = {
    normal: { label: "通常", class: "bg-gray-100 text-gray-700 border-gray-200" },
    important: { label: "重要", class: "bg-amber-100 text-amber-700 border-amber-200" },
    urgent: { label: "緊急", class: "bg-red-100 text-red-700 border-red-200" },
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
        <span>📝</span>
        朝礼メモ入力
      </h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="本日の連絡事項・引き継ぎ事項を入力..."
          rows={3}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-500">重要度:</span>
          {(["normal", "important", "urgent"] as Priority[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriority(p)}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${
                priority === p
                  ? priorityConfig[p].class + " ring-2 ring-offset-1 ring-current"
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
              }`}
            >
              {priorityConfig[p].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="flex-1 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "送信中..." : "送信"}
          </button>
          {success && (
            <span className="text-emerald-600 text-sm font-medium">✓ 送信しました</span>
          )}
        </div>
      </form>
    </div>
  );
}
