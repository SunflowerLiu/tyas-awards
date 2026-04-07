import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { getTeacherByEmail } from "./db";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      const teacher = getTeacherByEmail(user.email);
      return !!teacher;
    },
    async session({ session }) {
      if (session.user?.email) {
        const teacher = getTeacherByEmail(session.user.email);
        if (teacher) {
          (session as unknown as SessionWithTeacher).teacher = {
            id: teacher.id,
            name: teacher.name,
            email: teacher.email,
            department: teacher.department,
            isAdmin: !!teacher.is_admin,
          };
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});

export interface TeacherSession {
  id: string;
  name: string;
  email: string;
  department: string;
  isAdmin: boolean;
}

export interface SessionWithTeacher {
  user: { name?: string | null; email?: string | null; image?: string | null };
  teacher: TeacherSession;
  expires: string;
}
