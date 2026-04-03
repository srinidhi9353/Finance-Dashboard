import { useEffect, useState } from "react";
import { fetchDashboard } from "../../api/finance.js";
import SummaryCards from "../../components/SummaryCards.jsx";
import AnalyticsCharts from "../../components/AnalyticsCharts.jsx";
import RecentTransactions from "../../components/RecentTransactions.jsx";

export default function AnalystHome() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchDashboard();
        if (!cancelled) setData(res.data);
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.message || e.message || "Failed to load analytics"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
        Loading analytics…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-100">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-white">Analytics workspace</h1>
        <p className="text-sm text-slate-400">
          Read-only insights across income, expenses, and categories.
        </p>
      </div>
      <SummaryCards summary={data?.summary} />
      {data?.analytics && (
        <>
          <AnalyticsCharts analytics={data.analytics} />
          <RecentTransactions items={data.analytics.recentTransactions} />
        </>
      )}
    </div>
  );
}
