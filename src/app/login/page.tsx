import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the CASA UENR management system.",
};

export default async function LoginPage() {
  const session = await auth();

  // Already signed in — send the user to their role's dashboard
  if (session?.user) {
    const role = session.user.role;
    if (role === "REGIONAL_ADMIN") redirect("/admin/regional");
    else if (role === "LOCAL_ADMIN") redirect("/admin/local");
    else if (role === "CONTENT_MANAGER") redirect("/admin/content");
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card-premium p-8 sm:p-10">
          <div className="mb-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="CASA UENR logo"
              className="w-16 h-16 rounded-[20px] object-cover mb-4 border border-[#E2E8F0] bg-white"
            />
            <span className="premium-badge-glass">Management System</span>
            <h1 className="title-rich !text-3xl mt-1">CASA UENR</h1>
            <p className="subtitle-rich !text-sm !mt-2">
              Sign in to manage churches, content, and announcements across the denomination.
            </p>
          </div>
          <LoginForm />
        </div>
        <p className="text-center text-xs font-bold text-[#94A3B8] mt-6 uppercase tracking-widest">
          University of Energy and Natural Resources
        </p>
      </div>
    </main>
  );
}
