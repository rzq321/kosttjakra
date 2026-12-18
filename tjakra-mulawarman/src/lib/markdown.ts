function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInline(text: string): string {
  let out = escapeHtml(text);
  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code class="rounded bg-cream px-1.5 py-0.5 text-[0.875em] font-mono text-pine">$1</code>');
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-ink">$1</strong>');
  // Italic
  out = out.replace(/\*([^*]+)\*/g, '<em class="italic">$1</em>');
  // Links (izinkan hanya /path, #anchor, http://, https://)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
    const cleanHref = String(href).trim();
    const safe =
      cleanHref.startsWith('/') ||
      cleanHref.startsWith('#') ||
      /^https?:\/\//i.test(cleanHref);
    if (!safe) return label;
    const isExt = /^https?:\/\//i.test(cleanHref);
    return `<a href="${cleanHref}"${isExt ? ' target="_blank" rel="noopener"' : ''} class="font-semibold text-pine underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark">${label}</a>`;
  });
  return out;
}

export function renderMarkdownToHtml(markdown: string): string {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      html.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      html.push('</ol>');
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeLists();
      continue;
    }

    if (line.startsWith('### ')) {
      closeLists();
      html.push(`<h3 class="mt-7 font-display text-xl font-semibold text-ink">${renderInline(line.slice(4))}</h3>`);
      continue;
    }
    if (line.startsWith('## ')) {
      closeLists();
      html.push(`<h2 class="mt-9 font-display text-2xl font-semibold text-ink">${renderInline(line.slice(3))}</h2>`);
      continue;
    }
    if (line.startsWith('# ')) {
      closeLists();
      html.push(`<h2 class="mt-9 font-display text-2xl font-semibold text-ink">${renderInline(line.slice(2))}</h2>`);
      continue;
    }
    if (line.startsWith('> ')) {
      closeLists();
      html.push(
        `<blockquote class="my-5 border-l-4 border-gold bg-cream/60 px-4 py-3 text-sm italic leading-relaxed text-stone-700">${renderInline(line.slice(2))}</blockquote>`
      );
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        html.push('<ul class="my-4 list-disc space-y-2 pl-6 text-sm leading-relaxed text-stone-700 sm:text-base">');
        inUl = true;
      }
      html.push(`<li>${renderInline(line.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        html.push('<ol class="my-4 list-decimal space-y-2 pl-6 text-sm leading-relaxed text-stone-700 sm:text-base">');
        inOl = true;
      }
      html.push(`<li>${renderInline(line.replace(/^\d+\.\s+/, ''))}</li>`);
      continue;
    }

    closeLists();
    html.push(`<p class="my-4 text-sm leading-relaxed text-stone-700 sm:text-base">${renderInline(line)}</p>`);
  }

  closeLists();
  return html.join('\n');
}
