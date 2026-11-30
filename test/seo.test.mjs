import test from 'node:test';
import assert from 'node:assert/strict';
import {audit} from '../server/audit.mjs';
import {metadata, pages, exists, defaults} from '../src/seo.js';
import {buildHead} from '../src/head.js';

const html = '<title>Tours en Tambopata | Amazonía Tours</title><meta name="description" content="Visita Tambopata"><h1>Tour</h1><img alt="Bosque"><a href="/paquetes">Tour</a><meta name="viewport"><link rel="canonical">';

test('auditoría optimizada y deficiente', () => {
  assert.equal(audit(html).score, 100);
  const poor = html
    .replace(/<title>.*?<\/title>/, '<title>Inicio</title>')
    .replace(/<meta name="description"[^>]*>/, '') + '<meta name="robots" content="noindex,follow">';
  assert.equal(audit(poor).score, 63);
});

test('indexación y rutas', () => {
  assert.equal(metadata('/admin', {seo: {}}).indexable, false);
  assert.equal(metadata('/paquetes/lago-sandoval', {seo: {'/paquetes/lago-sandoval': {indexable: false}}}).indexable, false);
  assert.ok(pages.every(exists));
  assert.equal(exists('/ruta-inexistente'), false);
});

test('los metadatos públicos caben en el rango recomendado', () => {
  for (const page of pages) {
    const meta = defaults(page);
    assert.ok(meta.title.length >= 30 && meta.title.length <= 65, `${page} título ${meta.title.length}: ${meta.title}`);
    assert.ok(meta.description.length >= 70 && meta.description.length <= 160, `${page} descripción ${meta.description.length}`);
    assert.ok(meta.title.toLowerCase().includes(meta.keyword.toLowerCase()), `${page} no contiene ${meta.keyword}`);
  }
});

test('el head incluye Open Graph y JSON-LD', () => {
  const home = defaults('/');
  const head = buildHead({
    ...home,
    canonical: 'http://localhost:5173/',
    image: 'http://localhost:5173/photos/rio-tambopata.jpg',
    jsonLd: {'@context': 'https://schema.org', name: 'Amazonía Tours'},
  });
  assert.match(head, /property="og:image"/);
  assert.match(head, /application\/ld\+json/);
  assert.doesNotMatch(head, /noindex/);
  const hidden = buildHead({...home, indexable: false, canonical: 'http://localhost:5173/admin', jsonLd: {}});
  assert.match(hidden, /noindex/);
});
