"use client";

import { useState, useEffect, useTransition } from "react";
import Link from "next/link";

type AwardInfo = {
  id: string;
  name: string;
  description: string;
  criteria: string;
  grade_min: number;
  grade_max: number;
  max_nominees: number;
  category: string;
};

type StudentInfo = {
  id: string;
  name: string;
  grade: number;
  class_name: string;
};

type NominationInfo = {
  id: string;
  student_id: string;
  student_name: string;
  grade: number;
  class_name: string;
  reason: string;
};

type TeacherAwardsResponse = {
  awards: Array<{
    award: AwardInfo;
    students: StudentInfo[];
    nominations: NominationInfo[];
  }>;
};

function gradeRangeLabel(min: number, max: number): string {
  if (min === max) return `Grade ${min}`;
  return `Grades ${min}–${max}`;
}

export default function NominateAwardPage({
  params,
}: {
  params: Promise<{ awardId: string }>;
}) {
  const [awardId, setAwardId] = useState<string>("");
  const [award, setAward] = useState<AwardInfo | null>(null);
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [nominations, setNominations] = useState<NominationInfo[]>([]);
  const [search, setSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Resolve params promise
  useEffect(() => {
    params.then(({ awardId: id }) => setAwardId(id));
  }, [params]);

  // Fetch award data
  useEffect(() => {
    if (!awardId) return;

    async function fetchData() {
      try {
        const res = await fetch(`/api/teacher/awards?awardId=${awardId}`);
        if (!res.ok) throw new Error("Failed to load award data");
        const data = (await res.json()) as TeacherAwardsResponse;
        const entry = data.awards?.[0];
        if (entry) {
          setAward(entry.award);
          setStudents(entry.students);
          setNominations(entry.nominations);
        }
      } catch {
        setError("Failed to load award information.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [awardId]);

  const nominatedStudentIds = new Set(nominations.map((n) => n.student_id));
  const availableStudents = students.filter(
    (s) => !nominatedStudentIds.has(s.id)
  );

  const filteredStudents = search.trim()
    ? availableStudents.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.class_name.toLowerCase().includes(search.toLowerCase()) ||
          String(s.grade).includes(search)
      )
    : availableStudents;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudentId || !award) return;

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/nominations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            award_id: awardId,
            student_id: selectedStudentId,
            reason: reason.trim(),
          }),
        });

        if (!res.ok) {
          const body = await res.json();
          throw new Error(body.message ?? "Nomination failed");
        }

        const result = await res.json();
        const student = students.find((s) => s.id === selectedStudentId);

        // Add to local nominations list
        setNominations((prev) => [
          ...prev,
          {
            id: result.id,
            student_id: selectedStudentId,
            student_name: student?.name ?? "",
            grade: student?.grade ?? 0,
            class_name: student?.class_name ?? "",
            reason: reason.trim(),
          },
        ]);

        setSelectedStudentId("");
        setReason("");
        setSearch("");
        setSuccess(`${student?.name} has been nominated successfully.`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Nomination failed");
      }
    });
  }

  async function handleRemove(nominationId: string) {
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/nominations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: nominationId }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.message ?? "Failed to remove nomination");
      }

      setNominations((prev) => prev.filter((n) => n.id !== nominationId));
      setSuccess("Nomination removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove nomination");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-slate-500">Loading award...</p>
      </div>
    );
  }

  if (!award) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-sm text-slate-500">Award not found.</p>
        <Link
          href="/teacher"
          className="rounded-full border border-slate-900/10 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white"
        >
          Back to dashboard
        </Link>
      </div>
    );
  }

  const isFull = nominations.length >= award.max_nominees;

  return (
    <div className="grid gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-slate-500">
            Nominate Students
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
            {award.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {gradeRangeLabel(award.grade_min, award.grade_max)}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isFull
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {nominations.length} / {award.max_nominees} nominated
            </span>
          </div>
        </div>
        <Link
          href="/teacher"
          className="inline-flex items-center rounded-full border border-slate-900/10 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white"
        >
          &larr; Back to dashboard
        </Link>
      </div>

      {/* Award info */}
      {(award.criteria || award.description) && (
        <section className="rounded-[2rem] border border-slate-900/8 bg-slate-950 p-6 text-white shadow-[0_30px_80px_-50px_rgba(15,23,42,0.5)]">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-slate-400">
            Award Criteria
          </p>
          {award.description && (
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {award.description}
            </p>
          )}
          {award.criteria && (
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {award.criteria}
            </p>
          )}
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Nomination form */}
        <section className="rounded-[2rem] border border-white/60 bg-white/82 p-6 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-slate-500">
            Select Student
          </p>

          {error && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              {success}
            </div>
          )}

          {isFull ? (
            <p className="mt-4 text-sm text-slate-600">
              Maximum number of nominations reached for this award.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="student-search"
                  className="text-sm font-semibold text-slate-900"
                >
                  Search students
                </label>
                <input
                  id="student-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by name, class, or grade..."
                  className="mt-2 w-full rounded-2xl border border-slate-900/10 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-500"
                />
              </div>

              <div>
                <label
                  htmlFor="student-select"
                  className="text-sm font-semibold text-slate-900"
                >
                  Student
                </label>
                <select
                  id="student-select"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-900/10 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-500"
                >
                  <option value="">-- Select a student --</option>
                  {filteredStudents.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} | Grade {student.grade} | {student.class_name}
                    </option>
                  ))}
                </select>
                {filteredStudents.length === 0 && search.trim() && (
                  <p className="mt-2 text-xs text-slate-500">
                    No matching students found.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reason"
                  className="text-sm font-semibold text-slate-900"
                >
                  Reason{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  placeholder="Why does this student deserve this award?"
                  className="mt-2 w-full rounded-2xl border border-slate-900/10 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={isPending || !selectedStudentId}
                className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {isPending ? "Submitting..." : "Submit Nomination"}
              </button>
            </form>
          )}
        </section>

        {/* Existing nominations */}
        <section className="rounded-[2rem] border border-white/60 bg-white/82 p-6 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-slate-500">
            Current Nominations ({nominations.length})
          </p>

          {nominations.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No nominations yet for this award.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {nominations.map((nom) => (
                <div
                  key={nom.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-slate-900/8 bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {nom.student_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Grade {nom.grade} | {nom.class_name}
                    </p>
                    {nom.reason && (
                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        {nom.reason}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(nom.id)}
                    className="shrink-0 rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
