import { formatCurrency, formatDate } from "../utils/format.js";

export default function RecentTransactions({ items = [] }) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-500">
        No transactions yet.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
      <div className="border-b border-slate-800 px-4 py-3">
        <h3 className="text-sm font-semibold text-white">Recent transactions</h3>
        <p className="text-xs text-slate-500">Latest five entries</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-800 text-sm">
          <thead className="bg-slate-900/80 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {items.map((row) => (
              <tr key={row._id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3 text-slate-300">
                  {formatDate(row.date)}
                </td>
                <td className="px-4 py-3 capitalize text-slate-300">
                  {row.type}
                </td>
                <td className="px-4 py-3 text-slate-300">{row.category}</td>
                <td
                  className={`px-4 py-3 text-right font-medium tabular-nums ${
                    row.type === "income" ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {formatCurrency(row.amount)}
                </td>
                <td className="px-4 py-3 text-slate-400">
                  {row.creatorName ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
