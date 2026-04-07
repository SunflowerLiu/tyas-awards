import { signOut } from "@/lib/auth";
import { getSession } from "@/lib/dev-auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "./admin-sidebar";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  if (!session?.teacher?.isAdmin) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <AdminSidebar teacherName={session.teacher.name} />
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-8">
          <h2 className="text-lg font-semibold text-slate-800">
            TYAS Admin Portal
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">{session.teacher.name}</span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="rounded-lg border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Sign Out
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 overflow-auto bg-slate-50 p-8">{children}</main>
      </div>
    </div>
  );
}
