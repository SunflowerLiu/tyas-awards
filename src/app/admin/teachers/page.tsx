"use client";

import { useEffect, useState, useCallback } from "react";
import type { Teacher } from "@/lib/db";

type TeacherRow = Omit<Teacher, "created_at" | "updated_at"> & {
  _isNew?: boolean;
  _dirty?: boolean;
};

export default function TeachersPage() {
  const [rows, setRows] = useState<TeacherRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/teachers");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setRows(data.map((t: Teacher) => ({ ...t, _isNew: false, _dirty: false })));
    } catch {
      setMessage("Error loading teachers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  function updateField(index: number, field: string, value: string | number) {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: value, _dirty: true } : r))
    );
  }

  function toggleField(index: number, field: "is_admin" | "is_active") {
    setRows((prev) =>
      prev.map((r, i) =>
        i === index ? { ...r, [field]: r[field] ? 0 : 1, _dirty: true } : r
      )
    );
  }

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        name: "",
        email: "",
        department: "ES",
        is_admin: 0,
        is_active: 1,
        _isNew: true,
        _dirty: true,
      },
    ]);
  }

  async function saveRow(index: number) {
    const row = rows[index];
    if (!row._dirty) return;
    if (!row.name.trim() || !row.email.trim()) {
      setMessage("Name and Email are required");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      if (row._isNew) {
        const res = await fetch("/api/admin/teachers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: row.name,
            email: row.email,
            department: row.department,
            is_admin: row.is_admin,
            is_active: row.is_active,
          }),
        });
        if (!res.ok) throw new Error("Failed to create");
        const { id } = await res.json();
        setRows((prev) =>
          prev.map((r, i) => (i === index ? { ...r, id, _isNew: false, _dirty: false } : r))
        );
      } else {
        const res = await fetch("/api/admin/teachers", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: row.id,
            name: row.name,
            email: row.email,
            department: row.department,
            is_admin: row.is_admin,
            is_active: row.is_active,
          }),
        });
        if (!res.ok) throw new Error("Failed to update");
        setRows((prev) =>
          prev.map((r, i) => (i === index ? { ...r, _dirty: false } : r))
        );
      }
      setMessage("Saved successfully");
    } catch {
      setMessage("Error saving teacher");
    } finally {
      setSaving(false);
    }
  }

  async function deleteRow(index: number) {
    const row = rows[index];
    if (row._isNew) {
      setRows((prev) => prev.filter((_, i) => i !== index));
      return;
    }
    if (!confirm(`Delete teacher "${row.name}"?`)) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/teachers?id=${row.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setRows((prev) => prev.filter((_, i) => i !== index));
      setMessage("Deleted successfully");
    } catch {
      setMessage("Error deleting teacher");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Teachers</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage teacher accounts. Edit inline and save per row.
          </p>
        </div>
        <button
          onClick={addRow}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
        >
          + Add Teacher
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
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3 text-center">Admin</th>
              <th className="px-4 py-3 text-center">Active</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading...</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">No teachers found</td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr
                  key={row.id}
                  className={`border-b border-slate-100 ${row._dirty ? "bg-amber-50/50" : "hover:bg-slate-50"}`}
                >
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateField(i, "name", e.target.value)}
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="email"
                      value={row.email}
                      onChange={(e) => updateField(i, "email", e.target.value)}
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <select
                      value={row.department}
                      onChange={(e) => updateField(i, "department", e.target.value)}
                      className="rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    >
                      <option value="ES">ES</option>
                      <option value="MS">MS</option>
                      <option value="HS">HS</option>
                      <option value="ALL">ALL</option>
                    </select>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={!!row.is_admin}
                      onChange={() => toggleField(i, "is_admin")}
                      className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                    />
                  </td>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={!!row.is_active}
                      onChange={() => toggleField(i, "is_active")}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {row._dirty && (
                        <button
                          onClick={() => saveRow(i)}
                          disabled={saving}
                          className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Save
                        </button>
                      )}
                      <button
                        onClick={() => deleteRow(i)}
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
