import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { getAdminSession } from '../../../../lib/auth';

const APPROVAL_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { id, isVerified, isPublished, approvalStatus, action } = await request.json();
    if (!id) {
      return new Response(JSON.stringify({ error: 'id wajib diisi' }), { status: 400 });
    }

    const data: Record<string, unknown> = {};

    if (action === 'APPROVE') {
      data.approvalStatus = 'APPROVED';
      data.isVerified = true;
      data.isPublished = true;
    } else if (action === 'REJECT') {
      data.approvalStatus = 'REJECTED';
      data.isVerified = false;
      data.isPublished = false;
    } else {
      if (typeof isVerified === 'boolean') data.isVerified = isVerified;
      if (typeof isPublished === 'boolean') data.isPublished = isPublished;
      if (approvalStatus && APPROVAL_STATUSES.includes(String(approvalStatus))) {
        data.approvalStatus = String(approvalStatus);
      }
    }

    if (Object.keys(data).length === 0) {
      return new Response(JSON.stringify({ error: 'Tidak ada perubahan yang dikirim' }), { status: 400 });
    }

    await prisma.kostProperty.update({ where: { id: String(id) }, data: data as any });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
