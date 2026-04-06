import Link from "next/link";

type Props = {
  href: string;
  icon: string;
  title: string;
  value: string | number;
  sub: string;
  color: string;
};

export default function FeatureCard({ href, icon, title, value, sub, color }: Props) {
  return (
    <Link
      href={href}
      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-2xl">{icon}</span>
        <span className={`w-2 h-2 rounded-full ${color}`} />
      </div>
      <div>
        <p className="text-xs text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-800 mt-0.5">{value}</p>
        <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
      </div>
    </Link>
  );
}
