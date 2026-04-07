"use client";

import { useEffect, useState, useCallback } from "react";
import type { Student } from "@/lib/db";

type StudentRow = Omit<Student, "created_at" | "updated_at"> & {
  _isNew?: boolean;
  _dirty?: boolean;
};

const DEPARTMENTS = ["ES", "MS", "HS"] as const;
const GRADES = Array.from({ length: 12 }, (_, i) => i + 1);

export default function StudentsPage() {
  const [rows, setRows] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [filterGrade, setFilterGrade] = useState("");
  const [filterDept, setFilterDept] = useState("");

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/students");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setRows(data.map((s: Student) => ({ ...s, _isNew: false, _dirty: false })));
    } catch {
      setMessage("Error loading students");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filteredRows = rows.filter((r) => {
    if (filterGrade && r.grade !== Number(filterGrade)) return false;
    if (filterDept && r.department !== filterDept) return false;
    return true;
  });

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
        grade: 1,
        class_name: "",
        department: "ES",
        is_active: 1,
        _isNew: true,
        _dirty: true,
      },
    ]);
  }

  async function saveRow(id: string) {
    const row = rows.find((r) => r.id === id);
    if (!row || !row._dirty) return;
    if (!row.name.trim() || !row.class_name.trim()) {
      setMessage("Name and Class are required");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      if (row._isNew) {
        const res = await fetch("/api/admin/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: row.name,
            grade: row.grade,
            class_name: row.class_name,
            department: row.department,
            is_active: row.is_active,
          }),
        });
        if (!res.ok) throw new Error("Failed to create");
        const { id: newId } = await res.json();
        setRows((prev) =>
          prev.map((r) => (r.id === id ? { ...r, id: newId, _isNew: false, _dirty: false } : r))
        );
      } else {
        const res = await fetch("/api/admin/students", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: row.id,
            name: row.name,
            grade: row.grade,
            class_name: row.class_name,
            department: row.department,
            is_active: row.is_active,
          }),
        });
        if (!res.ok) throw new Error("Failed to update");
        setRows((prev) =>
          prev.map((r) => (r.id === id ? { ...r, _dirty: false } : r))
        );
      }
      setMessage("Saved successfully");
    } catch {
      setMessage("Error saving student");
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
    if (!confirm(`Delete student "${row.name}"?`)) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/students?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setRows((prev) => prev.filter((r) => r.id !== id));
      setMessage("Deleted successfully");
    } catch {
      setMessage("Error deleting student");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Students</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage student roster. {filteredRows.length} of {rows.length} shown.
          </p>
        </div>
        <button
          onClick={addRow}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
        >
          + Add Student
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <label className="mr-2 text-sm font-medium text-slate-600">Grade:</label>
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">All</option>
            {GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mr-2 text-sm font-medium text-slate-600">Department:</label>
          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">All</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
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
              <th className="px-4 py-3">Grade</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3 text-center">Active</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading...</td>
              </tr>
            ) : filteredRows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">No students found</td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className={`border-b border-slate-100 ${row._dirty ? "bg-amber-50/50" : "hover:bg-slate-50"}`}
                >
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateField(row.id, "name", e.target.value)}
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <select
                      value={row.grade}
                      onChange={(e) => updateField(row.id, "grade", Number(e.target.value))}
                      className="rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    >
                      {GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={row.class_name}
                      onChange={(e) => updateField(row.id, "class_name", e.target.value)}
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <select
                      value={row.department}
                      onChange={(e) => updateField(row.id, "department", e.target.value)}
                      className="rounded border border-transparent bg-transparent px-2 py-1 text-slate-900 transition focus:border-slate-300 focus:bg-white focus:outline-none"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={!!row.is_active}
                      onChange={() => toggleActive(row.id)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="px-4 py-2 text-right">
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
