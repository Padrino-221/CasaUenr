import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  session: {
    strategy: "jwt",
    // Short JWT lifetime limits the window for stale role claims.
    maxAge: 4 * 60 * 60, // 4 hours in seconds
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async jwt({ token, user }: any) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.regionId = user.regionId;
        token.churchId = user.churchId;
      }
      return token;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async session({ session, token }: any) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.regionId = token.regionId;
        session.user.churchId = token.churchId;
      }
      return session;
    },
  },
  providers: [], // Empty array; credentials provider appended in auth.ts
} satisfies NextAuthConfig;
