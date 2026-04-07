"use client";

import { useEffect, useState, useCallback } from "react";

interface TeacherBrief {
  id: string;
  name: string;
  department: string;
}

interface AwardBrief {
  id: string;
  name: string;
  department: string;
  category: string;
}

interface PermissionRecord {
  id: string;
  teacher_id: string;
  award_id: string;
}

export default function PermissionsPage() {
  const [teachers, setTeachers] = useState<TeacherBrief[]>([]);
  const [awards, setAwards] = useState<AwardBrief[]>([]);
  const [permissions, setPermissions] = useState<PermissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [filterDept, setFilterDept] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, aRes, pRes] = await Promise.all([
        fetch("/api/admin/teachers"),
        fetch("/api/admin/awards"),
        fetch("/api/admin/permissions"),
      ]);
      if (!tRes.ok || !aRes.ok || !pRes.ok) throw new Error("Failed to fetch");
      const [tData, aData, pData] = await Promise.all([
        tRes.json(),
        aRes.json(),
        pRes.json(),
      ]);
      setTeachers(tData.filter((t: TeacherBrief & { is_active: number }) => t.is_active));
      setAwards(aData.filter((a: AwardBrief & { is_active: number }) => a.is_active));
      setPermissions(pData);
    } catch {
      setMessage("Error loading data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredTeachers = teachers.filter((t) => {
    if (!filterDept) return true;
    return t.department === filterDept || t.department === "ALL";
  });

  const departments = [...new Set(teachers.map((t) => t.department))].sort();

  function hasPermission(teacherId: string, awardId: string): boolean {
    return permissions.some((p) => p.teacher_id === teacherId && p.award_id === awardId);
  }

  async function togglePermission(teacherId: string, awardId: string) {
    const key = `${teacherId}-${awardId}`;
    setSaving(key);
    setMessage("");

    const exists = hasPermission(teacherId, awardId);

    try {
      if (exists) {
        const res = await fetch(
          `/api/admin/permissions?teacherId=${teacherId}&awardId=${awardId}`,
          { method: "DELETE" }
        );
        if (!res.ok) throw new Error("Failed to remove permission");
        setPermissions((prev) =>
          prev.filter((p) => !(p.teacher_id === teacherId && p.award_id === awardId))
        );
      } else {
        const res = await fetch("/api/admin/permissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ teacher_id: teacherId, award_id: awardId }),
        });
        if (!res.ok) throw new Error("Failed to add permission");
        const { id } = await res.json();
        setPermissions((prev) => [
          ...prev,
          { id, teacher_id: teacherId, award_id: awardId },
        ]);
      }
    } catch {
      setMessage("Error updating permission");
    } finally {
      setSaving(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        Loading permissions matrix...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Voting Permissions</h1>
        <p className="mt-1 text-sm text-slate-500">
          Assign which teachers can vote on which awards. Toggle checkboxes to grant or revoke.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div>
          <label className="mr-2 text-sm font-medium text-slate-600">Filter by Department:</label>
          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">All</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <span className="text-sm text-slate-500">
          {filteredTeachers.length} teachers x {awards.length} awards
        </span>
      </div>

      {message && (
        <div className={`rounded-lg px-4 py-2 text-sm ${message.includes("Error") ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
          {message}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="sticky left-0 z-10 min-w-[180px] bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Teacher
              </th>
              {awards.map((award) => (
                <th
                  key={award.id}
                  className="px-2 py-3 text-center text-xs font-semibold text-slate-600"
                  title={`${award.name} (${award.department})`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="max-w-[80px] truncate">{award.name}</span>
                    <span className="text-[10px] text-slate-400">{award.department}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredTeachers.length === 0 ? (
              <tr>
                <td
                  colSpan={awards.length + 1}
                  className="px-4 py-8 text-center text-slate-400"
                >
                  No teachers match the filter
                </td>
              </tr>
            ) : (
              filteredTeachers.map((teacher) => (
                <tr key={teacher.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="sticky left-0 z-10 bg-white px-4 py-2.5 font-medium text-slate-900">
                    <div>
                      {teacher.name}
                      <span className="ml-2 text-xs text-slate-400">{teacher.department}</span>
                    </div>
                  </td>
                  {awards.map((award) => {
                    const key = `${teacher.id}-${award.id}`;
                    const checked = hasPermission(teacher.id, award.id);
                    return (
                      <td key={award.id} className="px-2 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(teacher.id, award.id)}
                          disabled={saving === key}
                          className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500 disabled:opacity-50"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
