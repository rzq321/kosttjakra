import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';

function mapPaymentMethod(raw: any): 'CASH_KERAS' | 'CASH_BERTAHAP' | 'KPR' {
  const v = String(raw || '').toUpperCase();
  if (v.includes('KERAS')) return 'CASH_KERAS';
  if (v.includes('BERTAHAP') || v.includes('CICIL')) return 'CASH_BERTAHAP';
  return 'KPR';
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { fullName, whatsappNumber, email, paymentMethod, paymentPlan, surveyDate, clusterPackageId, notes, source } = body;

    if (!fullName || !whatsappNumber) {
      return new Response(JSON.stringify({ error: 'Nama lengkap dan nomor WhatsApp wajib diisi.' }), { status: 400 });
    }

    let packageId: string | null = null;
    let packageTitle: string | null = null;
    if (clusterPackageId) {
      const pkg = await prisma.clusterPackage.findUnique({ where: { id: String(clusterPackageId) } });
      if (!pkg) {
        return new Response(JSON.stringify({ error: 'Paket cluster tidak ditemukan.' }), { status: 400 });
      }
      packageId = pkg.id;
      packageTitle = pkg.title;
    }

    const survey = surveyDate ? new Date(surveyDate) : null;
    const validSurvey = survey && !Number.isNaN(survey.getTime()) ? survey : null;

    const lead = await prisma.$transaction(async (tx) => {
      const created = await tx.investorLead.create({
        data: {
          clusterPackageId: packageId,
          fullName: String(fullName),
          whatsappNumber: String(whatsappNumber),
          email: email ? String(email) : null,
          paymentMethod: mapPaymentMethod(paymentMethod || paymentPlan),
          surveyDate: validSurvey,
          leadStatus: 'NEW',
          source: source ? String(source) : 'landing-page',
          notes: notes ? String(notes) : null,
        },
      });

      // Jadwal survei investor juga tampil di panel "Jadwal Survei" admin
      if (validSurvey) {
        await tx.visitSchedule.create({
          data: {
            visitorName: String(fullName),
            phone: String(whatsappNumber),
            visitDate: validSurvey,
            notes: `Survei investasi cluster${packageTitle ? ` — ${packageTitle}` : ''}${notes ? ` · ${String(notes)}` : ''}`,
          },
        });
      }

      return created;
    });

    return new Response(JSON.stringify({ success: true, leadId: lead.id }), { status: 201 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Terjadi kesalahan pada server.' }), { status: 400 });
  }
};
