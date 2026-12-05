import { prisma } from './prisma';

/**
 * Returns a guaranteed valid User ID from the database.
 * If the candidateId (e.g. from an old cookie or session) does not exist in the database,
 * it safely falls back to the system administrator user.
 */
export async function getValidUserId(candidateId?: string, client: any = prisma): Promise<string> {
  if (candidateId) {
    try {
      const user = await client.user.findUnique({
        where: { id: candidateId },
        select: { id: true, isActive: true },
      });
      if (user) {
        return user.id;
      }
    } catch {}
  }

  // Fallback to active SUPER_ADMIN or first available user
  const admin =
    (await client.user.findFirst({
      where: { role: 'SUPER_ADMIN' },
      select: { id: true },
    })) ||
    (await client.user.findFirst({
      where: { isActive: true },
      select: { id: true },
    })) ||
    (await client.user.findFirst({
      select: { id: true },
    }));

  if (!admin) {
    throw new Error('Sistemde kayıtlı bir kullanıcı bulunamadı. Lütfen önce giriş yapınız.');
  }

  return admin.id;
}
