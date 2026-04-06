import Link from "next/link";
import { OodaTask } from "@/lib/types";
import { OODA_CATEGORY_LABELS, formatDateTime } from "@/lib/utils";

const categoryColors: Record<string, string> = {
  hygiene: "bg-blue-100 text-blue-700",
  quality: "bg-purple-100 text-purple-700",
  safety: "bg-red-100 text-red-700",
  efficiency: "bg-green-100 text-green-700",
  other: "bg-gray-100 text-gray-600",
};

type Props = { task: OodaTask };

export default function TaskCard({ task }: Props) {
  const title = task.observe_content.slice(0, 50) + (task.observe_content.length > 50 ? "…" : "");

  return (
    <Link href={`/ooda/${task.id}`}>
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
        <p className="text-sm font-medium text-slate-800 leading-snug">{title}</p>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[task.category]}`}>
            {OODA_CATEGORY_LABELS[task.category]}
          </span>
          <span className="text-xs text-slate-400">{formatDateTime(task.created_at).slice(0, 10)}</span>
        </div>
      </div>
    </Link>
  );
}
