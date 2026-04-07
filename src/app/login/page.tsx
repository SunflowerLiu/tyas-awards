import { signIn } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(213,164,74,0.18),_transparent_34%),linear-gradient(180deg,_#f6f2e8_0%,_#efe6d2_52%,_#e7dbc4_100%)] px-4">
      <div className="w-full max-w-md rounded-[2rem] border border-white/55 bg-white/70 px-8 py-10 shadow-[0_30px_80px_-48px_rgba(15,23,42,0.45)] backdrop-blur">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-slate-500">
            Welcome to
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-slate-950">
            TYAS End-of-Year Awards
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Sign in with your school Google account to nominate students and
            manage awards.
          </p>
        </div>

        {error === "AccessDenied" && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700">
            Your email is not registered in the system. Please contact an
            administrator if you believe this is an error.
          </div>
        )}

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
          className="mt-8"
        >
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-3 rounded-full bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in with Google
          </button>
        </form>

        {process.env.NODE_ENV !== "production" && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            <p className="mb-3 text-center font-mono text-xs uppercase tracking-[0.22em] text-slate-400">
              Dev Mode
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="/api/dev-login?email=admin@tyas.edu.tw"
                className="rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Admin
              </a>
              <a
                href="/api/dev-login?email=chen@tyas.edu.tw"
                className="rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Teacher ES
              </a>
              <a
                href="/api/dev-login?email=lin@tyas.edu.tw"
                className="rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Teacher MS
              </a>
              <a
                href="/api/dev-login?email=huang@tyas.edu.tw"
                className="rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Teacher HS
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
