import { defineMiddleware } from 'astro:middleware';
import { canAccessAdminPath, getAdminSession, normalizeRole } from './lib/auth';
import { prisma } from './lib/prisma';

const PROTECTED_OPERATIONAL_APIS = [
  '/api/rooms/',
  '/api/bookings/update',
  '/api/tickets/',
  '/api/visits/status',
];

function isProtectedRoute(pathname: string): boolean {
  if (pathname === '/admin/login' || pathname === '/admin/login/') return false;
  if (pathname.startsWith('/admin')) return true;
  if (pathname.startsWith('/api/admin')) return true;
  return PROTECTED_OPERATIONAL_APIS.some((prefix) => pathname.startsWith(prefix));
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  if (!isProtectedRoute(pathname)) {
    return next();
  }

  const isApi = pathname.startsWith('/api/');
  const session = getAdminSession(context.cookies);

  if (!session) {
    if (isApi) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return context.redirect('/admin/login');
  }

  // Resolusi role dari token atau fallback ke database bila cookie lama belum memuat role
  let effectiveRole = session.role;
  if (!effectiveRole) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { role: true, name: true },
      });
      if (!user) {
        if (isApi) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return context.redirect('/admin/login');
      }
      effectiveRole = user.role;
      session.role = user.role;
      session.rbacRole = normalizeRole(user.role);
      session.name = session.name || user.name;
    } catch {
      if (isApi) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return context.redirect('/admin/login');
    }
  }

  if (!canAccessAdminPath(effectiveRole, pathname)) {
    if (isApi) {
      return new Response(
        JSON.stringify({ error: 'Forbidden: peran Anda tidak memiliki akses ke endpoint ini.' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    return context.redirect('/admin?error=forbidden');
  }

  (context.locals as Record<string, unknown>).adminSession = session;
  return next();
});
