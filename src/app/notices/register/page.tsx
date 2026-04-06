"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { today } from "@/lib/utils";

type Priority = "normal" | "important" | "urgent";

export default function RegisterNoticePage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [displayDate, setDisplayDate] = useState(today());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase.from("notices").insert({
      type: "preset",
      title: title.trim() || null,
      content: content.trim(),
      priority,
      display_date: displayDate,
    });
    setLoading(false);
    if (error) {
      setError("登録に失敗しました: " + error.message);
      return;
    }
    router.push("/notices");
  }

  const priorityConfig = {
    normal: { label: "通常", class: "bg-gray-100 text-gray-700 border-gray-200" },
    important: { label: "⚠️ 重要", class: "bg-amber-100 text-amber-700 border-amber-200" },
    urgent: { label: "🚨 緊急", class: "bg-red-100 text-red-700 border-red-200" },
  };

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600">
          ←
        </button>
        <h1 className="text-xl font-bold text-slate-800">事前登録お知らせ作成</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            タイトル <span className="text-slate-400 text-xs">（任意）</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例: 食材入荷のお知らせ"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            本文 <span className="text-red-500">*</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={4}
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="お知らせの内容を入力..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">表示日</label>
          <input
            type="date"
            value={displayDate}
            onChange={(e) => setDisplayDate(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">重要度</label>
          <div className="flex gap-2">
            {(["normal", "important", "urgent"] as Priority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`flex-1 text-sm px-3 py-2.5 rounded-lg border font-medium transition-all ${
                  priority === p
                    ? priorityConfig[p].class + " ring-2 ring-offset-1 ring-current"
                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                }`}
              >
                {priorityConfig[p].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 border border-slate-300 text-slate-600 font-semibold py-3 rounded-lg hover:bg-slate-50 transition-colors text-sm"
          >
            キャンセル
          </button>
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "登録中..." : "登録する"}
          </button>
        </div>
      </form>
    </div>
  );
}
