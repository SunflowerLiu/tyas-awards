"use client";

import { useEffect, useState, useCallback } from "react";
import type { Award } from "@/lib/db";

type AwardRow = Omit<Award, "created_at" | "updated_at"> & {
  _isNew?: boolean;
  _dirty?: boolean;
};

const DEPARTMENTS = ["ES", "MS", "HS", "ALL"] as const;
const GRADES = Array.from({ length: 12 }, (_, i) => i + 1);

export default function AwardsPage() {
  const [rows, setRows] = useState<AwardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchAwards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/awards");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setRows(data.map((a: Award) => ({ ...a, _isNew: false, _dirty: false })));
    } catch {
      setMessage("Error loading awards");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAwards();
  }, [fetchAwards]);

  function updateField(id: string, field: string, value: string | number) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value, _dirty: true } : r))
    );
  }

  function toggleActive(id: string) {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, is_active: r.is_active ? 0 : 1, _dirty: true } : r
      )
    );
  }

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        name: "",
        category: "",
        grade_min: 1,
        grade_max: 12,
        department: "ALL",
        description: "",
        criteria: "",
        max_nominees: 2,
        is_active: 1,
        sort_order: prev.length,
        _isNew: true,
        _dirty: true,
      },
    ]);
  }

  async function saveRow(id: string) {
    const row = rows.find((r) => r.id === id);
    if (!row || !row._dirty) return;
    if (!row.name.trim() || !row.category.trim()) {
      setMessage("Name and Category are required");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      if (row._isNew) {
        const res = await fetch("/api/admin/awards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: row.name,
            category: row.category,
            grade_min: row.grade_min,
            grade_max: row.grade_max,
            department: row.department,
            description: row.description,
            criteria: row.criteria,
            max_nominees: row.max_nominees,
            is_active: row.is_active,
            sort_order: row.sort_order,
          }),
        });
        if (!res.ok) throw new Error("Failed to create");
        const { id: newId } = await res.json();
        setRows((prev) =>
          prev.map((r) => (r.id === id ? { ...r, id: newId, _isNew: false, _dirty: false } : r))
        );
      } else {
        const res = await fetch("/api/admin/awards", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: row.id,
            name: row.name,
            category: row.category,
            grade_min: row.grade_min,
            grade_max: row.grade_max,
            department: row.department,
            description: row.description,
            criteria: row.criteria,
            max_nominees: row.max_nominees,
            is_active: row.is_active,
            sort_order: row.sort_order,
          }),
        });
        if (!res.ok) throw new Error("Failed to update");
        setRows((prev) =>
          prev.map((r) => (r.id === id ? { ...r, _dirty: false } : r))
        );
      }
      setMessage("Saved successfully");
    } catch {
      setMessage("Error saving award");
    } finally {
      setSaving(false);
    }
  }

  async function deleteRow(id: string) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    if (row._isNew) {
      setRows((prev) => prev.filter((r) => r.id !== id));
      return;
    }
    if (!confirm(`Delete award "${row.name}"?`)) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/awards?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setRows((prev) => prev.filter((r) => r.id !== id));
      setMessage("Deleted successfully");
    } catch {
      setMessage("Error deleting award");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Awards</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure award categories and settings. {rows.length} awards total.
          </p>
        </div>
        <button
          onClick={addRow}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
        >
          + Add Award
        </button>
      </div>

      {message && (
        <div className={`rounded-lg px-4 py-2 text-sm ${message.includes("Error") ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
          {message}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-3 py-3">Name</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Grade Range</th>
              <th className="px-3 py-3">Dept</th>
              <th className="px-3 py-3 text-center">Max Nominees</th>
              <th className="px-3 py-3 text-center">Active</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading...</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">No awards found</td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className={`border-b border-slate-100 ${row._dirty ? "bg-amber-50/50" : "hover:bg-slate-50"}`}
                >
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateField(row.id, "name", e.target.value)}
                      className="w-full min-w-[140px] rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={row.category}
                      onChange={(e) => updateField(row.id, "category", e.target.value)}
                      className="w-full min-w-[100px] rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1">
                      <select
                        value={row.grade_min}
                        onChange={(e) => updateField(row.id, "grade_min", Number(e.target.value))}
                        className="w-14 rounded border border-transparent bg-transparent px-1 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                      >
                        {GRADES.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                      <span className="text-slate-400">-</span>
                      <select
                        value={row.grade_max}
                        onChange={(e) => updateField(row.id, "grade_max", Number(e.target.value))}
                        className="w-14 rounded border border-transparent bg-transparent px-1 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                      >
                        {GRADES.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={row.department}
                      onChange={(e) => updateField(row.id, "department", e.target.value)}
                      className="rounded border border-transparent bg-transparent px-1 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={row.max_nominees}
                      onChange={(e) => updateField(row.id, "max_nominees", Number(e.target.value))}
                      className="w-16 rounded border border-transparent bg-transparent px-2 py-1 text-center text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={!!row.is_active}
                      onChange={() => toggleActive(row.id)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {row._dirty && (
                        <button
                          onClick={() => saveRow(row.id)}
                          disabled={saving}
                          className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Save
                        </button>
                      )}
                      <button
                        onClick={() => deleteRow(row.id)}
                        disabled={saving}
                        className="rounded bg-red-50 px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
