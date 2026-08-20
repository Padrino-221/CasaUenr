import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { Role } from "@prisma/client";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: Role;
  regionId?: string | null;
  churchId?: string | null;
};

/** Returns the session user, redirecting to /login when unauthenticated. */
export async function requireAuth(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user as SessionUser;
}

/**
 * Ensures the session user holds one of the allowed roles.
 * Redirects to the user's own dashboard otherwise.
 */
export async function requireRoles(allowed: Role[]): Promise<SessionUser> {
  const user = await requireAuth();

  if (!allowed.includes(user.role)) {
    redirect(roleHome(user.role));
  }

  return user;
}

/** Home dashboard path for a given role. */
export function roleHome(role: Role): string {
  if (role === "REGIONAL_ADMIN") return "/admin/regional";
  if (role === "LOCAL_ADMIN") return "/admin/local";
  if (role === "CONTENT_MANAGER") return "/admin/content";
  return "/admin/local";
}
