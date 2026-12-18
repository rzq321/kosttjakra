import type { AstroCookies } from 'astro';
import crypto from 'node:crypto';

const COOKIE_NAME = 'tjakra_admin_session';

export type RbacRole = 'super_admin' | 'admin_sales' | 'admin_kost' | 'restricted';

export interface AdminSession {
  userId: string;
  email: string;
  role: string;
  rbacRole: RbacRole;
  name?: string;
}

function getSecret() {
  return process.env.SESSION_SECRET || 'tjakra-mulawarman-semarang-default-secret-2026';
}

export function normalizeRole(rawRole?: string | null): RbacRole {
  const r = String(rawRole || '').trim().toUpperCase();
  if (r === 'SUPERADMIN' || r === 'SUPER_ADMIN' || r === 'MANAGER') return 'super_admin';
  if (r === 'SALES_INVESTOR' || r === 'ADMIN_SALES') return 'admin_sales';
  if (r === 'ADMIN_KOST') return 'admin_kost';
  return 'restricted';
}

export function roleLabel(rawRole?: string | null): string {
  const rbac = normalizeRole(rawRole);
  if (rbac === 'super_admin') return 'Super Admin';
  if (rbac === 'admin_sales') return 'Admin Sales';
  if (rbac === 'admin_kost') return 'Admin Kost';
  return 'Terbatas';
}

export function canAccessAdminPath(rawRole: string | null | undefined, pathname: string): boolean {
  const rbac = normalizeRole(rawRole);
  if (rbac === 'restricted') return false;
  if (rbac === 'super_admin') return true;

  if (rbac === 'admin_sales') {
    if (pathname === '/admin' || pathname === '/admin/') return true;
    if (pathname.startsWith('/admin/marketplace') || pathname.startsWith('/admin/survei') || pathname.startsWith('/admin/blog')) {
      return true;
    }
    if (
      pathname.startsWith('/api/admin/leads') ||
      pathname.startsWith('/api/admin/cluster-packages') ||
      pathname.startsWith('/api/admin/cluster-units') ||
      pathname.startsWith('/api/admin/promos') ||
      pathname.startsWith('/api/admin/blog') ||
      pathname.startsWith('/api/admin/export') ||
      pathname.startsWith('/api/visits/status')
    ) {
      return true;
    }
    return false;
  }

  if (rbac === 'admin_kost') {
    if (pathname === '/admin' || pathname === '/admin/') return true;
    if (
      pathname.startsWith('/admin/kamar') ||
      pathname.startsWith('/admin/reservasi') ||
      pathname.startsWith('/admin/survei') ||
      pathname.startsWith('/admin/perawatan') ||
      pathname.startsWith('/admin/marketplace')
    ) {
      return true;
    }
    if (
      pathname.startsWith('/api/rooms') ||
      pathname.startsWith('/api/bookings/update') ||
      pathname.startsWith('/api/tickets') ||
      pathname.startsWith('/api/visits/status') ||
      pathname.startsWith('/api/admin/properti') ||
      pathname.startsWith('/api/admin/sewa-bookings') ||
      pathname.startsWith('/api/admin/export')
    ) {
      return true;
    }
    return false;
  }

  return false;
}

export function createSessionToken(userId: string, email: string, role: string = 'MANAGER', name?: string): string {
  const payload = JSON.stringify({
    userId,
    email,
    role,
    name: name || undefined,
    exp: Date.now() + 8 * 60 * 60 * 1000,
  });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    const role = String(parsed.role || '');
    return {
      userId: String(parsed.userId),
      email: String(parsed.email),
      role,
      rbacRole: role ? normalizeRole(role) : 'restricted',
      name: parsed.name ? String(parsed.name) : undefined,
    };
  } catch {
    return null;
  }
}

export function setAdminCookie(cookies: AstroCookies, token: string, isHttps?: boolean) {
  cookies.set(COOKIE_NAME, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps ?? process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 8,
  });
}

export function clearAdminCookie(cookies: AstroCookies) {
  cookies.delete(COOKIE_NAME, { path: '/' });
}

export function getAdminSession(cookies: AstroCookies): AdminSession | null {
  const token = cookies.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
