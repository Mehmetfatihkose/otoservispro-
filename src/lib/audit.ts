import { prisma } from './prisma';
import { getValidUserId } from './userHelper';

interface LogAuditParams {
  userId?: string | null;
  action: string;
  entity: string;
  entityId: string;
  oldValue?: any;
  newValue?: any;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function logAudit({
  userId,
  action,
  entity,
  entityId,
  oldValue,
  newValue,
  ipAddress,
  userAgent,
}: LogAuditParams) {
  try {
    // Validate userId against DB — fall back to admin if stale/missing
    const validUserId = await getValidUserId(userId ?? undefined);

    await prisma.auditLog.create({
      data: {
        userId: validUserId,
        action,
        entity,
        entityId,
        oldValue: oldValue ? JSON.parse(JSON.stringify(oldValue)) : undefined,
        newValue: newValue ? JSON.parse(JSON.stringify(newValue)) : undefined,
        ipAddress: ipAddress || '127.0.0.1',
        userAgent: userAgent || 'System',
      },
    });
  } catch (error) {
    // Audit log failure should never block core operations
    console.error('Audit log failed to write:', error);
  }
}
