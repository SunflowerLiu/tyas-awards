import { getSession } from "@/lib/dev-auth";
import { createNomination, deleteNomination } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.teacher) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { award_id, student_id, reason } = body as {
      award_id?: string;
      student_id?: string;
      reason?: string;
    };

    if (!award_id || !student_id) {
      return Response.json(
        { message: "Missing required fields: award_id and student_id." },
        { status: 400 }
      );
    }

    const id = createNomination({
      teacher_id: session.teacher.id,
      award_id,
      student_id,
      reason: reason ?? "",
    });

    return Response.json({ id, message: "Nomination created." });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create nomination.";

    // Handle unique constraint violation
    if (message.includes("UNIQUE constraint")) {
      return Response.json(
        { message: "This student has already been nominated for this award by you." },
        { status: 409 }
      );
    }

    return Response.json({ message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session?.teacher) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id } = body as { id?: string };

    if (!id) {
      return Response.json(
        { message: "Missing required field: id." },
        { status: 400 }
      );
    }

    deleteNomination(id);

    return Response.json({ message: "Nomination removed." });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete nomination.";
    return Response.json({ message }, { status: 500 });
  }
}
