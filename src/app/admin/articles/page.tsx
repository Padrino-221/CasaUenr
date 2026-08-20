import Link from "next/link";
import { Plus, PencilSimple, TrashSimple, Newspaper } from "@phosphor-icons/react/dist/ssr";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import DeleteButton from "@/components/admin/DeleteButton";
import ServerPagination from "@/components/ui/ServerPagination";
import FilterBar from "@/components/ui/FilterBar";
import { deleteArticle } from "./actions";

export const metadata = { title: "Articles" };

const PER_PAGE = 10;

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string; category?: string }>;
}) {
  const { page: pageParam, q, status, category } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const user = await requireAuth();
  const isRegional = user.role === "REGIONAL_ADMIN";

  const baseWhere =
    user.role === "LOCAL_ADMIN"
      ? { churchId: user.churchId ?? "" }
      : user.role === "REGIONAL_ADMIN"
      ? { regionId: user.regionId ?? "" }
      : {};

  // Build filter conditions
  const AND: Record<string, unknown>[] = [];
  if (q) {
    AND.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (status) {
    AND.push({ status });
  }
  if (category) {
    AND.push({ category: { equals: category, mode: "insensitive" } });
  }

  const where = AND.length > 0 ? { ...baseWhere, AND } : baseWhere;

  const [articles, total, categories] = await Promise.all([
    db.article.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, slug: true, category: true, authorName: true, status: true, createdAt: true },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    db.article.count({ where }),
    db.article.findMany({
      where: baseWhere,
      distinct: ["category"],
      select: { category: true },
    }),
  ]);

  const totalPages = Math.ceil(total / PER_PAGE);

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...categories
      .map((c) => c.category)
      .filter((c): c is string => !!c)
      .sort()
      .map((c) => ({
        label: c,
        value: c,
      })),
  ];

  return (
    <div className="space-y-8 stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">
              News & Articles
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-none">
              Articles
            </h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">
              {isRegional ? "Manage articles across your region" : "Manage articles for your church"}
            </p>
          </div>
          <Link href="/admin/articles/new" className="btn-primary !py-3 !px-5 !text-xs">
            <Plus size={16} weight="bold" />
            <span>New Article</span>
          </Link>
        </div>
      </header>

      <FilterBar
        searchPlaceholder="Search articles…"
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { label: "All Statuses", value: "" },
              { label: "Published", value: "PUBLISHED" },
              { label: "Draft", value: "DRAFT" },
            ],
          },
          {
            key: "category",
            label: "Category",
            options: categoryOptions,
          },
        ]}
      />

      <div className="card-premium !p-0">
        <div className="overflow-x-auto">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Category</th>
                <th>Author</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id}>
                  <td className="font-bold">
                    <span className="flex items-center gap-2">
                      <Newspaper size={15} weight="duotone" className="text-[#1E67FC] shrink-0" />
                      {article.title}
                    </span>
                  </td>
                  <td>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E67FC] bg-[#1E67FC]/5 px-2 py-0.5 rounded-md border border-[#1E67FC]/10">
                      {article.category ?? "General"}
                    </span>
                  </td>
                  <td className="text-[#475569]">{article.authorName ?? "—"}</td>
                  <td>
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                        article.status === "PUBLISHED"
                          ? "text-emerald-600 bg-emerald-50 border-emerald-200/60"
                          : "text-amber-600 bg-amber-50 border-amber-200/60"
                      }`}
                    >
                      {article.status}
                    </span>
                  </td>
                  <td className="text-[#475569]">
                    {new Date(article.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/articles/${article.id}/edit`}
                        className="p-2 rounded-[10px] text-[#475569] hover:bg-[#F4F7FC] hover:text-[#1E67FC] transition-all"
                        aria-label="Edit"
                      >
                        <PencilSimple size={16} weight="duotone" />
                      </Link>
                      <form action={deleteArticle}>
                        <input type="hidden" name="articleId" value={article.id} />
                        <DeleteButton confirmMessage="Delete this article?">
                          <TrashSimple size={16} weight="duotone" />
                        </DeleteButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {articles.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#94A3B8] font-semibold">
                    No articles yet — create your first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ServerPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={total}
        perPage={PER_PAGE}
        itemLabel="articles"
      />
    </div>
  );
}
