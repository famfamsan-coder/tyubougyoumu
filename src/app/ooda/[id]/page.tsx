"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { OodaTask, OodaUrgency, OodaEvaluation } from "@/lib/types";
import { useRouter, useParams } from "next/navigation";
import { OODA_CATEGORY_LABELS, OODA_STATUS_LABELS, formatDateTime } from "@/lib/utils";

const phases = ["observe", "orient", "decide", "act"] as const;
type Phase = typeof phases[number];

const phaseColors: Record<string, string> = {
  observe: "bg-blue-600",
  orient: "bg-purple-600",
  decide: "bg-amber-500",
  act: "bg-emerald-600",
  completed: "bg-slate-400",
};

export default function OodaDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [task, setTask] = useState<OodaTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  // Orient fields
  const [orientContent, setOrientContent] = useState("");
  const [orientImpact, setOrientImpact] = useState("");
  const [orientUrgency, setOrientUrgency] = useState<OodaUrgency>("medium");

  // Decide fields
  const [decideContent, setDecideContent] = useState("");
  const [decideAssignee, setDecideAssignee] = useState("");
  const [decideDeadline, setDecideDeadline] = useState("");

  // Act fields
  const [actContent, setActContent] = useState("");
  const [actResult, setActResult] = useState("");
  const [actEvaluation, setActEvaluation] = useState<OodaEvaluation>("good");
  const [actCompletedDate, setActCompletedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  useEffect(() => {
    async function fetchTask() {
      const { data } = await supabase
        .from("ooda_tasks")
        .select("*")
        .eq("id", id)
        .single();
      if (data) {
        const t = data as OodaTask;
        setTask(t);
        setOrientContent(t.orient_content ?? "");
        setOrientImpact(t.orient_impact ?? "");
        setOrientUrgency(t.orient_urgency ?? "medium");
        setDecideContent(t.decide_content ?? "");
        setDecideAssignee(t.decide_assignee ?? "");
        setDecideDeadline(t.decide_deadline ?? "");
        setActContent(t.act_content ?? "");
        setActResult(t.act_result ?? "");
        setActEvaluation(t.act_evaluation ?? "good");
        setActCompletedDate(t.act_completed_date ?? new Date().toISOString().split("T")[0]);
      }
      setLoading(false);
    }
    fetchTask();
  }, [id]);

  async function saveAndAdvance(nextStatus: string, updateFields: Record<string, unknown>) {
    setSaving(true);
    const { data } = await supabase
      .from("ooda_tasks")
      .update({ ...updateFields, status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    setSaving(false);
    if (data) setTask(data as OodaTask);
  }

  async function handleReloop() {
    if (!task) return;
    setSaving(true);
    const { data } = await supabase
      .from("ooda_tasks")
      .insert({ observe_content: task.observe_content, category: task.category, parent_task_id: id })
      .select()
      .single();
    await supabase.from("ooda_tasks").update({ status: "reloop" }).eq("id", id);
    setSaving(false);
    if (data) router.push(`/ooda/${data.id}`);
  }

  if (loading) return <div className="p-6 text-center text-slate-400">読み込み中...</div>;
  if (!task) return <div className="p-6 text-center text-slate-400">タスクが見つかりません</div>;

  const currentPhaseIndex = phases.indexOf(task.status as Phase);
  const isCompleted = task.status === "completed" || task.status === "reloop";

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600">←</button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs px-2.5 py-1 rounded-full text-white font-medium ${phaseColors[task.status]}`}>
              {OODA_STATUS_LABELS[task.status]}
            </span>
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
              {OODA_CATEGORY_LABELS[task.category]}
            </span>
          </div>
        </div>
      </div>

      {/* ステップインジケーター */}
      <div className="flex items-center gap-1">
        {phases.map((phase, i) => (
          <div key={phase} className="flex items-center flex-1">
            <div className={`flex-1 h-2 rounded-full ${i <= currentPhaseIndex && !isCompleted ? phaseColors[phase] : "bg-slate-200"}`} />
          </div>
        ))}
      </div>

      {/* OBSERVE */}
      <section className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
        <h2 className="text-sm font-bold text-blue-700 mb-2">🔵 Observe（観察）</h2>
        <p className="text-sm text-slate-800 whitespace-pre-wrap">{task.observe_content}</p>
        <p className="text-xs text-slate-400 mt-2">{formatDateTime(task.observe_date ?? task.created_at)}</p>
      </section>

      {/* ORIENT */}
      <section className={`rounded-2xl p-4 ${task.status === "observe" ? "bg-purple-50 border-2 border-purple-400" : "bg-slate-50 border border-slate-200"}`}>
        <h2 className="text-sm font-bold text-purple-700 mb-3">🟣 Orient（状況判断）</h2>
        {task.status === "observe" ? (
          <div className="space-y-3">
            <textarea value={orientContent} onChange={(e) => setOrientContent(e.target.value)} rows={3} placeholder="状況分析・背景を記入..." className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500" />
            <textarea value={orientImpact} onChange={(e) => setOrientImpact(e.target.value)} rows={2} placeholder="影響範囲..." className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500" />
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">緊急度</label>
              <div className="flex gap-2">
                {([["high","高"], ["medium","中"], ["low","低"]] as [OodaUrgency, string][]).map(([v, l]) => (
                  <button key={v} type="button" onClick={() => setOrientUrgency(v)}
                    className={`flex-1 text-xs py-2 rounded-lg border font-medium transition-all ${orientUrgency === v ? "bg-purple-600 text-white border-purple-600" : "border-slate-300 text-slate-500 hover:border-purple-300"}`}>{l}</button>
                ))}
              </div>
            </div>
            <button onClick={() => saveAndAdvance("orient", { orient_content: orientContent, orient_impact: orientImpact, orient_urgency: orientUrgency })} disabled={saving || !orientContent.trim()} className="w-full bg-purple-600 text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50">
              {saving ? "保存中..." : "次のフェーズへ →"}
            </button>
          </div>
        ) : task.orient_content ? (
          <div className="space-y-1">
            <p className="text-sm text-slate-700">{task.orient_content}</p>
            {task.orient_impact && <p className="text-xs text-slate-500">影響: {task.orient_impact}</p>}
            {task.orient_urgency && <p className="text-xs text-slate-500">緊急度: {task.orient_urgency === "high" ? "高" : task.orient_urgency === "medium" ? "中" : "低"}</p>}
          </div>
        ) : <p className="text-sm text-slate-400">未入力</p>}
      </section>

      {/* DECIDE */}
      <section className={`rounded-2xl p-4 ${task.status === "orient" ? "bg-amber-50 border-2 border-amber-400" : "bg-slate-50 border border-slate-200"}`}>
        <h2 className="text-sm font-bold text-amber-700 mb-3">🟡 Decide（意思決定）</h2>
        {task.status === "orient" ? (
          <div className="space-y-3">
            <textarea value={decideContent} onChange={(e) => setDecideContent(e.target.value)} rows={3} placeholder="対策・実施内容を決定..." className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <input type="text" value={decideAssignee} onChange={(e) => setDecideAssignee(e.target.value)} placeholder="担当者名" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <input type="date" value={decideDeadline} onChange={(e) => setDecideDeadline(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <button onClick={() => saveAndAdvance("decide", { decide_content: decideContent, decide_assignee: decideAssignee, decide_deadline: decideDeadline || null })} disabled={saving || !decideContent.trim()} className="w-full bg-amber-500 text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50">
              {saving ? "保存中..." : "次のフェーズへ →"}
            </button>
          </div>
        ) : task.decide_content ? (
          <div className="space-y-1">
            <p className="text-sm text-slate-700">{task.decide_content}</p>
            {task.decide_assignee && <p className="text-xs text-slate-500">担当: {task.decide_assignee}</p>}
            {task.decide_deadline && <p className="text-xs text-slate-500">期限: {task.decide_deadline}</p>}
          </div>
        ) : <p className="text-sm text-slate-400">未入力</p>}
      </section>

      {/* ACT */}
      <section className={`rounded-2xl p-4 ${task.status === "decide" ? "bg-emerald-50 border-2 border-emerald-400" : "bg-slate-50 border border-slate-200"}`}>
        <h2 className="text-sm font-bold text-emerald-700 mb-3">🟢 Act（実行）</h2>
        {task.status === "decide" ? (
          <div className="space-y-3">
            <textarea value={actContent} onChange={(e) => setActContent(e.target.value)} rows={3} placeholder="実施した内容..." className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <textarea value={actResult} onChange={(e) => setActResult(e.target.value)} rows={2} placeholder="結果・成果..." className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <input type="date" value={actCompletedDate} onChange={(e) => setActCompletedDate(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">評価</label>
              <div className="flex gap-2">
                {([["excellent","優"], ["good","良"], ["fair","可"], ["poor","不可"]] as [OodaEvaluation, string][]).map(([v, l]) => (
                  <button key={v} type="button" onClick={() => setActEvaluation(v)}
                    className={`flex-1 text-xs py-2 rounded-lg border font-medium transition-all ${actEvaluation === v ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-300 text-slate-500 hover:border-emerald-300"}`}>{l}</button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => saveAndAdvance("completed", { act_content: actContent, act_result: actResult, act_evaluation: actEvaluation, act_completed_date: actCompletedDate })} disabled={saving || !actContent.trim()} className="flex-1 bg-emerald-600 text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50">
                ✓ 完了
              </button>
              <button onClick={handleReloop} disabled={saving} className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50">
                🔄 再ループ
              </button>
            </div>
          </div>
        ) : task.act_content ? (
          <div className="space-y-1">
            <p className="text-sm text-slate-700">{task.act_content}</p>
            {task.act_result && <p className="text-xs text-slate-500">結果: {task.act_result}</p>}
            {task.act_evaluation && <p className="text-xs text-slate-500">評価: {task.act_evaluation === "excellent" ? "優" : task.act_evaluation === "good" ? "良" : task.act_evaluation === "fair" ? "可" : "不可"}</p>}
          </div>
        ) : <p className="text-sm text-slate-400">未入力</p>}
      </section>

      {task.status === "act" && (
        <div className="flex gap-2">
          <button onClick={() => saveAndAdvance("completed", { act_content: actContent, act_result: actResult, act_evaluation: actEvaluation, act_completed_date: actCompletedDate })} disabled={saving} className="flex-1 bg-emerald-600 text-white py-3 rounded-lg font-semibold text-sm disabled:opacity-50">
            ✓ 完了にする
          </button>
          <button onClick={handleReloop} disabled={saving} className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold text-sm disabled:opacity-50">
            🔄 再ループ
          </button>
        </div>
      )}
    </div>
  );
}
