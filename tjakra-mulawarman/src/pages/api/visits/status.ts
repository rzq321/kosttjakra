import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { getAdminSession } from '../../../lib/auth';

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { visitId, isContacted } = await request.json();
    if (!visitId) {
      return new Response(JSON.stringify({ error: 'visitId wajib diisi' }), { status: 400 });
    }

    await prisma.visitSchedule.update({
      where: { id: String(visitId) },
      data: { isContacted: Boolean(isContacted) },
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
