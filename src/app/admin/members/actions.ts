"use server";

import { db } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guards";
import { recordAudit } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import crypto from "crypto";

/** Generate a new registration link for the local admin's church */
export async function generateRegistrationLink(expiresInDays: number = 30) {
  const user = await requireAuth();
  if (user.role !== "LOCAL_ADMIN" && user.role !== "REGIONAL_ADMIN") {
    throw new Error("Unauthorized");
  }

  const churchId = user.churchId;
  if (!churchId) {
    throw new Error("No church assigned to your account");
  }

  const token = crypto.randomBytes(16).toString("hex");
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);

  const link = await db.registrationLink.create({
    data: {
      token,
      churchId,
      createdById: user.id,
      expiresAt,
      maxSubmissions: 999999,
    },
  });

  revalidatePath("/admin/members");

  await recordAudit({
    userId: user.id,
    action: "LINK_CREATE",
    entity: "REGISTRATION_LINK",
    entityId: link.id,
    metadata: { expiresInDays },
  });

  return link;
}

/** Deactivate a registration link */
export async function revokeRegistrationLink(linkId: string) {
  const user = await requireAuth();
  if (user.role !== "LOCAL_ADMIN" && user.role !== "REGIONAL_ADMIN") {
    throw new Error("Unauthorized");
  }

  await db.registrationLink.update({
    where: { id: linkId },
    data: { active: false },
  });

  await recordAudit({
    userId: user.id,
    action: "LINK_REVOKE",
    entity: "REGISTRATION_LINK",
    entityId: linkId,
  });

  revalidatePath("/admin/members");
}

/** Get all registration links for the current church */
export async function getRegistrationLinks() {
  const user = await requireAuth();
  if (user.role !== "LOCAL_ADMIN" && user.role !== "REGIONAL_ADMIN") {
    throw new Error("Unauthorized");
  }

  const churchId = user.churchId;
  if (!churchId) return [];

  return db.registrationLink.findMany({
    where: { churchId },
    orderBy: { createdAt: "desc" },
  });
}

/** Public: Validate a registration token and return church info */
export async function validateRegistrationToken(token: string) {
  const link = await db.registrationLink.findUnique({
    where: { token },
    include: { church: { select: { name: true, id: true } } },
  });

  if (!link) return { valid: false, error: "Invalid registration link" };
  if (!link.active) return { valid: false, error: "This link has been deactivated" };
  if (new Date() > link.expiresAt) return { valid: false, error: "This link has expired" };

  return {
    valid: true,
    churchName: link.church.name,
    churchId: link.church.id,
  };
}

/** Public: Submit a member registration */
export async function submitMemberRegistration(
  token: string,
  data: {
    name: string;
    email?: string;
    phone?: string;
    studentId?: string;
    department?: string;
    levelYear?: string;
  }
) {
  // Validate token
  const link = await db.registrationLink.findUnique({
    where: { token },
  });

  if (!link || !link.active) {
    return { success: false, error: "Invalid or inactive registration link" };
  }
  if (new Date() > link.expiresAt) {
    return { success: false, error: "This link has expired" };
  }
  // Check for duplicates
  const existingMember = await db.member.findFirst({
    where: {
      churchId: link.churchId,
      OR: [
        ...(data.email ? [{ email: data.email }] : []),
        ...(data.studentId ? [{ studentId: data.studentId }] : []),
      ],
    },
  });

  if (existingMember) {
    return {
      success: false,
      error: "You are already registered. If this is an error, please contact your church admin.",
    };
  }

  // Create member
  await db.member.create({
    data: {
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      studentId: data.studentId || null,
      department: data.department || null,
      levelYear: data.levelYear || null,
      churchId: link.churchId,
      status: "ACTIVE",
    },
  });

  // Increment submission count
  await db.registrationLink.update({
    where: { id: link.id },
    data: { submissionCount: { increment: 1 } },
  });

  return { success: true };
}
