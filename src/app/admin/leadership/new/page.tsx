import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requireRoles } from "@/lib/auth-guards";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import LeadershipForm from "@/components/admin/LeadershipForm";

export const metadata = { title: "Add Leader" };

export default async function NewLeaderPage() {
  await requireRoles(["REGIONAL_ADMIN"]);

  return (
    <div className="space-y-6 stagger-fade-in">
      <Link href="/admin/leadership" className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#1E67FC] hover:text-[#0F53D6] transition-colors">
        <ArrowLeft size={13} weight="bold" />
        <span>Back to Leadership</span>
      </Link>
      <header>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">Add Executive</h1>
        <p className="text-xs uppercase font-black text-slate-500 tracking-widest mt-2">
          Shown on the public About page
        </p>
      </header>
      <LeadershipForm configured={isCloudinaryConfigured()} />
    </div>
  );
}
