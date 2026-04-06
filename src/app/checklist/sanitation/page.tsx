"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { today } from "@/lib/utils";

type ToggleProps = { label: string; checked: boolean; onChange: () => void };

function ToggleItem({ label, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-700">{label}</span>
      <button type="button" onClick={onChange}
        className={`relative w-12 h-6 rounded-full transition-colors ${checked ? "bg-emerald-500" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-6" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

export default function SanitationCheckPage() {
  const [checks, setChecks] = useState({
    cooking_surface: false,
    cutting_boards: false,
    knives: false,
    sinks: false,
    fridge_handles: false,
    dishes: false,
    floors: false,
    trash_bins: false,
    hand_wash_supplies: false,
  });
  const [sanitizerUsed, setSanitizerUsed] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  function toggle(key: keyof typeof checks) {
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("sanitation_checks").insert({
      check_date: today(),
      ...checks,
      sanitizer_used: sanitizerUsed || null,
      notes: notes || null,
    });
    setSaving(false);
    if (!error) {
      setSuccess(true);
      setTimeout(() => router.push("/checklist"), 1500);
    }
  }

  const checkItems: [keyof typeof checks, string][] = [
    ["cooking_surface", "調理台・作業台の洗浄・消毒"],
    ["cutting_boards", "まな板の洗浄・消毒"],
    ["knives", "包丁・調理器具の洗浄・消毒"],
    ["sinks", "シンク・流し台の洗浄"],
    ["fridge_handles", "冷蔵庫ドアハンドルの消毒"],
    ["dishes", "食器・調理器具の洗浄"],
    ["floors", "床の清掃・消毒"],
    ["trash_bins", "ゴミ箱の清掃"],
    ["hand_wash_supplies", "手洗い用石鹸・ペーパータオルの補充確認"],
  ];

  if (success) {
    return (
      <div className="p-6 text-center">
        <div className="text-5xl mb-4">✅</div>
        <p className="text-lg font-bold text-emerald-600">洗浄消毒チェック完了</p>
        <p className="text-sm text-slate-500 mt-1">チェックリスト画面に戻ります...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600">←</button>
        <h1 className="text-xl font-bold text-slate-800">🧼 洗浄消毒チェック</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 px-4">
          {checkItems.map(([key, label]) => (
            <ToggleItem key={key} label={label} checked={checks[key]} onChange={() => toggle(key)} />
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">使用した消毒剤</label>
            <input type="text" value={sanitizerUsed} onChange={(e) => setSanitizerUsed(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例: 次亜塩素酸ナトリウム 200ppm" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">備考</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="気になることがあれば記入..." />
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl text-base transition-colors disabled:opacity-50">
          {saving ? "保存中..." : "チェックを保存する"}
        </button>
      </form>
    </div>
  );
}
