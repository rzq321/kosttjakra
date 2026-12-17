export function formatIDR(value: number | bigint): string {
  const n = typeof value === 'bigint' ? Number(value) : value;
  return `Rp ${n.toLocaleString('id-ID')}`;
}

export function formatIDRShort(value: number | bigint): string {
  const n = typeof value === 'bigint' ? Number(value) : value;
  if (n >= 1_000_000_000) {
    return `Rp${(n / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`;
  }
  if (n >= 1_000_000) {
    return `Rp${(n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  }
  if (n >= 1_000) {
    return `Rp${(n / 1_000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`;
  }
  return formatIDR(n);
}

export function formatDateID(value: Date | string | number): string {
  return new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateIDLong(value: Date | string | number): string {
  return new Date(value).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** Label waktu relatif singkat berbahasa Indonesia, mis. "Baru saja", "3 hari lalu". */
export function relativeID(value: Date | string | number): string {
  const diffMs = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} bulan lalu`;
  return `${Math.floor(months / 12)} tahun lalu`;
}

export function initialsOf(nameOrEmail: string | null | undefined): string {
  const clean = String(nameOrEmail || '').trim();
  if (!clean) return 'A';
  const local = clean.includes('@') ? clean.split('@')[0] : clean;
  const parts = local.split(/[\s._-]+/).filter(Boolean);
  return (parts[0]?.[0] || 'A').toUpperCase() + (parts[1]?.[0] || '').toUpperCase();
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'kos'
  );
}
