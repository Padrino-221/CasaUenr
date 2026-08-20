import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import RegionalSessionDetail from "@/components/admin/attendance/RegionalSessionDetail";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const session = await db.event.findUnique({ where: { id }, select: { title: true } });
  return { title: session?.title || "Session Details" };
}

export default async function RegionalAttendanceDetailPage({ params }: Props) {
  const user = await requireRoles(["REGIONAL_ADMIN"]);
  const { id } = await params;
  const regionId = user.regionId ?? "none";

  const session = await db.event.findFirst({
    where: { id, regionId, category: { not: null } },
    include: { church: { select: { name: true } } },
  });

  if (!session) notFound();

  return (
    <div className="space-y-8 w-full max-w-[1200px] mx-auto stagger-fade-in">
      <RegionalSessionDetail session={JSON.parse(JSON.stringify(session))} />
    </div>
  );
}
