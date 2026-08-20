"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { recordAudit } from "@/lib/audit";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createArticle(_prev: unknown, formData: FormData) {
  const user = await requireAuth();

  const title = String(formData.get("title") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim() || null;
  const content = String(formData.get("content") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim() || null;
  const authorName = String(formData.get("authorName") ?? "").trim() || null;
  const status = formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";

  if (!title || !content) {
    throw new Error("Title and content are required");
  }

  let slug = slugify(title);
  // Ensure unique slug
  const existing = await db.article.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Date.now()}`;
  }

  const article = await db.article.create({
    data: {
      title,
      slug,
      excerpt,
      content,
      category,
      authorName,
      status,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
      authorId: user.id,
      regionId: user.regionId ?? null,
      churchId: user.churchId ?? null,
    },
  });

  await recordAudit({
    userId: user.id,
    action: "ARTICLE_CREATE",
    entity: "ARTICLE",
    entityId: article.id,
    metadata: { title, status },
  });

  revalidatePath("/admin/articles");
  revalidatePath("/news");
  revalidatePath("/");
  redirect("/admin/articles");
}

export async function updateArticle(_prev: unknown, formData: FormData) {
  const user = await requireAuth();
  const id = String(formData.get("articleId") ?? "");

  const title = String(formData.get("title") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim() || null;
  const content = String(formData.get("content") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim() || null;
  const authorName = String(formData.get("authorName") ?? "").trim() || null;
  const status = formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";

  if (!title || !content) {
    throw new Error("Title and content are required");
  }

  const existing = await db.article.findUnique({ where: { id } });
  if (!existing) return;

  // Scope check
  if (user.role === "REGIONAL_ADMIN" && existing.regionId !== user.regionId) return;
  if (user.role === "LOCAL_ADMIN" && existing.churchId !== user.churchId) return;
  if (user.role === "CONTENT_MANAGER") {
    if (user.regionId && existing.regionId !== user.regionId) return;
    if (user.churchId && existing.churchId !== user.churchId) return;
  }

  // Regenerate slug if title changed
  let slug = existing.slug;
  if (title !== existing.title) {
    slug = slugify(title);
    const slugExists = await db.article.findFirst({ where: { slug, id: { not: id } } });
    if (slugExists) {
      slug = `${slug}-${Date.now()}`;
    }
  }

  const publishedAt = status === "PUBLISHED" && existing.status !== "PUBLISHED"
    ? new Date()
    : existing.publishedAt;

  await db.article.update({
    where: { id },
    data: { title, slug, excerpt, content, category, authorName, status, publishedAt },
  });

  await recordAudit({
    userId: user.id,
    action: "ARTICLE_UPDATE",
    entity: "ARTICLE",
    entityId: id,
    metadata: { title, slug, status },
  });

  revalidatePath("/admin/articles");
  revalidatePath("/news");
  revalidatePath(`/news/${slug}`);
  revalidatePath("/");
  redirect("/admin/articles");
}

export async function deleteArticle(formData: FormData) {
  const user = await requireAuth();
  const id = String(formData.get("articleId") ?? "");

  const existing = await db.article.findUnique({ where: { id } });
  if (!existing) return;

  // Scope check
  if (user.role === "REGIONAL_ADMIN" && existing.regionId !== user.regionId) return;
  if (user.role === "LOCAL_ADMIN" && existing.churchId !== user.churchId) return;
  if (user.role === "CONTENT_MANAGER") {
    if (user.regionId && existing.regionId !== user.regionId) return;
    if (user.churchId && existing.churchId !== user.churchId) return;
  }

  await db.article.delete({ where: { id } });

  await recordAudit({
    userId: user.id,
    action: "ARTICLE_DELETE",
    entity: "ARTICLE",
    entityId: id,
    metadata: { title: existing.title },
  });

  revalidatePath("/admin/articles");
  revalidatePath("/news");
  revalidatePath("/");
}
