import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { auth } from "@/auth";
import { PREVIEW_COOKIE, setSitePreview, clearSitePreview } from "@/lib/site-preview";

const ALLOWED_ROLES = ["REGIONAL_ADMIN", "LOCAL_ADMIN"];

export async function POST(request: Request) {
  const session = await auth();
  const role = session?.user?.role;
  if (!role || !ALLOWED_ROLES.includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let sections: Record<string, unknown>;
  try {
    const body = await request.json();
    sections = body?.sections;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!sections || typeof sections !== "object") {
    return NextResponse.json({ error: "Missing sections" }, { status: 400 });
  }

  const token = randomUUID();
  await setSitePreview(token, sections);

  const cookieStore = await cookies();
  cookieStore.set(PREVIEW_COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 30 * 60,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const session = await auth();
  const role = session?.user?.role;
  if (!role || !ALLOWED_ROLES.includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(PREVIEW_COOKIE)?.value;
  if (token) await clearSitePreview(token);
  cookieStore.delete(PREVIEW_COOKIE);

  return NextResponse.json({ ok: true });
}
