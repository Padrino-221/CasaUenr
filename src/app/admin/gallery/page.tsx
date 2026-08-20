import { TrashSimple } from "@phosphor-icons/react/dist/ssr";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { cldImageUrl, isCloudinaryConfigured } from "@/lib/cloudinary";
import DeleteButton from "@/components/admin/DeleteButton";
import ServerPagination from "@/components/ui/ServerPagination";
import GalleryUpload from "@/components/admin/GalleryUpload";
import { deleteMediaItem } from "./actions";

export const metadata = { title: "Gallery" };

const PER_PAGE = 12;

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const user = await requireAuth();

  const where =
    user.role === "LOCAL_ADMIN"
      ? { churchId: user.churchId ?? "" }
      : user.role === "REGIONAL_ADMIN"
      ? { regionId: user.regionId ?? "" }
      : {};

  const [media, total] = await Promise.all([
    db.mediaItem.findMany({
      orderBy: { createdAt: "desc" },
      where,
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    db.mediaItem.count({ where }),
  ]);

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="space-y-8 stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">
              Media
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-none">
              Gallery
            </h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">
              Photos shown on the public gallery page
            </p>
          </div>
        </div>
      </header>

      <GalleryUpload configured={isCloudinaryConfigured()} />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {media.map((item) => (
          <div key={item.id} className="card-premium !p-0 group">
            <div className="relative aspect-[4/3] bg-[#F4F7FC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cldImageUrl(item.publicId, 600) || item.url}
                alt={item.title}
                className="w-full h-full object-cover"
              />
              <form
                action={deleteMediaItem}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <input type="hidden" name="mediaId" value={item.id} />
                <DeleteButton
                  confirmMessage="Delete this photo?"
                  className="p-2 rounded-[10px] bg-white text-red-600 border border-red-200 hover:bg-red-50 transition-all"
                >
                  <TrashSimple size={15} weight="duotone" />
                </DeleteButton>
              </form>
            </div>
            <div className="p-3.5">
              <p className="text-xs font-bold text-[#0F172A] truncate">{item.title}</p>
              <p className="text-[10px] font-semibold text-[#94A3B8] mt-0.5">
                {new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {media.length === 0 && (
        <div className="card-premium p-12 text-center">
          <p className="text-sm font-bold text-[#94A3B8]">
            No photos yet — upload your first one above.
          </p>
        </div>
      )}

      <ServerPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={total}
        perPage={PER_PAGE}
        itemLabel="photos"
      />
    </div>
  );
}
