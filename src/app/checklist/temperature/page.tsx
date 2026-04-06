"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { today } from "@/lib/utils";

const FRIDGE_MAX = 10;   // ≤10℃
const FREEZER_MAX = -18; // ≤-18℃

type TempFieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  isAbnormal: boolean;
  unit?: string;
};

function TempField({ label, value, onChange, isAbnormal }: TempFieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      <div className="relative">
        <input
          type="number"
          step="0.1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full border rounded-lg px-3 py-3 text-center text-lg font-bold focus:outline-none focus:ring-2 transition-colors ${
            isAbnormal
              ? "border-red-500 bg-red-50 text-red-700 focus:ring-red-500"
              : "border-slate-300 bg-white text-slate-800 focus:ring-blue-500"
          }`}
          placeholder="---"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">℃</span>
      </div>
      {isAbnormal && (
        <p className="text-xs text-red-600 mt-1 font-medium">⚠️ 基準値を超えています！</p>
      )}
    </div>
  );
}

export default function TemperatureCheckPage() {
  const [fridge1, setFridge1] = useState("");
  const [fridge2, setFridge2] = useState("");
  const [freezer1, setFreezer1] = useState("");
  const [freezer2, setFreezer2] = useState("");
  const [abnormalityAction, setAbnormalityAction] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const isFridge1Abnormal = fridge1 !== "" && parseFloat(fridge1) > FRIDGE_MAX;
  const isFridge2Abnormal = fridge2 !== "" && parseFloat(fridge2) > FRIDGE_MAX;
  const isFreezer1Abnormal = freezer1 !== "" && parseFloat(freezer1) > FREEZER_MAX;
  const isFreezer2Abnormal = freezer2 !== "" && parseFloat(freezer2) > FREEZER_MAX;
  const hasAbnormality = isFridge1Abnormal || isFridge2Abnormal || isFreezer1Abnormal || isFreezer2Abnormal;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("temperature_checks").insert({
      check_date: today(),
      fridge_1_temp: fridge1 ? parseFloat(fridge1) : null,
      fridge_2_temp: fridge2 ? parseFloat(fridge2) : null,
      freezer_1_temp: freezer1 ? parseFloat(freezer1) : null,
      freezer_2_temp: freezer2 ? parseFloat(freezer2) : null,
      has_abnormality: hasAbnormality,
      abnormality_action: hasAbnormality ? (abnormalityAction || null) : null,
      notes: notes || null,
    });
    setSaving(false);
    if (!error) {
      setSuccess(true);
      setTimeout(() => router.push("/checklist"), 1500);
    }
  }

  if (success) {
    return (
      <div className="p-6 text-center">
        <div className="text-5xl mb-4">✅</div>
        <p className="text-lg font-bold text-emerald-600">温度チェック完了</p>
        <p className="text-sm text-slate-500 mt-1">チェックリスト画面に戻ります...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600">←</button>
        <h1 className="text-xl font-bold text-slate-800">🌡️ 温度チェック</h1>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-xs text-blue-700">
        基準値: 冷蔵庫 ≤10℃ / 冷凍庫 ≤-18℃
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
          <h3 className="text-sm font-semibold text-slate-700">冷蔵庫</h3>
          <TempField label="冷蔵庫 1" value={fridge1} onChange={setFridge1} isAbnormal={isFridge1Abnormal} />
          <TempField label="冷蔵庫 2" value={fridge2} onChange={setFridge2} isAbnormal={isFridge2Abnormal} />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
          <h3 className="text-sm font-semibold text-slate-700">冷凍庫</h3>
          <TempField label="冷凍庫 1" value={freezer1} onChange={setFreezer1} isAbnormal={isFreezer1Abnormal} />
          <TempField label="冷凍庫 2" value={freezer2} onChange={setFreezer2} isAbnormal={isFreezer2Abnormal} />
        </div>

        {hasAbnormality && (
          <div className="bg-red-50 border-2 border-red-400 rounded-2xl p-4">
            <p className="text-sm font-bold text-red-700 mb-2">⚠️ 基準値超過 — 対応内容を記録してください</p>
            <textarea
              value={abnormalityAction}
              onChange={(e) => setAbnormalityAction(e.target.value)}
              rows={3}
              placeholder="例: 機器業者に連絡。食材を別の冷蔵庫に移動..."
              className="w-full border border-red-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-500"
              required
            />
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <label className="block text-sm font-semibold text-slate-700 mb-2">備考</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="気になることがあれば記入..." />
        </div>

        <button type="submit" disabled={saving || (hasAbnormality && !abnormalityAction)}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl text-base transition-colors disabled:opacity-50">
          {saving ? "保存中..." : "チェックを保存する"}
        </button>
      </form>
    </div>
  );
}
