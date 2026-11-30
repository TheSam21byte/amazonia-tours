export function audit(html) {
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1] || '';
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  const keyword = html.match(/<meta name="keywords" content="([^"]*)"/)?.[1] || '';
  const headings = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/g)];
  const results = [
    {name: 'Título descriptivo (más de 15 caracteres)', ok: title.length > 15},
    {name: 'Metadescripción presente', ok: /<meta name="description" content="[^"]+"/.test(html)},
    {name: 'Encabezado H1 presente', ok: headings.length > 0},
    {name: 'Imágenes con atributo alt', ok: [...html.matchAll(/<img\b[^>]*>/g)].every((img) => /\balt="[^"]+"/.test(img[0]))},
    {name: 'Enlaces internos rastreables', ok: /<a[^>]+href="\//.test(html)},
    {name: 'Viewport móvil', ok: html.includes('name="viewport"')},
    {name: 'URL canónica', ok: html.includes('rel="canonical"')},
    {name: 'Página permite indexación', ok: !html.includes('content="noindex')},
  ];
  const advanced = [
    {name: 'Título entre 30 y 65 caracteres', ok: title.length >= 30 && title.length <= 65},
    {name: 'Metadescripción entre 70 y 160 caracteres', ok: description.length >= 70 && description.length <= 160},
    {name: 'Un solo encabezado H1', ok: headings.length === 1},
    {name: 'Imagen Open Graph', ok: /property="og:image" content="https?:\/\/[^"]+"/.test(html)},
    {name: 'Datos estructurados JSON-LD', ok: html.includes('application/ld+json')},
    {name: 'Palabra clave presente en el título', ok: keyword.length > 2 && title.toLowerCase().includes(keyword.toLowerCase())},
  ];
  return {
    results,
    advanced,
    score: Math.round(results.filter((item) => item.ok).length / results.length * 100),
  };
}
