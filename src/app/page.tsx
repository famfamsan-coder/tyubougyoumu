import { createClient } from "@/lib/supabase/server";
import FeatureCard from "@/components/dashboard/FeatureCard";
import QuickMemoInput from "@/components/dashboard/QuickMemoInput";
import { today } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const todayStr = today();

  const [noticesRes, oodaRes, selfRes, sanitRes, tempRes, cleaningRes] =
    await Promise.all([
      supabase.from("notices").select("id", { count: "exact" }).eq("display_date", todayStr),
      supabase
        .from("ooda_tasks")
        .select("id", { count: "exact" })
        .not("status", "in", '("completed","reloop")'),
      supabase.from("self_checks").select("id", { count: "exact" }).eq("check_date", todayStr),
      supabase.from("sanitation_checks").select("id", { count: "exact" }).eq("check_date", todayStr),
      supabase.from("temperature_checks").select("id", { count: "exact" }).eq("check_date", todayStr),
      supabase
        .from("cleaning_tasks")
        .select("id", { count: "exact" })
        .eq("scheduled_date", todayStr)
        .eq("status", "pending"),
    ]);

  const noticeCount = noticesRes.count ?? 0;
  const oodaCount = oodaRes.count ?? 0;
  const selfDone = (selfRes.count ?? 0) > 0;
  const sanitDone = (sanitRes.count ?? 0) > 0;
  const tempDone = (tempRes.count ?? 0) > 0;
  const checklistDone = [selfDone, sanitDone, tempDone].filter(Boolean).length;
  const cleaningPending = cleaningRes.count ?? 0;

  const now = new Date();
  const dateLabel = now.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">ダッシュボード</h1>
        <p className="text-sm text-slate-500 mt-0.5">{dateLabel}</p>
      </div>

      <QuickMemoInput />

      <div>
        <h2 className="text-sm font-semibold text-slate-600 mb-3">機能メニュー</h2>
        <div className="grid grid-cols-2 gap-3">
          <FeatureCard
            href="/notices"
            icon="📢"
            title="お知らせ・メモ"
            value={noticeCount}
            sub="本日の件数"
            color="bg-blue-400"
          />
          <FeatureCard
            href="/ooda"
            icon="🔄"
            title="OODAループ"
            value={oodaCount}
            sub="進行中タスク"
            color="bg-purple-400"
          />
          <FeatureCard
            href="/checklist"
            icon="✅"
            title="チェックリスト"
            value={`${checklistDone}/3`}
            sub="本日の完了状況"
            color={checklistDone === 3 ? "bg-emerald-400" : "bg-amber-400"}
          />
          <FeatureCard
            href="/cleaning"
            icon="🧹"
            title="清掃リスト"
            value={cleaningPending}
            sub="本日の未実施件数"
            color={cleaningPending === 0 ? "bg-emerald-400" : "bg-red-400"}
          />
        </div>
      </div>
    </div>
  );
}
