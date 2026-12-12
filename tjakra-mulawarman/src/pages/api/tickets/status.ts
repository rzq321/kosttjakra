import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { getAdminSession } from '../../../lib/auth';

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { ticketId, isResolved } = await request.json();
    if (!ticketId) {
      return new Response(JSON.stringify({ error: 'ticketId wajib diisi' }), { status: 400 });
    }

    await prisma.maintenanceTicket.update({
      where: { id: String(ticketId) },
      data: { isResolved: Boolean(isResolved) },
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
