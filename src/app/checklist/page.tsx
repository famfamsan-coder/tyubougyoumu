import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { today } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ChecklistPage() {
  const supabase = await createClient();
  const todayStr = today();

  const [selfRes, sanitRes, tempRes] = await Promise.all([
    supabase.from("self_checks").select("id", { count: "exact" }).eq("check_date", todayStr),
    supabase.from("sanitation_checks").select("id", { count: "exact" }).eq("check_date", todayStr),
    supabase.from("temperature_checks").select("id", { count: "exact" }).eq("check_date", todayStr),
  ]);

  const items = [
    {
      href: "/checklist/self-check",
      icon: "🧑",
      title: "自己チェック",
      desc: "体温・健康状態・身だしなみの確認",
      done: (selfRes.count ?? 0) > 0,
    },
    {
      href: "/checklist/sanitation",
      icon: "🧼",
      title: "洗浄消毒チェック",
      desc: "調理器具・設備の洗浄消毒確認",
      done: (sanitRes.count ?? 0) > 0,
    },
    {
      href: "/checklist/temperature",
      icon: "🌡️",
      title: "温度チェック",
      desc: "冷蔵・冷凍庫の温度確認",
      done: (tempRes.count ?? 0) > 0,
    },
  ];

  const doneCount = items.filter((i) => i.done).length;

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">チェックリスト</h1>
        <Link
          href="/checklist/history"
          className="text-sm border border-slate-300 text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
        >
          📋 履歴
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center">
        <p className="text-3xl font-bold text-slate-800">{doneCount}/3</p>
        <p className="text-sm text-slate-500 mt-0.5">本日の完了チェック数</p>
        <div className="flex justify-center gap-2 mt-3">
          {items.map((item) => (
            <div key={item.href} className={`w-8 h-2 rounded-full ${item.done ? "bg-emerald-500" : "bg-slate-200"}`} />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block bg-white rounded-2xl border p-4 hover:shadow-md transition-shadow ${
              item.done ? "border-emerald-200" : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl">{item.icon}</span>
              <div className="flex-1">
                <p className="font-semibold text-slate-800">{item.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
              </div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 ${
                item.done ? "bg-emerald-500" : "bg-slate-200"
              }`}>
                {item.done ? "✓" : "→"}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
