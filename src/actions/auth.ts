'use server';

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { createSessionToken, setSessionCookie, deleteSessionCookie, getSession } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { redirect } from 'next/navigation';

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, error: 'E-posta ve şifre gereklidir.' };
  }

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });

  if (!user || !user.isActive) {
    return { success: false, error: 'Geçersiz e-posta veya şifre.' };
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return { success: false, error: 'Geçersiz e-posta veya şifre.' };
  }

  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  await setSessionCookie(token);

  await logAudit({
    userId: user.id,
    action: 'USER_LOGIN',
    entity: 'User',
    entityId: user.id,
    newValue: { email: user.email, role: user.role },
  });

  return { success: true };
}

export async function logoutAction() {
  const session = await getSession();
  if (session) {
    await logAudit({
      userId: session.userId,
      action: 'USER_LOGOUT',
      entity: 'User',
      entityId: session.userId,
    });
  }
  await deleteSessionCookie();
  redirect('/login');
}

export async function getCurrentUser() {
  return getSession();
}
