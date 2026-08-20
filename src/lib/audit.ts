import { db } from "@/lib/prisma";

export interface AuditInput {
  userId: string;
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | string | null;
}

/**
 * Record an audit-log entry. Never throws — failures are logged and swallowed
 * so auditing cannot break an admin action.
 */
export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        userId: input.userId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        metadata:
          typeof input.metadata === "string"
            ? input.metadata
            : input.metadata
              ? JSON.stringify(input.metadata)
              : null,
      },
    });
  } catch (error) {
    console.error("Audit log write failed:", error);
  }
}