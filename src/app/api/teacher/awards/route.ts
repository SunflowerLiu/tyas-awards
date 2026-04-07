import { getSession } from "@/lib/dev-auth";
import {
  getPermissionsByTeacher,
  getNominationsByTeacher,
  getStudentsByGradeRange,
  getAwardById,
} from "@/lib/db";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session?.teacher) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get("teacherId") ?? session.teacher.id;
    const awardIdFilter = searchParams.get("awardId");

    // Get assigned awards and existing nominations
    const assignedAwards = getPermissionsByTeacher(teacherId);
    const nominations = getNominationsByTeacher(teacherId);

    // Build nominations map: award_id -> nominations[]
    const nominationsByAward = new Map<
      string,
      Array<{
        id: string;
        student_id: string;
        student_name: string;
        grade: number;
        class_name: string;
        reason: string;
      }>
    >();
    for (const nom of nominations) {
      const list = nominationsByAward.get(nom.award_id) ?? [];
      list.push({
        id: nom.id,
        student_id: nom.student_id,
        student_name: nom.student_name,
        grade: nom.grade,
        class_name: nom.class_name,
        reason: nom.reason,
      });
      nominationsByAward.set(nom.award_id, list);
    }

    // Filter to a specific award if requested
    const awardsToReturn = awardIdFilter
      ? assignedAwards.filter((a) => a.id === awardIdFilter)
      : assignedAwards;

    // If filtering by awardId and not in assigned list, try loading directly
    if (awardIdFilter && awardsToReturn.length === 0) {
      const directAward = getAwardById(awardIdFilter);
      if (directAward) {
        const students = getStudentsByGradeRange(
          directAward.grade_min,
          directAward.grade_max
        );
        return Response.json({
          awards: [
            {
              award: directAward,
              students,
              nominations: nominationsByAward.get(directAward.id) ?? [],
            },
          ],
        });
      }
    }

    const awards = awardsToReturn.map((perm) => {
      const students = getStudentsByGradeRange(perm.grade_min, perm.grade_max);
      return {
        award: {
          id: perm.id,
          name: perm.name,
          description: perm.description,
          criteria: perm.criteria,
          grade_min: perm.grade_min,
          grade_max: perm.grade_max,
          max_nominees: perm.max_nominees,
          category: perm.category,
        },
        students: students.map((s) => ({
          id: s.id,
          name: s.name,
          grade: s.grade,
          class_name: s.class_name,
        })),
        nominations: nominationsByAward.get(perm.id) ?? [],
      };
    });

    return Response.json({ awards });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch teacher awards.";
    return Response.json({ message }, { status: 500 });
  }
}
