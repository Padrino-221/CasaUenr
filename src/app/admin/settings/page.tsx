import { requireRoles } from "@/lib/auth-guards";
import SiteBuilderCard from "@/components/admin/SiteBuilderCard";

export const metadata = { title: "Site Settings" };

export default async function SettingsPage() {
  await requireRoles(["REGIONAL_ADMIN", "LOCAL_ADMIN"]);

  return (
    <div className="space-y-8 stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">
              Site
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-none">
              Site Settings
            </h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">
              Edit the website content, branding, and design in the Site Builder
            </p>
          </div>
        </div>
      </header>

      <SiteBuilderCard />
    </div>
  );
}
