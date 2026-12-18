import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { prisma } from './prisma';
import type { RbacRole } from './auth';

export type ExportSectionKey =
  | 'all'
  | 'rooms'
  | 'bookings'
  | 'room_bookings'
  | 'investor_leads'
  | 'cluster_units'
  | 'properties'
  | 'visits'
  | 'tickets'
  | 'articles';

export interface ExportSectionOption {
  key: ExportSectionKey;
  label: string;
  roles: RbacRole[];
}

export const EXPORT_SECTIONS: ExportSectionOption[] = [
  { key: 'all', label: 'Semua Bagian (Laporan Lengkap)', roles: ['super_admin', 'admin_sales', 'admin_kost'] },
  { key: 'rooms', label: 'Kamar Kost The Tjakra', roles: ['super_admin', 'admin_kost'] },
  { key: 'bookings', label: 'Reservasi Langsung (Beranda)', roles: ['super_admin', 'admin_kost'] },
  { key: 'room_bookings', label: 'Booking Sewa Marketplace (/kost)', roles: ['super_admin', 'admin_kost'] },
  { key: 'investor_leads', label: 'Investor Leads (/investasi)', roles: ['super_admin', 'admin_sales'] },
  { key: 'cluster_units', label: 'Unit Siteplan Cluster', roles: ['super_admin', 'admin_sales'] },
  { key: 'properties', label: 'Properti Kost & Listing Mitra', roles: ['super_admin', 'admin_kost'] },
  { key: 'visits', label: 'Jadwal Survei Lokasi', roles: ['super_admin', 'admin_sales', 'admin_kost'] },
  { key: 'tickets', label: 'Tiket Perawatan Kamar', roles: ['super_admin', 'admin_kost'] },
  { key: 'articles', label: 'Artikel Blog & SEO', roles: ['super_admin', 'admin_sales'] },
];

export function allowedSectionsForRole(role: RbacRole): ExportSectionOption[] {
  return EXPORT_SECTIONS.filter((s) => s.roles.includes(role));
}

interface ExportDataset {
  key: Exclude<ExportSectionKey, 'all'>;
  sheetName: string;
  title: string;
  columns: { header: string; width: number; align?: 'left' | 'right' | 'center'; currency?: boolean }[];
  rows: (string | number)[][];
  summaryRow?: (string | number)[];
}

function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return '—';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function fmtIDR(n: number): string {
  return `Rp ${Math.round(n).toLocaleString('id-ID')}`;
}

function buildDateRange(fromStr?: string | null, toStr?: string | null) {
  const from = fromStr ? new Date(`${fromStr}T00:00:00.000Z`) : null;
  const to = toStr ? new Date(`${toStr}T23:59:59.999Z`) : null;
  const validFrom = from && !Number.isNaN(from.getTime()) ? from : null;
  const validTo = to && !Number.isNaN(to.getTime()) ? to : null;

  const whereRange =
    validFrom || validTo
      ? {
          ...(validFrom ? { gte: validFrom } : {}),
          ...(validTo ? { lte: validTo } : {}),
        }
      : undefined;

  const periodLabel =
    validFrom && validTo
      ? `${fmtDate(validFrom)} – ${fmtDate(validTo)}`
      : validFrom
        ? `Mulai ${fmtDate(validFrom)}`
        : validTo
          ? `Sampai ${fmtDate(validTo)}`
          : 'Semua Periode';

  return { whereRange, periodLabel };
}

