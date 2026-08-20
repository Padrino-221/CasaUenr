import Link from "next/link";
import { Plus, PencilSimple, TrashSimple, ImageSquare } from "@phosphor-icons/react/dist/ssr";
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { cldImageUrl } from "@/lib/cloudinary";
import DeleteButton from "@/components/admin/DeleteButton";
import { deleteLeader } from "./actions";

export const metadata = { title: "Leadership" };

export default async function LeadershipPage() {
  await requireRoles(["REGIONAL_ADMIN"]);

  const leaders = await db.leadershipMember.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] });

  return (
    <div className="space-y-8 stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">
              About Page
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-none">
              Executive Leadership
            </h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">
              The executives shown in the About page grid
            </p>
          </div>
          <Link href="/admin/leadership/new" className="btn-primary !py-3 !px-5 !text-xs">
            <Plus size={16} weight="bold" />
            <span>Add Leader</span>
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {leaders.map((leader) => (
          <div key={leader.id} className="card-premium p-5 gap-4">
            <div className="flex items-center gap-4">
              {leader.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cldImageUrl(leader.photo, 160)}
                  alt={leader.name}
                  className="w-14 h-14 rounded-[16px] object-cover border border-[#E2E8F0]"
                />
              ) : (
                <div className="w-14 h-14 rounded-[16px] bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center shrink-0">
                  <ImageSquare size={22} weight="duotone" />
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#0F172A] truncate">{leader.name}</h3>
                <p className="text-xs font-extrabold text-[#1E67FC] uppercase tracking-wider mt-0.5">
                  {leader.portfolio}
                </p>
                <p className="text-[11px] font-semibold text-[#94A3B8] truncate">
                  {leader.program ?? "—"}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
              <span
                className={`text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-md border ${
                  leader.active
                    ? "text-emerald-600 bg-emerald-50 border-emerald-200/60"
                    : "text-slate-400 bg-slate-50 border-slate-100"
                }`}
              >
                {leader.active ? "Active" : "Hidden"}
              </span>
              <div className="flex items-center gap-1">
                <Link
                  href={`/admin/leadership/${leader.id}/edit`}
                  className="p-2 rounded-[10px] text-[#475569] hover:bg-[#F4F7FC] hover:text-[#1E67FC] transition-all"
                  aria-label="Edit"
                >
                  <PencilSimple size={16} weight="duotone" />
                </Link>
                <form action={deleteLeader}>
                  <input type="hidden" name="leaderId" value={leader.id} />
                  <DeleteButton confirmMessage={`Remove ${leader.name} from leadership?`}>
                    <TrashSimple size={16} weight="duotone" />
                  </DeleteButton>
                </form>
              </div>
            </div>
          </div>
        ))}
        {leaders.length === 0 && (
          <div className="col-span-full card-premium p-10 text-center">
            <p className="text-sm font-bold text-[#94A3B8]">No executives yet — add your first leader.</p>
          </div>
        )}
      </div>
    </div>
  );
}
