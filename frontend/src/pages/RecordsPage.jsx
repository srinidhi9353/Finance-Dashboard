import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import {
  fetchRecords,
  createRecord,
  updateRecord,
  deleteRecord,
} from "../api/finance.js";
import { formatCurrency, formatDate } from "../utils/format.js";

const emptyRecord = {
  amount: "",
  type: "expense",
  category: "",
  date: new Date().toISOString().slice(0, 10),
  note: "",
};

/** YYYY-MM-DD only, year in a sane range (avoids bad query strings like 0002-01-12) */
function isValidYmd(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const y = Number(s.slice(0, 4));
  return y >= 1900 && y <= 2100;
}

function buildRecordsQueryParams(filters) {
  const p = { page: filters.page, limit: filters.limit };
  if (filters.type) p.type = filters.type;
  if (filters.category?.trim()) p.category = filters.category.trim();
  if (filters.startDate && isValidYmd(filters.startDate)) {
    p.startDate = filters.startDate;
  }
  if (filters.endDate && isValidYmd(filters.endDate)) {
    p.endDate = filters.endDate;
  }
  return p;
}

export default function RecordsPage() {
  const { user } = useAuth();
  const readOnly = user.role === "analyst";

  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({
    type: "",
    category: "",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 10,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyRecord);
  const [saving, setSaving] = useState(false);

  async function load() {
    setError("");
    setLoading(true);
    try {
      const res = await fetchRecords(buildRecordsQueryParams(filters));
      setRecords(res.data?.records || []);
      setPagination(res.data?.pagination || null);
    } catch (e) {
      const d = e.response?.data;
      const msg =
        (Array.isArray(d?.errors) && d.errors.join(". ")) ||
        d?.message ||
        e.message ||
        "Failed to load records";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.page, filters.limit, filters.type, filters.category, filters.startDate, filters.endDate]);

  function openCreate() {
    setForm(emptyRecord);
    setModal("create");
  }

  function openEdit(row) {
    setForm({
      amount: row.amount,
      type: row.type,
      category: row.category,
      date: row.date ? new Date(row.date).toISOString().slice(0, 10) : "",
      note: row.note || "",
    });
    setModal({ mode: "edit", id: row._id });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        amount: Number(form.amount),
        type: form.type,
        category: form.category,
        date: form.date ? new Date(form.date) : undefined,
        note: form.note,
      };
      if (modal === "create") {
        await createRecord(payload);
      } else if (modal?.mode === "edit") {
        await updateRecord(modal.id, payload);
      }
      setModal(null);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this record permanently?")) return;
    setError("");
    try {
      await deleteRecord(id);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Delete failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Financial records</h1>
          <p className="text-sm text-slate-400">
            {readOnly
              ? "View-only access to the ledger."
              : "Create, filter, and reconcile entries."}
          </p>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            New record
          </button>
        )}
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 md:grid-cols-5">
        <label className="text-xs text-slate-400">
          Type
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
            value={filters.type}
            onChange={(e) =>
              setFilters((f) => ({ ...f, type: e.target.value, page: 1 }))
            }
          >
            <option value="">All</option>
            <option value="income">income</option>
            <option value="expense">expense</option>
          </select>
        </label>
        <label className="text-xs text-slate-400">
          Category contains
          <input
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
            value={filters.category}
            onChange={(e) =>
              setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))
            }
          />
        </label>
        <label className="text-xs text-slate-400">
          From
          <input
            type="date"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
            value={filters.startDate}
            onChange={(e) =>
              setFilters((f) => ({ ...f, startDate: e.target.value, page: 1 }))
            }
          />
        </label>
        <label className="text-xs text-slate-400">
          To
          <input
            type="date"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
            value={filters.endDate}
            onChange={(e) =>
              setFilters((f) => ({ ...f, endDate: e.target.value, page: 1 }))
            }
          />
        </label>
        <label className="text-xs text-slate-400">
          Page size
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
            value={filters.limit}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                limit: Number(e.target.value),
                page: 1,
              }))
            }
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40">
        {loading ? (
          <p className="p-6 text-sm text-slate-400">Loading records…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-sm">
              <thead className="bg-slate-900/80 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Note</th>
                  {!readOnly && (
                    <th className="px-4 py-3 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {records.map((row) => (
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
                    <td className="max-w-xs truncate px-4 py-3 text-slate-400">
                      {row.note || "—"}
                    </td>
                    {!readOnly && (
                      <td className="space-x-3 px-4 py-3 text-right text-xs">
                        <button
                          type="button"
                          className="font-medium text-blue-400 hover:text-blue-300"
                          onClick={() => openEdit(row)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="font-medium text-rose-400 hover:text-rose-300"
                          onClick={() => handleDelete(row._id)}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pagination && (
          <div className="flex flex-col gap-3 border-t border-slate-800 px-4 py-3 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Page {pagination.page} of {pagination.totalPages || 1} ·{" "}
              {pagination.total} records
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() =>
                  setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))
                }
                className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-white hover:bg-slate-800 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= (pagination.totalPages || 1)}
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    page: f.page + 1,
                  }))
                }
                className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-white hover:bg-slate-800 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-white">
              {modal === "create" ? "New record" : "Edit record"}
            </h2>
            <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
              <label className="block text-sm text-slate-400">
                Amount
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                />
              </label>
              <label className="block text-sm text-slate-400">
                Type
                <select
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                >
                  <option value="income">income</option>
                  <option value="expense">expense</option>
                </select>
              </label>
              <label className="block text-sm text-slate-400">
                Category
                <input
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                  required
                />
              </label>
              <label className="block text-sm text-slate-400">
                Date
                <input
                  type="date"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                />
              </label>
              <label className="block text-sm text-slate-400">
                Note
                <textarea
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  rows={3}
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
                  onClick={() => setModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
