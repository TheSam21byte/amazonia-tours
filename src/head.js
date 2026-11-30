export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[c]));

export function buildHead(meta) {
  const json = JSON.stringify(meta.jsonLd || {}).replace(/</g, '\\u003c');
  return [
    `<title>${esc(meta.title)}</title>`,
    meta.description ? `<meta name="description" content="${esc(meta.description)}">` : '',
    meta.keyword ? `<meta name="keywords" content="${esc(meta.keyword)}">` : '',
    `<link rel="canonical" href="${esc(meta.canonical)}">`,
    !meta.indexable ? '<meta name="robots" content="noindex,follow">' : '',
    `<meta property="og:title" content="${esc(meta.title)}">`,
    `<meta property="og:description" content="${esc(meta.description)}">`,
    `<meta property="og:url" content="${esc(meta.canonical)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="es_PE">',
    meta.image ? `<meta property="og:image" content="${esc(meta.image)}">` : '',
    '<meta name="twitter:card" content="summary_large_image">',
    `<script type="application/ld+json">${json}</script>`,
  ].filter(Boolean).join('');
}
