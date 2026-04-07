import { redirect } from "next/navigation";
import { getSession } from "@/lib/dev-auth";

export default async function HomePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.teacher.isAdmin) {
    redirect("/admin");
  }

  redirect("/teacher");
}
