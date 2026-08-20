import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-guards";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboard() {
  const user = await requireAuth();

  if (user.role === "REGIONAL_ADMIN") redirect("/admin/regional");
  if (user.role === "LOCAL_ADMIN") redirect("/admin/local");
  redirect("/admin/content");
}
