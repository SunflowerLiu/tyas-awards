import { cookies } from "next/headers";
import { auth, type SessionWithTeacher, type TeacherSession } from "./auth";

// In development, check for dev-session cookie as a fallback
export async function getSession(): Promise<{ teacher: TeacherSession } | null> {
  // Try NextAuth first
  const session = await auth();
  if (session?.user?.email) {
    const s = session as unknown as SessionWithTeacher;
    if (s.teacher) return { teacher: s.teacher };
  }

  // Fallback: dev-session cookie (dev only)
  if (process.env.NODE_ENV !== "production") {
    const cookieStore = await cookies();
    const devCookie = cookieStore.get("dev-session");
    if (devCookie?.value) {
      try {
        const teacher = JSON.parse(devCookie.value) as TeacherSession;
        if (teacher.id && teacher.email) {
          return { teacher };
        }
      } catch {
        // invalid cookie
      }
    }
  }

  return null;
}
