"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { today } from "@/lib/utils";

type ToggleProps = { label: string; checked: boolean; onChange: (v: boolean) => void };

function ToggleItem({ label, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-700">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors ${checked ? "bg-emerald-500" : "bg-slate-300"}`}
      >
        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-6" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

export default function SelfCheckPage() {
  const [temperature, setTemperature] = useState("");
  const [checks, setChecks] = useState({
    no_health_issues: false,
    no_symptoms: false,
    no_hand_injuries: false,
    nails_trimmed: false,
    clean_uniform: false,
    hair_covered: false,
    no_accessories: false,
    hands_washed: false,
  });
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
    const { error } = await supabase.from("self_checks").insert({
      check_date: today(),
      temperature: temperature ? parseFloat(temperature) : null,
      ...checks,
      notes: notes || null,
    });
    setSaving(false);
    if (!error) {
      setSuccess(true);
      setTimeout(() => router.push("/checklist"), 1500);
    }
  }

  const checkItems: [keyof typeof checks, string][] = [
    ["no_health_issues", "健康上の問題なし（発熱・腹痛・下痢なし）"],
    ["no_symptoms", "嘔吐・下痢症状なし"],
    ["no_hand_injuries", "手指の傷・ただれなし"],
    ["nails_trimmed", "爪は短く切っている"],
    ["clean_uniform", "清潔な制服・エプロン着用"],
    ["hair_covered", "髪はまとめている・帽子着用"],
    ["no_accessories", "指輪・時計などアクセサリーなし"],
    ["hands_washed", "入室前の手洗い・消毒済み"],
  ];

  if (success) {
    return (
      <div className="p-6 text-center">
        <div className="text-5xl mb-4">✅</div>
        <p className="text-lg font-bold text-emerald-600">自己チェック完了</p>
        <p className="text-sm text-slate-500 mt-1">チェックリスト画面に戻ります...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600">←</button>
        <h1 className="text-xl font-bold text-slate-800">🧑 自己チェック</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <label className="block text-sm font-semibold text-slate-700 mb-3">体温（℃）</label>
          <input
            type="number"
            step="0.1"
            min="34"
            max="42"
            value={temperature}
            onChange={(e) => setTemperature(e.target.value)}
            placeholder="36.5"
            className="w-full border border-slate-300 rounded-lg px-3 py-3 text-lg font-bold text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 px-4">
          {checkItems.map(([key, label]) => (
            <ToggleItem key={key} label={label} checked={checks[key]} onChange={() => toggle(key)} />
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <label className="block text-sm font-semibold text-slate-700 mb-2">備考</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="気になることがあれば記入..."
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl text-base transition-colors disabled:opacity-50"
        >
          {saving ? "保存中..." : "チェックを保存する"}
        </button>
      </form>
    </div>
  );
}
