import { getSession } from "@/lib/dev-auth";
import {
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getStudents, createStudent, updateStudent, deleteStudent,
  getAwards, createAward, updateAward, deleteAward,
  getPermissions, createPermission, deletePermissionByTeacherAward,
} from "@/lib/db";
import { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ entity: string }> };

async function requireAdmin(): Promise<boolean> {
  const session = await getSession();
  return !!session?.teacher?.isAdmin;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  if (!(await requireAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { entity } = await context.params;

  try {
    switch (entity) {
      case "teachers":
        return Response.json(getTeachers());
      case "students":
        return Response.json(getStudents());
      case "awards":
        return Response.json(getAwards());
      case "permissions":
        return Response.json(getPermissions());
      default:
        return Response.json({ message: "Unknown entity" }, { status: 404 });
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: msg }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  if (!(await requireAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { entity } = await context.params;
  const body = await request.json();

  try {
    switch (entity) {
      case "teachers": {
        const id = createTeacher({
          name: body.name,
          email: body.email,
          department: body.department,
          is_admin: body.is_admin ? 1 : 0,
          is_active: body.is_active !== false ? 1 : 0,
        });
        return Response.json({ id }, { status: 201 });
      }
      case "students": {
        const id = createStudent({
          name: body.name,
          grade: Number(body.grade),
          class_name: body.class_name,
          department: body.department,
          is_active: body.is_active !== false ? 1 : 0,
        });
        return Response.json({ id }, { status: 201 });
      }
      case "awards": {
        const id = createAward({
          name: body.name,
          category: body.category,
          grade_min: Number(body.grade_min),
          grade_max: Number(body.grade_max),
          department: body.department,
          description: body.description || "",
          criteria: body.criteria || "",
          max_nominees: Number(body.max_nominees) || 2,
          is_active: body.is_active !== false ? 1 : 0,
          sort_order: Number(body.sort_order) || 0,
        });
        return Response.json({ id }, { status: 201 });
      }
      case "permissions": {
        const id = createPermission(body.teacher_id, body.award_id);
        return Response.json({ id }, { status: 201 });
      }
      default:
        return Response.json({ message: "Unknown entity" }, { status: 404 });
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: msg }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  if (!(await requireAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { entity } = await context.params;
  const body = await request.json();

  if (!body.id) {
    return Response.json({ message: "Missing id" }, { status: 400 });
  }

  try {
    switch (entity) {
      case "teachers":
        updateTeacher(body.id, body);
        return Response.json({ ok: true });
      case "students":
        updateStudent(body.id, body);
        return Response.json({ ok: true });
      case "awards":
        updateAward(body.id, body);
        return Response.json({ ok: true });
      default:
        return Response.json({ message: "Unknown entity or PUT not supported" }, { status: 404 });
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: msg }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  if (!(await requireAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { entity } = await context.params;
  const url = new URL(request.url);

  try {
    switch (entity) {
      case "teachers": {
        const id = url.searchParams.get("id");
        if (!id) return Response.json({ message: "Missing id" }, { status: 400 });
        deleteTeacher(id);
        return Response.json({ ok: true });
      }
      case "students": {
        const id = url.searchParams.get("id");
        if (!id) return Response.json({ message: "Missing id" }, { status: 400 });
        deleteStudent(id);
        return Response.json({ ok: true });
      }
      case "awards": {
        const id = url.searchParams.get("id");
        if (!id) return Response.json({ message: "Missing id" }, { status: 400 });
        deleteAward(id);
        return Response.json({ ok: true });
      }
      case "permissions": {
        const teacherId = url.searchParams.get("teacherId");
        const awardId = url.searchParams.get("awardId");
        if (!teacherId || !awardId) {
          return Response.json({ message: "Missing teacherId or awardId" }, { status: 400 });
        }
        deletePermissionByTeacherAward(teacherId, awardId);
        return Response.json({ ok: true });
      }
      default:
        return Response.json({ message: "Unknown entity" }, { status: 404 });
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: msg }, { status: 500 });
  }
}
