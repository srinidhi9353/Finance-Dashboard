import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { formatCurrency } from "../utils/format.js";

function buildMonthlySeries(monthlyTrends = []) {
  const map = new Map();
  for (const row of monthlyTrends) {
    const y = row._id?.year;
    const m = row._id?.month;
    const type = row._id?.type;
    if (y == null || m == null || !type) continue;
    const key = `${y}-${String(m).padStart(2, "0")}`;
    const label = `${y}-${String(m).padStart(2, "0")}`;
    if (!map.has(key)) {
      map.set(key, { period: label, income: 0, expense: 0 });
    }
    const entry = map.get(key);
    if (type === "income") entry.income += row.total;
    if (type === "expense") entry.expense += row.total;
  }
  return Array.from(map.values()).sort((a, b) =>
    a.period.localeCompare(b.period)
  );
}

function buildCategoryRows(categoryTotals = []) {
  return categoryTotals.map((row) => ({
    name: `${row._id?.type ?? ""} · ${row._id?.category ?? ""}`,
    total: row.total,
  }));
}

export default function AnalyticsCharts({ analytics }) {
  const monthly = buildMonthlySeries(analytics?.monthlyTrends);
  const categories = buildCategoryRows(analytics?.categoryTotals);

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="mb-4 text-sm font-semibold text-white">
          Monthly income vs expense
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="period" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip
                formatter={(v) => formatCurrency(v)}
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid #1e293b",
                  borderRadius: 8,
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="income"
                stroke="#22c55e"
                strokeWidth={2}
                dot={false}
                name="Income"
              />
              <Line
                type="monotone"
                dataKey="expense"
                stroke="#f87171"
                strokeWidth={2}
                dot={false}
                name="Expense"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
        <h3 className="mb-4 text-sm font-semibold text-white">
          Category totals
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer>
            <BarChart data={categories} layout="vertical" margin={{ left: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" stroke="#64748b" fontSize={11} />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                stroke="#64748b"
                fontSize={10}
              />
              <Tooltip
                formatter={(v) => formatCurrency(v)}
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid #1e293b",
                  borderRadius: 8,
                }}
              />
              <Bar dataKey="total" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
