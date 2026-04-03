import { formatCurrency } from "../utils/format.js";
import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";

export default function SummaryCards({ summary }) {
  const income = summary?.income ?? 0;
  const expense = summary?.expense ?? 0;
  const balance = summary?.balance ?? 0;

  const cards = [
    {
      title: "Total income",
      value: income,
      accent: "text-emerald-400",
      bg: "bg-emerald-500/10",
      icon: ArrowUpRight,
    },
    {
      title: "Total expenses",
      value: expense,
      accent: "text-rose-400",
      bg: "bg-rose-500/10",
      icon: ArrowDownRight,
    },
    {
      title: "Net balance",
      value: balance,
      accent: "text-sky-400",
      bg: "bg-sky-500/10",
      icon: Wallet,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(({ title, value, accent, bg, icon: Icon }) => (
        <div
          key={title}
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-lg shadow-black/20"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {title}
              </p>
              <p className={`mt-2 text-2xl font-semibold tabular-nums ${accent}`}>
                {formatCurrency(value)}
              </p>
            </div>
            <div className={`rounded-xl p-2 ${bg}`}>
              <Icon className={`h-5 w-5 ${accent}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
