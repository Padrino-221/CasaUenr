import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import EditArticleForm from "./EditArticleForm";

export const metadata = { title: "Edit Article" };

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAuth();
  const { id } = await params;

  const article = await db.article.findUnique({ where: { id } });
  if (!article) notFound();

  // Scope check
  if (user.role === "REGIONAL_ADMIN" && article.regionId !== user.regionId) notFound();
  if (user.role === "LOCAL_ADMIN" && article.churchId !== user.churchId) notFound();
  if (user.role === "CONTENT_MANAGER") {
    if (user.regionId && article.regionId !== user.regionId) notFound();
    if (user.churchId && article.churchId !== user.churchId) notFound();
  }

  return (
    <EditArticleForm
      article={{
        id: article.id,
        title: article.title,
        excerpt: article.excerpt,
        content: article.content,
        category: article.category,
        authorName: article.authorName,
        status: article.status,
      }}
    />
  );
}
