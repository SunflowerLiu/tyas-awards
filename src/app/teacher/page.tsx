import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/dev-auth";
import {
  getPermissionsByTeacher,
  getNominationsByTeacher,
  type Award,
  type NominationJoined,
} from "@/lib/db";

const CATEGORY_LABELS: Record<string, string> = {
  general: "General Awards",
  academic_core: "Academic Core",
  academic_specialty: "Academic Specialty",
  character: "Character Awards",
  service: "Service Awards",
  arts: "Arts Awards",
  athletics: "Athletics Awards",
};

const CATEGORY_ORDER = [
  "general",
  "academic_core",
  "academic_specialty",
  "character",
  "service",
  "arts",
  "athletics",
];

function gradeRangeLabel(min: number, max: number): string {
  if (min === max) return `Grade ${min}`;
  return `Grades ${min}–${max}`;
}

export default async function TeacherDashboardPage() {
  const session = await getSession();

  if (!session?.teacher) {
    redirect("/login");
  }

  const teacher = session.teacher;
  const assignedAwards = getPermissionsByTeacher(teacher.id);
  const nominations = getNominationsByTeacher(teacher.id);

  // Build a map: award_id -> nominations for that award
  const nominationsByAward = new Map<string, NominationJoined[]>();
  for (const nom of nominations) {
    const list = nominationsByAward.get(nom.award_id) ?? [];
    list.push(nom);
    nominationsByAward.set(nom.award_id, list);
  }

  // Group awards by category
  const awardsByCategory = new Map<string, (Award & { permission_id: string })[]>();
  for (const perm of assignedAwards) {
    const category = perm.category || "general";
    const list = awardsByCategory.get(category) ?? [];
    list.push({ ...perm, permission_id: perm.id });
    awardsByCategory.set(category, list);
  }

  // Sort categories
  const sortedCategories = [...awardsByCategory.keys()].sort(
    (a, b) =>
      (CATEGORY_ORDER.indexOf(a) === -1 ? 99 : CATEGORY_ORDER.indexOf(a)) -
      (CATEGORY_ORDER.indexOf(b) === -1 ? 99 : CATEGORY_ORDER.indexOf(b))
  );

  // Progress stats
  const totalAwards = assignedAwards.length;
  const nominatedAwards = new Set(nominations.map((n) => n.award_id)).size;
  const progressPercent = totalAwards > 0 ? Math.round((nominatedAwards / totalAwards) * 100) : 0;

  return (
    <div className="grid gap-8">
      {/* Progress section */}
      <section className="rounded-[2rem] border border-white/60 bg-white/82 p-6 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-slate-500">
              Nomination Progress
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
              {nominatedAwards} of {totalAwards} awards nominated
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-900">
            {progressPercent}% complete
          </span>
        </div>
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-amber-500 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </section>

      {/* Awards grouped by category */}
      {sortedCategories.map((category) => {
        const awards = awardsByCategory.get(category) ?? [];

        return (
          <section key={category}>
            <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-slate-500">
              {CATEGORY_LABELS[category] ?? category}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {awards.map((award) => {
                const awardNominations = nominationsByAward.get(award.id) ?? [];
                const count = awardNominations.length;
                const isFull = count >= award.max_nominees;

                return (
                  <Link
                    key={award.id}
                    href={`/teacher/nominate/${award.id}`}
                    className="group rounded-[1.5rem] border border-slate-900/8 bg-white/82 px-5 py-5 shadow-sm transition hover:border-amber-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-lg font-semibold text-slate-950 group-hover:text-amber-900">
                        {award.name}
                      </h4>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {gradeRangeLabel(award.grade_min, award.grade_max)}
                      </span>
                    </div>

                    {award.description && (
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                        {award.description}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isFull
                              ? "bg-emerald-100 text-emerald-800"
                              : count > 0
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {count} / {award.max_nominees} nominated
                        </span>
                      </div>
                      <span className="text-xs font-medium text-slate-400 group-hover:text-amber-600">
                        {isFull ? "View" : "Nominate"} &rarr;
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      {totalAwards === 0 && (
        <section className="rounded-[2rem] border border-white/60 bg-white/82 p-10 text-center shadow-[0_30px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur">
          <p className="text-sm text-slate-500">
            No awards have been assigned to you yet. Please contact an
            administrator if you believe this is an error.
          </p>
        </section>
      )}
    </div>
  );
}
