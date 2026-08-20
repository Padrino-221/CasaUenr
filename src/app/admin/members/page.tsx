import { requireRoles } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import StudentList from "@/components/admin/students/StudentList";

export const metadata = { title: "Members" };

export default async function MembersPage() {
  const user = await requireRoles(["LOCAL_ADMIN", "REGIONAL_ADMIN"]);
  const churchId = user.churchId;
  const regionId = user.regionId;
  const isLocal = user.role === "LOCAL_ADMIN";

  const where = isLocal
    ? { churchId: churchId || "" }
    : { church: { regionId: regionId || "" } };

  const [members, registrationLinks] = await Promise.all([
    db.member.findMany({ where, orderBy: { createdAt: "desc" } }),
    churchId
      ? db.registrationLink.findMany({
          where: { churchId },
          orderBy: { createdAt: "desc" },
        })
      : [],
  ]);

  return (
    <div className="space-y-8 stagger-fade-in">
      <StudentList
        initialMembers={members}
        role={user.role}
        registrationLinks={registrationLinks}
      />
    </div>
  );
}