export async function collectExportDatasets(params: {
  section: ExportSectionKey;
  role: RbacRole;
  from?: string | null;
  to?: string | null;
}): Promise<{ datasets: ExportDataset[]; periodLabel: string }> {
  const allowed = allowedSectionsForRole(params.role).map((s) => s.key);
  const requestedKeys: Exclude<ExportSectionKey, 'all'>[] =
    params.section === 'all'
      ? (allowed.filter((k) => k !== 'all') as Exclude<ExportSectionKey, 'all'>[])
      : allowed.includes(params.section)
        ? [params.section as Exclude<ExportSectionKey, 'all'>]
        : [];

  const { whereRange, periodLabel } = buildDateRange(params.from, params.to);
  const datasets: ExportDataset[] = [];

  for (const key of requestedKeys) {
    if (key === 'rooms') {
      const items = await prisma.room.findMany({
        where: whereRange ? { updatedAt: whereRange } : undefined,
        orderBy: { roomNumber: 'asc' },
      });
      datasets.push({
        key,
        sheetName: 'Kamar Kost',
        title: 'Data Kamar Kost The Tjakra',
        columns: [
          { header: 'No. Kamar', width: 13 },
          { header: 'Lantai', width: 9, align: 'center' },
          { header: 'Tipe Kamar', width: 20 },
          { header: 'Luas (m²)', width: 12, align: 'center' },
          { header: 'Harga / Bulan', width: 18, align: 'right', currency: true },
          { header: 'Harga / Tahun', width: 18, align: 'right', currency: true },
          { header: 'Status', width: 15, align: 'center' },
          { header: 'Diperbarui', width: 15, align: 'center' },
        ],
        rows: items.map((r) => [
          r.roomNumber,
          r.floor,
          r.type,
          r.sizeSqm,
          r.priceMonthly,
          r.priceYearly,
          r.status,
          fmtDate(r.updatedAt),
        ]),
        summaryRow: [
          'TOTAL',
          '',
          `${items.length} kamar`,
          '',
          items.reduce((s, r) => s + r.priceMonthly, 0),
          items.reduce((s, r) => s + r.priceYearly, 0),
          `${items.filter((r) => r.status === 'AVAILABLE').length} tersedia`,
          '',
        ],
      });
    } else if (key === 'bookings') {
      const items = await prisma.booking.findMany({
        where: whereRange ? { createdAt: whereRange } : undefined,
        include: { room: true },
        orderBy: { createdAt: 'desc' },
      });
      datasets.push({
        key,
        sheetName: 'Reservasi Langsung',
        title: 'Data Reservasi Langsung',
        columns: [
          { header: 'Kode Booking', width: 18 },
          { header: 'Nama Penghuni', width: 22 },
          { header: 'WhatsApp', width: 16 },
          { header: 'Kamar', width: 12 },
          { header: 'Mulai Huni', width: 15, align: 'center' },
          { header: 'Durasi (Bln)', width: 13, align: 'center' },
          { header: 'Total Tagihan', width: 18, align: 'right', currency: true },
          { header: 'Status', width: 14, align: 'center' },
          { header: 'Tgl Dibuat', width: 15, align: 'center' },
        ],
        rows: items.map((b) => [
          b.bookingCode,
          b.tenantName,
          b.tenantPhone,
          b.room.roomNumber,
          fmtDate(b.checkInDate),
          b.durationMonths,
          b.totalAmount,
          b.status,
          fmtDate(b.createdAt),
        ]),
        summaryRow: [
          'TOTAL',
          `${items.length} reservasi`,
          '',
          '',
          '',
          '',
          items.reduce((s, b) => s + b.totalAmount, 0),
          '',
          '',
        ],
      });
    } else if (key === 'room_bookings') {
      const items = await prisma.roomBooking.findMany({
        where: whereRange ? { createdAt: whereRange } : undefined,
        include: { room: { include: { property: true } } },
        orderBy: { createdAt: 'desc' },
      });
      datasets.push({
        key,
        sheetName: 'Booking Marketplace',
        title: 'Data Booking Sewa Marketplace (/kost)',
        columns: [
          { header: 'Kode Booking', width: 20 },
          { header: 'Properti', width: 24 },
          { header: 'Kamar', width: 12 },
          { header: 'Penyewa', width: 20 },
          { header: 'WhatsApp', width: 16 },
          { header: 'Mulai Huni', width: 15, align: 'center' },
          { header: 'Durasi', width: 10, align: 'center' },
          { header: 'Total Tagihan', width: 18, align: 'right', currency: true },
          { header: 'Status', width: 14, align: 'center' },
        ],
        rows: items.map((b) => [
          b.bookingCode,
          b.room.property.name,
          b.room.roomNameOrNumber,
          b.tenantName,
          b.tenantWhatsapp,
          fmtDate(b.checkInDate),
          b.durationMonths,
          b.totalAmount,
          b.bookingStatus,
        ]),
        summaryRow: [
          'TOTAL',
          `${items.length} booking`,
          '',
          '',
          '',
          '',
          '',
          items.reduce((s, b) => s + b.totalAmount, 0),
          '',
        ],
      });
    } else if (key === 'investor_leads') {
      const items = await prisma.investorLead.findMany({
        where: whereRange ? { createdAt: whereRange } : undefined,
        include: { clusterPackage: true },
        orderBy: { createdAt: 'desc' },
      });
      datasets.push({
        key,
        sheetName: 'Investor Leads',
        title: 'Data Investor Leads (/investasi & Beranda)',
        columns: [
          { header: 'Nama Lengkap', width: 24 },
          { header: 'WhatsApp', width: 16 },
          { header: 'Paket Diminati', width: 28 },
          { header: 'Pembayaran', width: 15 },
          { header: 'Tgl Survei', width: 15, align: 'center' },
          { header: 'Status Lead', width: 16, align: 'center' },
          { header: 'Sumber', width: 16 },
          { header: 'Tgl Masuk', width: 15, align: 'center' },
        ],
        rows: items.map((l) => [
          l.fullName,
          l.whatsappNumber,
          l.clusterPackage?.title || 'Belum ditentukan',
          l.paymentMethod,
          fmtDate(l.surveyDate),
          l.leadStatus,
          l.source || '—',
          fmtDate(l.createdAt),
        ]),
        summaryRow: ['TOTAL', `${items.length} leads`, '', '', '', '', '', ''],
      });
    } else if (key === 'cluster_units') {
      const items = await prisma.clusterUnit.findMany({
        where: whereRange ? { updatedAt: whereRange } : undefined,
        orderBy: [{ clusterSlug: 'asc' }, { block: 'asc' }, { unitCode: 'asc' }],
      });
      datasets.push({
        key,
        sheetName: 'Unit Siteplan',
        title: 'Status Unit Siteplan Cluster',
        columns: [
          { header: 'Cluster', width: 18 },
          { header: 'Kode Unit', width: 12, align: 'center' },
          { header: 'Blok', width: 8, align: 'center' },
          { header: 'Tipe Unit', width: 24 },
          { header: 'Kamar', width: 10, align: 'center' },
          { header: 'LT / LB (m²)', width: 14, align: 'center' },
          { header: 'Harga Unit', width: 18, align: 'right', currency: true },
          { header: 'Status', width: 13, align: 'center' },
        ],
        rows: items.map((u) => [
          u.clusterSlug,
          u.unitCode,
          u.block,
          u.typeName,
          u.totalRooms,
          `${u.landArea ?? '—'}/${u.buildingArea ?? '—'}`,
          u.price != null ? Number(u.price) : 0,
          u.status,
        ]),
        summaryRow: [
          'TOTAL',
          `${items.length} unit`,
          '',
          '',
          items.reduce((s, u) => s + u.totalRooms, 0),
          '',
          items.reduce((s, u) => s + (u.price != null ? Number(u.price) : 0), 0),
          `${items.filter((u) => u.status === 'AVAILABLE').length} avail`,
        ],
      });
    } else if (key === 'properties') {
      const items = await prisma.kostProperty.findMany({
        where: whereRange ? { createdAt: whereRange } : undefined,
        include: { rooms: true },
        orderBy: { createdAt: 'desc' },
      });
      datasets.push({
        key,
        sheetName: 'Properti Kost',
        title: 'Data Properti Kost & Listing Mitra',
        columns: [
          { header: 'Nama Properti', width: 28 },
          { header: 'Tipe Sumber', width: 18 },
          { header: 'Kategori', width: 12, align: 'center' },
          { header: 'Area', width: 14 },
          { header: 'Jml Kamar', width: 12, align: 'center' },
          { header: 'Approval', width: 14, align: 'center' },
          { header: 'Terverifikasi', width: 14, align: 'center' },
          { header: 'Terbit', width: 12, align: 'center' },
        ],
        rows: items.map((p) => [
          p.name,
          p.sourceType === 'INTERNAL_TJAKRA' ? 'Internal' : 'Mitra',
          p.kostCategory,
          p.district,
          p.rooms.length,
          (p as any).approvalStatus || 'APPROVED',
          p.isVerified ? 'Ya' : 'Belum',
          p.isPublished ? 'Ya' : 'Draft',
        ]),
        summaryRow: ['TOTAL', `${items.length} properti`, '', '', items.reduce((s, p) => s + p.rooms.length, 0), '', '', ''],
      });
    } else if (key === 'visits') {
      const items = await prisma.visitSchedule.findMany({
        where: whereRange ? { visitDate: whereRange } : undefined,
        orderBy: { visitDate: 'desc' },
      });
      datasets.push({
        key,
        sheetName: 'Jadwal Survei',
        title: 'Data Permintaan Survei Lokasi',
        columns: [
          { header: 'Nama Pengunjung', width: 24 },
          { header: 'WhatsApp', width: 16 },
          { header: 'Tanggal Survei', width: 16, align: 'center' },
          { header: 'Status Kontak', width: 18, align: 'center' },
          { header: 'Catatan', width: 34 },
          { header: 'Tgl Request', width: 15, align: 'center' },
        ],
        rows: items.map((v) => [
          v.visitorName,
          v.phone,
          fmtDate(v.visitDate),
          v.isContacted ? 'Sudah Dihubungi' : 'Belum Dihubungi',
          v.notes || '—',
          fmtDate(v.createdAt),
        ]),
        summaryRow: ['TOTAL', `${items.length} permintaan`, '', '', '', ''],
      });
    } else if (key === 'tickets') {
      const items = await prisma.maintenanceTicket.findMany({
        where: whereRange ? { createdAt: whereRange } : undefined,
        include: { room: true },
        orderBy: { createdAt: 'desc' },
      });
      datasets.push({
        key,
        sheetName: 'Tiket Perawatan',
        title: 'Data Tiket Perawatan Kamar',
        columns: [
          { header: 'Kamar', width: 12 },
          { header: 'Judul Kendala', width: 26 },
          { header: 'Deskripsi', width: 34 },
          { header: 'Status', width: 16, align: 'center' },
          { header: 'Tanggal Lapor', width: 16, align: 'center' },
        ],
        rows: items.map((t) => [
          t.room.roomNumber,
          t.title,
          t.description,
          t.isResolved ? 'Selesai' : 'Belum Selesai',
          fmtDate(t.createdAt),
        ]),
        summaryRow: ['TOTAL', `${items.length} tiket`, '', `${items.filter((t) => !t.isResolved).length} terbuka`, ''],
      });
    } else if (key === 'articles') {
      const items = await prisma.article.findMany({
        where: whereRange ? { createdAt: whereRange } : undefined,
        orderBy: { createdAt: 'desc' },
      });
      datasets.push({
        key,
        sheetName: 'Artikel Blog',
        title: 'Data Artikel Blog & SEO',
        columns: [
          { header: 'Judul Artikel', width: 34 },
          { header: 'Slug URL', width: 28 },
          { header: 'Kategori', width: 18 },
          { header: 'Status', width: 14, align: 'center' },
          { header: 'Dipublikasikan', width: 16, align: 'center' },
        ],
        rows: items.map((a) => [
          a.title,
          `/blog/${a.slug}`,
          a.category,
          a.is_published ? 'Terbit' : 'Draft',
          fmtDate(a.published_at || a.createdAt),
        ]),
        summaryRow: ['TOTAL', `${items.length} artikel`, '', `${items.filter((a) => a.is_published).length} terbit`, ''],
      });
    }
  }

  return { datasets, periodLabel };
}

