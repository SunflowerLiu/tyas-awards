import { getSession } from "@/lib/dev-auth";
import {
  getNominations,
  getTeachers,
  getAwards,
  getAwardStats,
  getTeacherStats,
  type NominationJoined,
  type AwardStats,
  type TeacherStats,
} from "@/lib/db";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

async function requireAdmin(): Promise<boolean> {
  const session = await getSession();
  return !!session?.teacher?.isAdmin;
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const type = url.searchParams.get("type") || "full";
  const format = url.searchParams.get("format") || "xlsx";

  try {
    if (format === "xlsx") {
      return await generateXlsx(type);
    } else if (format === "pdf") {
      return await generatePdf(type);
    } else {
      return Response.json({ message: "Unsupported format" }, { status: 400 });
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Export failed";
    return Response.json({ message: msg }, { status: 500 });
  }
}

async function generateXlsx(type: string): Promise<Response> {
  const XLSX = await import("xlsx");
  const wb = XLSX.utils.book_new();

  switch (type) {
    case "full": {
      const nominations = getNominations();
      const ws = XLSX.utils.json_to_sheet(
        nominations.map(formatNominationRow)
      );
      XLSX.utils.book_append_sheet(wb, ws, "All Nominations");
      break;
    }
    case "award": {
      const awards = getAwards().filter((a) => a.is_active);
      const nominations = getNominations();
      for (const award of awards) {
        const awardNoms = nominations.filter((n) => n.award_id === award.id);
        if (awardNoms.length === 0) continue;
        const ws = XLSX.utils.json_to_sheet(
          awardNoms.map(formatNominationRow)
        );
        const sheetName = award.name.slice(0, 31).replace(/[\\/*?[\]]/g, "");
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
      }
      if (wb.SheetNames.length === 0) {
        const ws = XLSX.utils.json_to_sheet([{ message: "No nominations found" }]);
        XLSX.utils.book_append_sheet(wb, ws, "Empty");
      }
      break;
    }
    case "teacher": {
      const teachers = getTeachers().filter((t) => t.is_active);
      const nominations = getNominations();
      for (const teacher of teachers) {
        const teacherNoms = nominations.filter((n) => n.teacher_id === teacher.id);
        if (teacherNoms.length === 0) continue;
        const ws = XLSX.utils.json_to_sheet(
          teacherNoms.map(formatNominationRow)
        );
        const sheetName = teacher.name.slice(0, 31).replace(/[\\/*?[\]]/g, "");
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
      }
      if (wb.SheetNames.length === 0) {
        const ws = XLSX.utils.json_to_sheet([{ message: "No nominations found" }]);
        XLSX.utils.book_append_sheet(wb, ws, "Empty");
      }
      break;
    }
    case "summary": {
      const awardStats = getAwardStats();
      const teacherStatsData = getTeacherStats();
      const wsAwards = XLSX.utils.json_to_sheet(
        awardStats.map(formatAwardStatsRow)
      );
      XLSX.utils.book_append_sheet(wb, wsAwards, "Award Summary");
      const wsTeachers = XLSX.utils.json_to_sheet(
        teacherStatsData.map(formatTeacherStatsRow)
      );
      XLSX.utils.book_append_sheet(wb, wsTeachers, "Teacher Summary");
      break;
    }
    default: {
      const nominations = getNominations();
      const ws = XLSX.utils.json_to_sheet(
        nominations.map(formatNominationRow)
      );
      XLSX.utils.book_append_sheet(wb, ws, "All Nominations");
    }
  }

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new Response(buf, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="tyas-${type}-report.xlsx"`,
    },
  });
}

async function generatePdf(type: string): Promise<Response> {
  const { jsPDF } = await import("jspdf");
  const autoTableModule = await import("jspdf-autotable");
  const autoTable = autoTableModule.default;

  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(18);
  doc.text("TYAS Awards Report", 14, 20);
  doc.setFontSize(10);
  doc.text(`Report Type: ${type} | Generated: ${new Date().toISOString().slice(0, 10)}`, 14, 28);

  switch (type) {
    case "full": {
      const nominations = getNominations();
      autoTable(doc, {
        startY: 35,
        head: [["Teacher", "Award", "Student", "Grade", "Class", "Reason", "Status"]],
        body: nominations.map((n) => [
          n.teacher_name || "",
          n.award_name,
          n.student_name,
          String(n.grade),
          n.class_name,
          n.reason.slice(0, 60),
          n.status,
        ]),
        styles: { fontSize: 7 },
        headStyles: { fillColor: [15, 23, 42] },
      });
      break;
    }
    case "award": {
      const awards = getAwards().filter((a) => a.is_active);
      const nominations = getNominations();
      let startY = 35;
      for (const award of awards) {
        const awardNoms = nominations.filter((n) => n.award_id === award.id);
        if (awardNoms.length === 0) continue;
        if (startY > 160) {
          doc.addPage();
          startY = 20;
        }
        doc.setFontSize(12);
        doc.text(award.name, 14, startY);
        startY += 5;
        autoTable(doc, {
          startY,
          head: [["Teacher", "Student", "Grade", "Class", "Reason", "Status"]],
          body: awardNoms.map((n) => [
            n.teacher_name || "",
            n.student_name,
            String(n.grade),
            n.class_name,
            n.reason.slice(0, 60),
            n.status,
          ]),
          styles: { fontSize: 7 },
          headStyles: { fillColor: [15, 23, 42] },
        });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        startY = (doc as any).lastAutoTable?.finalY + 10 || startY + 30;
      }
      break;
    }
    case "teacher": {
      const teachers = getTeachers().filter((t) => t.is_active);
      const nominations = getNominations();
      let startY = 35;
      for (const teacher of teachers) {
        const teacherNoms = nominations.filter((n) => n.teacher_id === teacher.id);
        if (teacherNoms.length === 0) continue;
        if (startY > 160) {
          doc.addPage();
          startY = 20;
        }
        doc.setFontSize(12);
        doc.text(`${teacher.name} (${teacher.department})`, 14, startY);
        startY += 5;
        autoTable(doc, {
          startY,
          head: [["Award", "Student", "Grade", "Class", "Reason", "Status"]],
          body: teacherNoms.map((n) => [
            n.award_name,
            n.student_name,
            String(n.grade),
            n.class_name,
            n.reason.slice(0, 60),
            n.status,
          ]),
          styles: { fontSize: 7 },
          headStyles: { fillColor: [15, 23, 42] },
        });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        startY = (doc as any).lastAutoTable?.finalY + 10 || startY + 30;
      }
      break;
    }
    case "summary": {
      const awardStats = getAwardStats();
      const teacherStatsData = getTeacherStats();
      autoTable(doc, {
        startY: 35,
        head: [["Award", "Category", "Dept", "Nominations", "Approved", "Assigned Teachers", "Voted Teachers"]],
        body: awardStats.map((a) => [
          a.name,
          a.category,
          a.department,
          String(a.nomination_count),
          String(a.approved_count),
          String(a.assigned_teachers),
          String(a.voted_teachers),
        ]),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [15, 23, 42] },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const afterAwards = (doc as any).lastAutoTable?.finalY + 15 || 100;
      doc.setFontSize(14);
      doc.text("Teacher Summary", 14, afterAwards);
      autoTable(doc, {
        startY: afterAwards + 5,
        head: [["Teacher", "Department", "Assigned Awards", "Nominated Awards", "Completion %"]],
        body: teacherStatsData.map((t) => [
          t.name,
          t.department,
          String(t.assigned_awards),
          String(t.nominated_awards),
          t.assigned_awards > 0
            ? `${Math.round((t.nominated_awards / t.assigned_awards) * 100)}%`
            : "N/A",
        ]),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [15, 23, 42] },
      });
      break;
    }
  }

  const pdfBuffer = doc.output("arraybuffer");

  return new Response(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="tyas-${type}-report.pdf"`,
    },
  });
}

function formatNominationRow(n: NominationJoined) {
  return {
    Teacher: n.teacher_name || "",
    Award: n.award_name,
    Student: n.student_name,
    Grade: n.grade,
    Class: n.class_name,
    Reason: n.reason,
    Status: n.status,
    "Created At": n.created_at,
  };
}

function formatAwardStatsRow(a: AwardStats) {
  return {
    Award: a.name,
    Category: a.category,
    Department: a.department,
    "Grade Range": `${a.grade_min}-${a.grade_max}`,
    Nominations: a.nomination_count,
    Approved: a.approved_count,
    "Assigned Teachers": a.assigned_teachers,
    "Voted Teachers": a.voted_teachers,
    "Coverage %":
      a.assigned_teachers > 0
        ? `${Math.round((a.voted_teachers / a.assigned_teachers) * 100)}%`
        : "N/A",
  };
}

function formatTeacherStatsRow(t: TeacherStats) {
  return {
    Teacher: t.name,
    Email: t.email,
    Department: t.department,
    "Assigned Awards": t.assigned_awards,
    "Nominated Awards": t.nominated_awards,
    "Completion %":
      t.assigned_awards > 0
        ? `${Math.round((t.nominated_awards / t.assigned_awards) * 100)}%`
        : "N/A",
  };
}
