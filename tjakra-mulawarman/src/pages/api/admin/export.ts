import type { APIRoute } from 'astro';
import { getAdminSession, normalizeRole } from '../../../lib/auth';
import {
  allowedSectionsForRole,
  collectExportDatasets,
  generateExcelBuffer,
  generatePdfBuffer,
  type ExportSectionKey,
} from '../../../lib/adminExport';

export const prerender = false;

export const GET: APIRoute = async ({ url, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const role = normalizeRole(session.role);
  const allowed = allowedSectionsForRole(role).map((s) => s.key);
  const rawSection = (url.searchParams.get('section') || 'all') as ExportSectionKey;
  const format = url.searchParams.get('format') === 'pdf' ? 'pdf' : 'xlsx';
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');

  if (!allowed.includes(rawSection)) {
    return new Response(JSON.stringify({ error: 'Forbidden: bagian laporan ini tidak tersedia untuk peran Anda.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { datasets, periodLabel } = await collectExportDatasets({
      section: rawSection,
      role,
      from,
      to,
    });

    if (datasets.length === 0) {
      return new Response(JSON.stringify({ error: 'Tidak ada data yang dipilih untuk diekspor.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const stamp = new Date().toISOString().slice(0, 10);
    const baseName = `laporan-the-tjakra-${rawSection}-${stamp}`;

    if (format === 'pdf') {
      const pdfBuf = generatePdfBuffer({
        datasets,
        periodLabel,
        exportedBy: session.email,
      });
      return new Response(new Uint8Array(pdfBuf), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${baseName}.pdf"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    const xlsxBuf = await generateExcelBuffer({
      datasets,
      periodLabel,
      exportedBy: session.email,
    });
    return new Response(new Uint8Array(xlsxBuf), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${baseName}.xlsx"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.error('[Admin Export Error]:', err);
    return new Response(JSON.stringify({ error: err?.message || 'Gagal membuat file laporan.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