export async function generateExcelBuffer(params: {
  datasets: ExportDataset[];
  periodLabel: string;
  exportedBy: string;
}): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'The Tjakra Semarang';
  wb.created = new Date();

  const printedAt = new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });

  for (const ds of params.datasets) {
    const ws = wb.addWorksheet(ds.sheetName.slice(0, 31), {
      views: [{ state: 'frozen', ySplit: 5 }],
    });

    const colCount = ds.columns.length;
    ws.mergeCells(1, 1, 1, colCount);
    const titleCell = ws.getCell(1, 1);
    titleCell.value = `THE TJAKRA SEMARANG — ${ds.title.toUpperCase()}`;
    titleCell.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F3D2E' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    ws.getRow(1).height = 28;

    ws.mergeCells(2, 1, 2, colCount);
    const metaCell = ws.getCell(2, 1);
    metaCell.value = `Periode: ${params.periodLabel}   |   Dicetak oleh: ${params.exportedBy}   |   Tanggal cetak: ${printedAt}`;
    metaCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF101216' } };
    metaCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8F6F1' } };
    metaCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    metaCell.border = { bottom: { style: 'medium', color: { argb: 'FFC5A059' } } };
    ws.getRow(2).height = 20;

    ws.getRow(3).height = 8;

    const headerRowIdx = 5;
    const headerRow = ws.getRow(headerRowIdx);
    headerRow.height = 24;
    ds.columns.forEach((col, i) => {
      const c = headerRow.getCell(i + 1);
      c.value = col.header;
      c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF165B45' } };
      c.alignment = { vertical: 'middle', horizontal: col.align ?? 'left' };
      c.border = {
        top: { style: 'thin', color: { argb: 'FF0F3D2E' } },
        bottom: { style: 'medium', color: { argb: 'FFC5A059' } },
        left: { style: 'thin', color: { argb: 'FF0F3D2E' } },
        right: { style: 'thin', color: { argb: 'FF0F3D2E' } },
      };
      ws.getColumn(i + 1).width = col.width;
    });

    if (ds.rows.length === 0) {
      ws.mergeCells(headerRowIdx + 1, 1, headerRowIdx + 1, colCount);
      const emptyCell = ws.getCell(headerRowIdx + 1, 1);
      emptyCell.value = 'Tidak ada data pada rentang waktu yang dipilih.';
      emptyCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF78716C' } };
      emptyCell.alignment = { vertical: 'middle', horizontal: 'center' };
      ws.getRow(headerRowIdx + 1).height = 24;
    } else {
      ds.rows.forEach((rowVals, rIdx) => {
        const row = ws.getRow(headerRowIdx + 1 + rIdx);
        row.height = 20;
        const bg = rIdx % 2 === 1 ? 'FFF8F6F1' : 'FFFFFFFF';
        rowVals.forEach((val, cIdx) => {
          const cell = row.getCell(cIdx + 1);
          const colSpec = ds.columns[cIdx];
          cell.value = val;
          cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF101216' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
          cell.alignment = { vertical: 'middle', horizontal: colSpec?.align ?? 'left' };
          if (colSpec?.currency && typeof val === 'number') {
            cell.numFmt = '"Rp "#,##0';
          }
          cell.border = {
            bottom: { style: 'thin', color: { argb: 'FFE2DCC9' } },
            left: { style: 'thin', color: { argb: 'FFE2DCC9' } },
            right: { style: 'thin', color: { argb: 'FFE2DCC9' } },
          };
        });
      });

      if (ds.summaryRow) {
        const sumRow = ws.getRow(headerRowIdx + 1 + ds.rows.length);
        sumRow.height = 22;
        ds.summaryRow.forEach((val, cIdx) => {
          const cell = sumRow.getCell(cIdx + 1);
          const colSpec = ds.columns[cIdx];
          cell.value = val;
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F3D2E' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1EDE2' } };
          cell.alignment = { vertical: 'middle', horizontal: colSpec?.align ?? 'left' };
          if (colSpec?.currency && typeof val === 'number') {
            cell.numFmt = '"Rp "#,##0';
          }
          cell.border = {
            top: { style: 'medium', color: { argb: 'FFC5A059' } },
            bottom: { style: 'medium', color: { argb: 'FF0F3D2E' } },
          };
        });
      }
    }
  }

  const ab = await wb.xlsx.writeBuffer();
  return Buffer.from(ab);
}

