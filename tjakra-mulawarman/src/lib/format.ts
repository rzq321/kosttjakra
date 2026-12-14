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

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'kos'
  );
}
