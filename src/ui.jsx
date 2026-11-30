import {useState} from 'react';
import {tours} from './catalog.js';
import {photos} from './photos.js';

export const money = (n) => `S/ ${new Intl.NumberFormat('es-PE').format(Number(n) || 0)}`;

export function Photo({id, local, hero = false}) {
  const photo = photos[id] || photos.forest;
  const src = local?.includes(id) ? '/photos/' + photo.file : photo.url;
  return (
    <img
      className={hero ? 'hero-photo' : undefined}
      src={src}
      alt={photo.alt}
      width="1280"
      height="850"
      loading={hero ? 'eager' : 'lazy'}
      fetchPriority={hero ? 'high' : 'auto'}
      decoding="async"
      onError={(event) => {
        const img = event.currentTarget;
        if (img.dataset.fb === 'done') return;
        if (!img.dataset.fb) {
          img.dataset.fb = 'art';
          img.src = `/art/${id}.svg`;
          return;
        }
        img.dataset.fb = 'done';
        img.src = '/art/forest.svg';
      }}
    />
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const links = [['/', 'Inicio'], ['/destinos', 'Destinos'], ['/paquetes', 'Paquetes'], ['/blog', 'Blog'], ['/nosotros', 'Nosotros'], ['/contacto', 'Contacto']];
  return (
    <header>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <a className="brand" href="/">✦ AMAZONÍA <span>TOURS</span></a>
      <button className="menu" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>Menú</button>
      <nav id="site-nav" className={open ? 'open' : ''}>
        {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        <a className="quiet" href="/admin">Laboratorio SEO</a>
        <a className="button small" href="/paquetes">Reservar</a>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <strong>✦ Amazonía Tours</strong>
          <p>Puerto Maldonado · Madre de Dios · Perú</p>
          <p>Salidas de naturaleza en Tambopata, con grupos reducidos y guía local.</p>
        </div>
        <div>
          <strong>Paquetes</strong>
          {tours.map((tour) => <a key={tour.slug} href={'/paquetes/' + tour.slug}>{tour.name}</a>)}
        </div>
        <div>
          <strong>Explorar</strong>
          <a href="/destinos">Destinos</a>
          <a href="/blog">Guías de viaje</a>
          <a href="/contacto">Contacto</a>
          <a href="/admin">Laboratorio SEO</a>
        </div>
      </div>
      <small>Proyecto académico ficticio. No hay cobros ni salidas comerciales reales.</small>
      <p><a href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide?hl=es">Guía oficial de Google</a></p>
      <details>
        <summary>Créditos fotográficos</summary>
        {Object.entries(photos).map(([id, photo]) => (
          <p key={id}><a href={photo.source}>{photo.author}</a> · {photo.license} · <a href={photo.licenseUrl}>Licencia</a></p>
        ))}
      </details>
    </footer>
  );
}

export function Crumbs({items}) {
  return (
    <nav className="crumbs" aria-label="Ruta de navegación">
      {items.map((item, index) => (
        <span key={item.label}>
          {index > 0 && <span aria-hidden="true"> / </span>}
          {item.href ? <a href={item.href}>{item.label}</a> : <span>{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function PageHead({title, desc, crumbs}) {
  return (
    <section className="pagehead">
      {crumbs && <Crumbs items={crumbs}/>}
      <span className="eyebrow">Tambopata · Madre de Dios</span>
      <h1>{title}</h1>
      <p>{desc}</p>
    </section>
  );
}

export function Cards({items, base, local}) {
  return (
    <div className="cards">
      {items.map((item) => (
        <article className="card" key={item.slug}>
          <a className="card-photo" href={`/${base}/${item.slug}`}>
            <Photo id={item.img} local={local}/>
            <span className="photo-tag">{item.tag || 'Guía de viaje'}</span>
            {item.badge && <span className="badge">{item.badge}</span>}
          </a>
          <div className="pad">
            <h2><a href={`/${base}/${item.slug}`}>{item.name}</a></h2>
            <p>{item.desc}</p>
            {item.highlights && (
              <ul className="chips">
                {item.highlights.slice(0, 3).map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
            )}
            {item.price && <div className="price">{money(item.price)} <small>· {item.days} · por persona</small></div>}
            <div className="card-actions">
              {item.price
                ? <a className="button" href={'/reservar/' + item.slug}>Reservar</a>
                : <a className="button outline" href={`/${base}/${item.slug}`}>Leer guía</a>}
              {item.price && <a className="button outline" href={`/${base}/${item.slug}`}>Ver detalle</a>}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