export function generatePdfBuffer(params: {
  datasets: ExportDataset[];
  periodLabel: string;
  exportedBy: string;
}): Buffer {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const printedAt = new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });

  const drawHeader = (subtitle: string) => {
    doc.setFillColor(15, 61, 46); // #0F3D2E
    doc.rect(0, 0, pageWidth, 64, 'F');
    doc.setFillColor(197, 160, 89); // #C5A059
    doc.rect(0, 64, pageWidth, 3, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('THE TJAKRA SEMARANG — LAPORAN MANAJEMEN', 36, 28);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(235, 232, 224);
    doc.text(`${subtitle}  |  Periode: ${params.periodLabel}`, 36, 46);

    doc.setFontSize(8.5);
    doc.text(`Dicetak: ${printedAt} · ${params.exportedBy}`, pageWidth - 36, 46, { align: 'right' });
  };

  params.datasets.forEach((ds, idx) => {
    if (idx > 0) doc.addPage();
    drawHeader(ds.title);

    doc.setTextColor(16, 18, 22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(ds.title, 36, 92);

    const formattedRows = ds.rows.map((row) =>
      row.map((val, cIdx) => {
        if (ds.columns[cIdx]?.currency && typeof val === 'number') return fmtIDR(val);
        return String(val);
      })
    );

    const formattedSummary = ds.summaryRow
      ? ds.summaryRow.map((val, cIdx) => {
          if (ds.columns[cIdx]?.currency && typeof val === 'number') return fmtIDR(val);
          return String(val);
        })
      : undefined;

    const columnStyles: Record<number, { halign?: 'left' | 'right' | 'center' }> = {};
    ds.columns.forEach((col, cIdx) => {
      if (col.align) columnStyles[cIdx] = { halign: col.align };
    });

    autoTable(doc, {
      startY: 104,
      margin: { left: 36, right: 36, bottom: 42 },
      head: [ds.columns.map((c) => c.header)],
      body: formattedRows.length > 0 ? formattedRows : [[`Tidak ada data untuk periode ${params.periodLabel}`]],
      foot: formattedSummary && formattedRows.length > 0 ? [formattedSummary] : undefined,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: 5,
        textColor: [16, 18, 22],
        lineColor: [226, 220, 201],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [15, 61, 46],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'left',
      },
      alternateRowStyles: {
        fillColor: [248, 246, 241],
      },
      footStyles: {
        fillColor: [241, 237, 226],
        textColor: [15, 61, 46],
        fontStyle: 'bold',
      },
      columnStyles,
    });
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 113, 108);
    doc.text('Dokumen Resmi Panel Pengelola The Tjakra · Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang, Semarang', 36, pageHeight - 20);
    doc.text(`Halaman ${p} dari ${totalPages}`, pageWidth - 36, pageHeight - 20, { align: 'right' });
  }

  return Buffer.from(doc.output('arraybuffer'));
}
