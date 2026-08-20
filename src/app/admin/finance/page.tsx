import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import CollectionList from "@/components/admin/collections/CollectionList";

export const metadata = { title: "Finance" };

export default async function FinancePage() {
  const user = await requireRoles(["LOCAL_ADMIN", "REGIONAL_ADMIN"]);
  const churchId = user.churchId;
  const regionId = user.regionId;
  const isLocal = user.role === "LOCAL_ADMIN";

  const where = isLocal
    ? { churchId: churchId || "" }
    : { church: { regionId: regionId || "" } };

  const transactions = await db.transaction.findMany({
    where,
    include: { member: true, church: true },
    orderBy: { date: "desc" },
  });

  const serialized = transactions.map((t) => ({
    ...t,
    date: t.date.toISOString(),
  }));

  return (
    <div className="space-y-8 w-full max-w-[1400px] mx-auto stagger-fade-in">
      <CollectionList initialCollections={serialized} role={user.role} />
    </div>
  );
}
