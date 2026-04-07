import { getTeacherStats, getAwardStats } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MonitorPage() {
  const teacherStats = getTeacherStats();
  const awardStats = getAwardStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Monitoring</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track voting progress across teachers and awards
        </p>
      </div>

      {/* Teacher Voting Progress */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Teacher Voting Progress</h2>
        <p className="mt-1 text-sm text-slate-500">
          Shows each teacher&apos;s assigned vs completed awards
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Teacher</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-center">Assigned</th>
                <th className="px-4 py-3 text-center">Completed</th>
                <th className="px-4 py-3 text-center">Completion</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {teacherStats.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No teacher data available
                  </td>
                </tr>
              ) : (
                teacherStats.map((t) => {
                  const pct =
                    t.assigned_awards > 0
                      ? Math.round((t.nominated_awards / t.assigned_awards) * 100)
                      : 0;
                  const status =
                    t.assigned_awards === 0
                      ? "none"
                      : pct === 100
                        ? "complete"
                        : pct > 0
                          ? "partial"
                          : "none";

                  return (
                    <tr
                      key={t.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {t.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{t.department}</td>
                      <td className="px-4 py-3 text-center text-slate-700">
                        {t.assigned_awards}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-700">
                        {t.nominated_awards}
                      </td>
                      <td className="px-4 py-3 text-center font-medium text-slate-900">
                        {pct}%
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-2 w-full min-w-[100px] overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all ${
                              status === "complete"
                                ? "bg-emerald-500"
                                : status === "partial"
                                  ? "bg-amber-500"
                                  : "bg-slate-300"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                            status === "complete"
                              ? "bg-emerald-50 text-emerald-700"
                              : status === "partial"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-600"
                          }`}
                        >
                          {status === "complete"
                            ? "Complete"
                            : status === "partial"
                              ? "In Progress"
                              : "Not Started"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-Award Nomination Status */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Per-Award Nomination Status
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Color-coded overview of nominations received per award
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Award</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Dept</th>
                <th className="px-4 py-3">Grades</th>
                <th className="px-4 py-3 text-center">Nominations</th>
                <th className="px-4 py-3 text-center">Approved</th>
                <th className="px-4 py-3 text-center">Teachers Assigned</th>
                <th className="px-4 py-3 text-center">Teachers Voted</th>
                <th className="px-4 py-3 text-center">Coverage</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {awardStats.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-400">
                    No award data available
                  </td>
                </tr>
              ) : (
                awardStats.map((a) => {
                  const coveragePct =
                    a.assigned_teachers > 0
                      ? Math.round((a.voted_teachers / a.assigned_teachers) * 100)
                      : 0;
                  const status =
                    a.nomination_count === 0
                      ? "none"
                      : coveragePct === 100
                        ? "complete"
                        : "partial";

                  return (
                    <tr
                      key={a.id}
                      className={`border-b border-slate-100 ${
                        status === "complete"
                          ? "bg-emerald-50/30"
                          : status === "partial"
                            ? "bg-amber-50/30"
                            : "bg-red-50/30"
                      }`}
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {a.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{a.category}</td>
                      <td className="px-4 py-3 text-slate-600">{a.department}</td>
                      <td className="px-4 py-3 text-slate-600">
                        G{a.grade_min}-{a.grade_max}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-700">
                        {a.nomination_count}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-700">
                        {a.approved_count}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-700">
                        {a.assigned_teachers}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-700">
                        {a.voted_teachers}
                      </td>
                      <td className="px-4 py-3 text-center font-medium text-slate-900">
                        {coveragePct}%
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                            status === "complete"
                              ? "bg-emerald-100 text-emerald-700"
                              : status === "partial"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-600"
                          }`}
                        >
                          {status === "complete"
                            ? "Complete"
                            : status === "partial"
                              ? "Partial"
                              : "No Nominations"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <SummaryCard
          label="Total Teachers Tracked"
          value={teacherStats.length}
          color="bg-blue-50 text-blue-700 border-blue-200"
        />
        <SummaryCard
          label="Fully Complete"
          value={
            teacherStats.filter(
              (t) => t.assigned_awards > 0 && t.nominated_awards >= t.assigned_awards
            ).length
          }
          color="bg-emerald-50 text-emerald-700 border-emerald-200"
        />
        <SummaryCard
          label="In Progress"
          value={
            teacherStats.filter(
              (t) => t.nominated_awards > 0 && t.nominated_awards < t.assigned_awards
            ).length
          }
          color="bg-amber-50 text-amber-700 border-amber-200"
        />
        <SummaryCard
          label="Not Started"
          value={
            teacherStats.filter(
              (t) => t.assigned_awards > 0 && t.nominated_awards === 0
            ).length
          }
          color="bg-red-50 text-red-600 border-red-200"
        />
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className={`rounded-xl border px-5 py-5 ${color}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
