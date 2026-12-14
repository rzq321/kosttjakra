import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { getAdminSession } from '../../../../lib/auth';

const VALID = ['NEW', 'CONTACTED', 'SURVEY_SCHEDULED', 'NEGOTIATION', 'CLOSED', 'LOST'];

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { id, leadStatus } = await request.json();
    if (!id || !VALID.includes(String(leadStatus))) {
      return new Response(JSON.stringify({ error: 'id dan leadStatus yang valid wajib diisi' }), { status: 400 });
    }

    await prisma.investorLead.update({
      where: { id: String(id) },
      data: { leadStatus: leadStatus as any },
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
