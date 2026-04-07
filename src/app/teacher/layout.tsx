import Link from "next/link";
import { signOut } from "@/lib/auth";
import { getSession } from "@/lib/dev-auth";

export default async function TeacherLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  const teacher = session?.teacher;

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,_#f8f2e9_0%,_#f4ead8_48%,_#ecdfc7_100%)] text-slate-900">
      <header className="border-b border-slate-900/8 bg-white/72 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/teacher" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold text-white">
              T
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[-0.02em] text-slate-950">
                TYAS Awards
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                Teacher Portal
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {teacher && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-slate-700">
                  {teacher.name}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-amber-900">
                  {teacher.department}
                </span>
              </div>
            )}
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="rounded-full border border-slate-900/10 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">{children}</div>
    </div>
  );
}
