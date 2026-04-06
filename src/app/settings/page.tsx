"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Settings } from "@/lib/types";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [storeName, setStoreName] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [managerName, setManagerName] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function fetchSettings() {
      const { data } = await supabase.from("settings").select("*").single();
      if (data) {
        const s = data as Settings;
        setSettings(s);
        setStoreName(s.store_name ?? "");
        setStoreAddress(s.store_address ?? "");
        setManagerName(s.manager_name ?? "");
      }
    }
    fetchSettings();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const update = {
      store_name: storeName,
      store_address: storeAddress,
      manager_name: managerName,
      updated_at: new Date().toISOString(),
    };
    if (settings) {
      await supabase.from("settings").update(update).eq("id", settings.id);
    } else {
      await supabase.from("settings").insert(update);
    }
    setSaving(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  }

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto space-y-6">
      <h1 className="text-xl font-bold text-slate-800">設定</h1>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 pb-2 border-b border-slate-100">店舗情報</h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">店舗名</label>
          <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例: 食堂 〇〇" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">住所</label>
          <input type="text" value={storeAddress} onChange={(e) => setStoreAddress(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例: 東京都〇〇区〇〇1-2-3" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">管理者名</label>
          <input type="text" value={managerName} onChange={(e) => setManagerName(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例: 山田 太郎" />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving}
            className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg text-sm disabled:opacity-50 transition-colors">
            {saving ? "保存中..." : "保存する"}
          </button>
          {success && <span className="text-emerald-600 text-sm font-medium">✓ 保存しました</span>}
        </div>
      </form>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-amber-800 mb-2">スタッフ管理</h3>
        <p className="text-xs text-amber-700">
          スタッフの追加・削除はSupabaseダッシュボードのAuthenticationより行ってください。
          スタッフを追加後、staffテーブルにレコードを手動で作成してください。
        </p>
      </div>
    </div>
  );
}
