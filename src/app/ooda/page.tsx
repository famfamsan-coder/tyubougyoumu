"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { OodaTask, OodaCategory } from "@/lib/types";
import KanbanBoard from "@/components/ooda/KanbanBoard";
import { OODA_CATEGORY_LABELS } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function OodaPage() {
  const [tasks, setTasks] = useState<OodaTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState<OodaCategory>("other");
  const [submitting, setSubmitting] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function fetchTasks() {
      const { data } = await supabase
        .from("ooda_tasks")
        .select("*")
        .neq("status", "reloop")
        .order("created_at", { ascending: false });
      setTasks((data as OodaTask[]) ?? []);
      setLoading(false);
    }
    fetchTasks();
  }, []);

  async function handleCreate() {
    if (!newContent.trim()) return;
    setSubmitting(true);
    const { data, error } = await supabase
      .from("ooda_tasks")
      .insert({ observe_content: newContent.trim(), category: newCategory })
      .select()
      .single();
    setSubmitting(false);
    if (!error && data) {
      setShowModal(false);
      setNewContent("");
      setNewCategory("other");
      router.push(`/ooda/${data.id}`);
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">OODAループ</h1>
        <div className="flex gap-2">
          <Link
            href="/ooda/report"
            className="text-sm border border-slate-300 text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
          >
            📊 月次レポート
          </Link>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-700 text-white text-sm px-4 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors"
          >
            + 新しい気づき
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">読み込み中...</div>
      ) : (
        <KanbanBoard tasks={tasks} />
      )}

      {/* 新規作成モーダル */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4">
            <h2 className="text-lg font-bold text-slate-800">新しい気づき（Observe）</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                観察した内容 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={4}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="気づいたこと・問題点を具体的に記入..."
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">カテゴリ</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as OodaCategory)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Object.entries(OODA_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setShowModal(false); setNewContent(""); }}
                className="flex-1 border border-slate-300 text-slate-600 font-semibold py-3 rounded-lg hover:bg-slate-50 text-sm"
              >
                キャンセル
              </button>
              <button
                onClick={handleCreate}
                disabled={submitting || !newContent.trim()}
                className="flex-1 bg-blue-700 text-white font-semibold py-3 rounded-lg hover:bg-blue-800 text-sm disabled:opacity-50"
              >
                {submitting ? "作成中..." : "タスクを作成"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
