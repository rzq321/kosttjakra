import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { getAdminSession } from '../../../../lib/auth';

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { id, isVerified, isPublished } = await request.json();
    if (!id) {
      return new Response(JSON.stringify({ error: 'id wajib diisi' }), { status: 400 });
    }

    const data: { isVerified?: boolean; isPublished?: boolean } = {};
    if (typeof isVerified === 'boolean') data.isVerified = isVerified;
    if (typeof isPublished === 'boolean') data.isPublished = isPublished;
    if (Object.keys(data).length === 0) {
      return new Response(JSON.stringify({ error: 'Tidak ada perubahan yang dikirim' }), { status: 400 });
    }

    await prisma.kostProperty.update({ where: { id: String(id) }, data });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
