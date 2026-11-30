import {tours, posts} from './catalog.js';

export const sections = {
  destinos: 'Destinos turísticos en Tambopata',
  paquetes: 'Paquetes turísticos en Tambopata',
  blog: 'Guías de viaje a Tambopata',
  nosotros: 'Sobre Amazonía Tours en Tambopata',
  contacto: 'Contacto para tours en Tambopata',
};

const staticSeo = {
  '/': {
    title: 'Tambopata te está llamando | Amazonía Tours',
    description: 'Reserva paquetes en Tambopata: Lago Sandoval, collpas de guacamayos y selva en Madre de Dios, con guías locales.',
    keyword: 'Tambopata',
    image: 'river',
  },
  '/destinos': {
    title: 'Destinos turísticos en Tambopata | Amazonía Tours',
    description: 'Conoce destinos en Tambopata, Madre de Dios: lago Sandoval, collpas de guacamayos y bosque de la reserva amazónica.',
    keyword: 'Tambopata',
    image: 'forest',
  },
  '/paquetes': {
    title: 'Paquetes turísticos en Tambopata | Amazonía Tours',
    description: 'Elige tu paquete en Tambopata. Canoa al lago, collpa de guacamayos o varios días de selva, con guía y grupo reducido.',
    keyword: 'Tambopata',
    image: 'birds',
  },
  '/blog': {
    title: 'Guías de viaje a Tambopata | Amazonía Tours',
    description: 'Prepara tu viaje a Tambopata: mejor época, qué llevar y cómo visitar el lago Sandoval con respeto por la selva.',
    keyword: 'Tambopata',
    image: 'lake',
  },
  '/nosotros': {
    title: 'Sobre Amazonía Tours en Tambopata, Perú',
    description: 'Amazonía Tours presenta experiencias de naturaleza en Tambopata, Madre de Dios, con información clara para planificar.',
    keyword: 'Tambopata',
    image: 'forest',
  },
  '/contacto': {
    title: 'Contacto para tours en Tambopata | Amazonía Tours',
    description: 'Escríbenos para armar tu salida en Tambopata. Este canal pertenece a un proyecto académico y no confirma cupos reales.',
    keyword: 'Tambopata',
    image: 'river',
  },
};

export const pages = [
  '/',
  '/destinos',
  '/paquetes',
  '/blog',
  '/nosotros',
  '/contacto',
  ...tours.map((tour) => '/paquetes/' + tour.slug),
  ...tours.slice(0, 3).map((tour) => '/destinos/' + tour.slug),
  ...posts.map((post) => '/blog/' + post.slug),
];

export const admins = [
  '/admin',
  '/admin/reservas',
  '/admin/seo',
  '/admin/auditoria',
  '/admin/metricas',
  '/admin/palabras-clave',
];

export const exists = (p) => pages.includes(p) || admins.includes(p) || tours.some((tour) => p === '/reservar/' + tour.slug);

export function defaults(p) {
  if (staticSeo[p]) return {...staticSeo[p], indexable: true};
  const [, section, slug] = p.split('/');
  const item = (section === 'blog' ? posts : tours).find((entry) => entry.slug === slug);
  if (item && section === 'destinos') {
    return {
      title: item.destinoTitle,
      description: item.destinoDesc,
      keyword: item.keyword,
      image: item.img,
      indexable: true,
    };
  }
  if (item) {
    return {
      title: item.seoTitle,
      description: item.desc,
      keyword: item.keyword,
      image: item.img,
      indexable: true,
    };
  }
  return {...staticSeo['/'], indexable: true};
}

export function metadata(p, state) {
  const base = defaults(p);
  const saved = state.seo?.[p] || {};
  return {
    ...base,
    ...saved,
    image: saved.image || base.image,
    indexable: pages.includes(p) && saved.indexable !== false,
  };
}

export function structuredData(p, origin, meta) {
  const [, section, slug] = p.split('/');
  const item = (section === 'blog' ? posts : tours).find((entry) => entry.slug === slug);
  const crumbs = [{name: 'Inicio', url: origin + '/'}];
  if (sections[section]) crumbs.push({name: sections[section], url: origin + '/' + section});
  if (item) crumbs.push({name: item.name, url: origin + p});

  const graph = [
    {
      '@type': 'TravelAgency',
      name: 'Amazonía Tours',
      url: origin + '/',
      description: 'Experiencias de naturaleza en Tambopata, Madre de Dios, Perú.',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Puerto Maldonado',
        addressRegion: 'Madre de Dios',
        addressCountry: 'PE',
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    },
  ];

  if (item?.price && section !== 'blog') {
    graph.push({
      '@type': 'TouristTrip',
      name: item.name,
      description: meta.description,
      touristType: 'Ecoturismo',
      url: origin + p,
      offers: {
        '@type': 'Offer',
        price: String(item.price),
        priceCurrency: 'PEN',
        availability: 'https://schema.org/InStock',
        url: origin + '/reservar/' + item.slug,
      },
    });
  } else {
    graph.push({
      '@type': 'WebPage',
      name: meta.title,
      description: meta.description,
      url: origin + (pages.includes(p) ? p : '/'),
      inLanguage: 'es-PE',
    });
  }

  return {'@context': 'https://schema.org', '@graph': graph};
}
