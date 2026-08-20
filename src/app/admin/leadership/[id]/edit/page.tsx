import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { notFound } from "next/navigation";
import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import LeadershipForm from "@/components/admin/LeadershipForm";

export const metadata = { title: "Edit Leader" };

export default async function EditLeaderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRoles(["REGIONAL_ADMIN"]);
  const { id } = await params;

  const leader = await db.leadershipMember.findUnique({ where: { id } });
  if (!leader) notFound();

  return (
    <div className="space-y-6 stagger-fade-in">
      <Link href="/admin/leadership" className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#1E67FC] hover:text-[#0F53D6] transition-colors">
        <ArrowLeft size={13} weight="bold" />
        <span>Back to Leadership</span>
      </Link>
      <header>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">Edit Executive</h1>
        <p className="text-xs uppercase font-black text-slate-500 tracking-widest mt-2">
          {leader.name} · {leader.portfolio}
        </p>
      </header>
      <LeadershipForm
        configured={isCloudinaryConfigured()}
        leader={{
          id: leader.id,
          name: leader.name,
          portfolio: leader.portfolio,
          program: leader.program,
          photo: leader.photo,
          order: leader.order,
          active: leader.active,
        }}
      />
    </div>
  );
}
