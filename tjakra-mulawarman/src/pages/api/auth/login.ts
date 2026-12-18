import type { APIRoute } from 'astro';
import bcrypt from 'bcryptjs';
import { prisma } from '../../../lib/prisma';
import { createSessionToken, setAdminCookie } from '../../../lib/auth';

export const POST: APIRoute = async ({ request, cookies, redirect, url }) => {
  try {
    const formData = await request.formData();
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return redirect('/admin/login?error=1');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return redirect('/admin/login?error=1');
    }

    if (user.role === 'TENANT' || user.role === 'OWNER_MITRA') {
      return redirect('/admin/login?error=forbidden');
    }

    const token = createSessionToken(user.id, user.email, user.role, user.name);
    const isHttps =
      url.protocol === 'https:' ||
      request.headers.get('x-forwarded-proto') === 'https' ||
      process.env.NODE_ENV === 'production';
    setAdminCookie(cookies, token, isHttps);

    return redirect('/admin');
  } catch (err) {
    console.error('[Login Error]:', err);
    return redirect('/admin/login?error=db');
  }
};
