"use server";

import { db } from "@/lib/prisma";

export type ContactState = { success?: boolean; error?: string } | null;

export async function submitContactMessage(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const requestType = String(formData.get("requestType") ?? "").trim();

  if (!name || !requestType) {
    return { error: "Please fill in your name and request type." };
  }

  try {
    await db.contactMessage.create({
      data: {
        name,
        phone: (formData.get("phone") as string)?.trim() || null,
        academicLevel: (formData.get("academicLevel") as string)?.trim() || null,
        requestType,
        message: String(formData.get("message") ?? "").trim() || "No message provided.",
      },
    });
    return { success: true };
  } catch (err) {
    console.error("[Contact] failed to store message:", err);
    return { error: "Something went wrong. Please try again or reach us directly." };
  }
}
