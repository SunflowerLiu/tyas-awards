import Link from "next/link";
import { getAwardStats, getTeacherStats, getTeachers, getStudents, getAwards, getNominations } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const teachers = getTeachers();
  const students = getStudents();
  const awards = getAwards();
  const nominations = getNominations();
  const awardStats = getAwardStats();
  const teacherStats = getTeacherStats();

  const summaryCards = [
    { label: "Total Teachers", value: teachers.length, color: "bg-blue-50 text-blue-700 border-blue-200" },
    { label: "Total Students", value: students.length, color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { label: "Active Awards", value: awards.filter((a) => a.is_active).length, color: "bg-amber-50 text-amber-700 border-amber-200" },
    { label: "Total Nominations", value: nominations.length, color: "bg-purple-50 text-purple-700 border-purple-200" },
  ];

  const quickLinks = [
    { href: "/admin/teachers", label: "Manage Teachers", desc: "Add, edit, or remove teachers" },
    { href: "/admin/students", label: "Manage Students", desc: "Student roster management" },
    { href: "/admin/awards", label: "Manage Awards", desc: "Configure award categories" },
    { href: "/admin/permissions", label: "Voting Permissions", desc: "Assign awards to teachers" },
    { href: "/admin/monitor", label: "Monitor Progress", desc: "Track voting completion" },
    { href: "/admin/reports", label: "Generate Reports", desc: "Export results and data" },
  ];

  const categories = [...new Set(awardStats.map((a) => a.category))];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Overview of the TYAS Awards system</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border px-5 py-5 ${card.color}`}
          >
            <p className="text-sm font-medium opacity-80">{card.label}</p>
            <p className="mt-2 text-3xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Award Completion Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Award Completion by Category</h2>
        <p className="mt-1 text-sm text-slate-500">
          Progress bars show nomination coverage per award category
        </p>
        <div className="mt-6 space-y-4">
          {categories.map((category) => {
            const catAwards = awardStats.filter((a) => a.category === category);
            const totalNominations = catAwards.reduce((sum, a) => sum + a.nomination_count, 0);
            const totalAssigned = catAwards.reduce((sum, a) => sum + a.assigned_teachers, 0);
            const totalVoted = catAwards.reduce((sum, a) => sum + a.voted_teachers, 0);
            const pct = totalAssigned > 0 ? Math.round((totalVoted / totalAssigned) * 100) : 0;

            return (
              <div key={category}>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{category}</span>
                  <span className="text-xs text-slate-500">
                    {totalNominations} nominations | {pct}% teachers voted
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Award Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Per-Award Status</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2">Award</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Dept</th>
                <th className="px-3 py-2 text-right">Nominations</th>
                <th className="px-3 py-2 text-right">Approved</th>
                <th className="px-3 py-2 text-right">Teachers Assigned</th>
                <th className="px-3 py-2 text-right">Teachers Voted</th>
              </tr>
            </thead>
            <tbody>
              {awardStats.map((a) => (
                <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-medium text-slate-900">{a.name}</td>
                  <td className="px-3 py-2.5 text-slate-600">{a.category}</td>
                  <td className="px-3 py-2.5 text-slate-600">{a.department}</td>
                  <td className="px-3 py-2.5 text-right text-slate-700">{a.nomination_count}</td>
                  <td className="px-3 py-2.5 text-right text-slate-700">{a.approved_count}</td>
                  <td className="px-3 py-2.5 text-right text-slate-700">{a.assigned_teachers}</td>
                  <td className="px-3 py-2.5 text-right text-slate-700">{a.voted_teachers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Teacher Stats Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Teacher Voting Summary</h2>
        <p className="mt-1 text-sm text-slate-500">Active non-admin teachers and their progress</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teacherStats.slice(0, 9).map((t) => {
            const pct = t.assigned_awards > 0 ? Math.round((t.nominated_awards / t.assigned_awards) * 100) : 0;
            return (
              <div key={t.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="text-sm font-medium text-slate-800">{t.name}</p>
                <p className="text-xs text-slate-500">{t.department} | {t.nominated_awards}/{t.assigned_awards} awards</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          {teacherStats.length > 9 && (
            <Link
              href="/admin/monitor"
              className="flex items-center justify-center rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-500 transition hover:bg-white"
            >
              View all {teacherStats.length} teachers
            </Link>
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Quick Links</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-amber-300 hover:shadow-sm"
            >
              <p className="font-semibold text-slate-900 group-hover:text-amber-700">
                {link.label}
              </p>
              <p className="mt-1 text-sm text-slate-500">{link.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
