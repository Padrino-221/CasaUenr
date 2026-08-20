import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import type { Metadata } from "next";
import RegionalAttendanceList from "@/components/admin/attendance/RegionalAttendanceList";

export const metadata: Metadata = {
  title: "Attendance",
  description: "View attendance across all churches in your region.",
};

export default async function RegionalAttendancePage() {
  const user = await requireRoles(["REGIONAL_ADMIN"]);
  const regionId = user.regionId ?? "none";

  const sessions = await db.event.findMany({
    where: {
      regionId,
      category: { not: null },
    },
    orderBy: { date: "desc" },
    include: {
      church: { select: { name: true, id: true } },
    },
  });

  return (
    <div className="space-y-8 w-full max-w-[1400px] mx-auto stagger-fade-in">
      <RegionalAttendanceList sessions={sessions as unknown[]} />
    </div>
  );
}
