import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth-guards";
import AdminShell from "@/components/admin/AdminShell";
import AdminDesignTokens from "@/components/admin/AdminDesignTokens";

export const metadata: Metadata = {
  title: "Admin",
  description: "CASA UENR management system.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  return (
    <>
      <AdminDesignTokens />
      <AdminShell
        user={{
          name: user.name ?? null,
          email: user.email ?? null,
          role: user.role,
        }}
      >
        {children}
      </AdminShell>
    </>
  );
}
