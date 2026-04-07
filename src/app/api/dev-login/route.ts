import { NextRequest, NextResponse } from "next/server";
import { getTeacherByEmail, getTeachers, initDb } from "@/lib/db";

// Dev-only login bypass: GET /api/dev-login?email=xxx
// Returns a redirect with a cookie that the middleware can read
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  initDb();
  const email = request.nextUrl.searchParams.get("email");

  if (!email) {
    // List available teachers
    const teachers = getTeachers();
    return NextResponse.json({
      message: "Provide ?email= to log in. Available teachers:",
      teachers: teachers.map(t => ({ name: t.name, email: t.email, department: t.department, isAdmin: !!t.is_admin })),
    });
  }

  const teacher = getTeacherByEmail(email);
  if (!teacher) {
    return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
  }

  const sessionData = JSON.stringify({
    id: teacher.id,
    name: teacher.name,
    email: teacher.email,
    department: teacher.department,
    isAdmin: !!teacher.is_admin,
  });

  const redirectUrl = teacher.is_admin ? "/admin" : "/teacher";
  const response = NextResponse.redirect(new URL(redirectUrl, request.url));
  response.cookies.set("dev-session", sessionData, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
  });

  return response;
}
