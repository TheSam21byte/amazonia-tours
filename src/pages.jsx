import {useState} from 'react';
import {tours, posts} from './catalog.js';
import {photos} from './photos.js';
import {sections} from './seo.js';
import {Cards, Crumbs, PageHead, Photo, money} from './ui.jsx';

async function api(url, data) {
  const response = await fetch(url, data === undefined ? {} : {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || 'Error');
  return result;
}

const reasons = [
  ['Grupos de hasta 8', 'Menos ruido en la canoa y más tiempo con el guía.'],
  ['Salidas de madrugada', 'El lago y la collpa se observan cuando la fauna está activa.'],
  ['Desde Puerto Maldonado', 'El recojo sale de la ciudad. No tienes que armar la logística.'],
  ['Precio claro', 'El total del formulario es por persona, sin letras pequeñas.'],
];

const quotes = [
  ['Vi los lobos de río a pocos metros de la canoa. Valió la madrugada.', 'Lucía · Lago Sandoval'],
  ['La collpa al amanecer es el momento que uno viene a buscar.', 'Mateo · Collpa Chuncho'],
  ['Tres días alcanzaron para bajar el ritmo y mirar el bosque de verdad.', 'Ana · Experiencia amazónica'],
];

export function Home({local}) {
  const featured = tours[0];
  return (
    <>
      <section className="hero">
        <Photo id="river" local={local} hero/>
        <span className="mote a" aria-hidden="true"/>
        <span className="mote b" aria-hidden="true"/>
        <div className="hero-copy">
          <span className="eyebrow">Madre de Dios · Perú</span>
          <h1>Tambopata te está llamando.</h1>
          <p>Canoa al amanecer, guacamayos en la collpa y selva profunda. Elige el paquete y reserva tu lugar en un grupo reducido.</p>
          <div className="hero-actions">
            <a className="button" href={'/reservar/' + featured.slug}>Reservar Lago Sandoval · {money(featured.price)}</a>
            <a className="button ghost" href="/paquetes">Ver todos los paquetes</a>
          </div>
          <dl className="hero-stats">
            <div><dt>Desde</dt><dd>{money(180)}</dd></div>
            <div><dt>Salidas</dt><dd>Cada mañana</dd></div>
            <div><dt>Grupo</dt><dd>Hasta 8</dd></div>
          </dl>
        </div>
        <span className="hero-credit">{photos.river.alt} · {photos.river.author}</span>
      </section>

      <div className="marquee" aria-hidden="true">
        <div>
          {['Lago Sandoval', 'Collpa Chuncho', 'Guacamayos', 'Lobo de río', 'Selva primaria', 'Puerto Maldonado'].concat(['Lago Sandoval', 'Collpa Chuncho', 'Guacamayos', 'Lobo de río', 'Selva primaria', 'Puerto Maldonado']).map((word, index) => <span key={word + index}>{word}</span>)}
        </div>
      </div>

      <section className="trust-strip">
        <span>Guías de la zona</span>
        <span>Grupos reducidos</span>
        <span>Madre de Dios, Perú</span>
      </section>

      <section className="section">
        <div className="sectiontitle">
          <div>
            <span className="eyebrow">Empieza por aquí</span>
            <h2>El paquete que más se elige</h2>
          </div>
          <a href="/paquetes">Ver los cuatro →</a>
        </div>
        <article className="feature">
          <Photo id={featured.img} local={local}/>
          <div>
            <span className="badge static">{featured.badge}</span>
            <h2>{featured.name}</h2>
            <p>{featured.story}</p>
            <ul className="ticks">{featured.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
            <div className="price">{money(featured.price)} <small>por persona · {featured.days}</small></div>
            <a className="button" href={'/reservar/' + featured.slug}>Reservar este paquete</a>
            <a className="button outline" href={'/paquetes/' + featured.slug}>Ver el día a día</a>
          </div>
        </article>
      </section>

      <section className="section">
        <div className="sectiontitle">
          <div>
            <span className="eyebrow">Cuatro formas de entrar a la selva</span>
            <h2>Elige tu salida</h2>
          </div>
        </div>
        <Cards items={tours} base="paquetes" local={local}/>
      </section>

      <section className="section reasons">
        {reasons.map(([title, text]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>

      <section className="section">
        <span className="eyebrow">Tambopata en imágenes</span>
        <h2>Así se ve la reserva</h2>
        <div className="mosaic">
          {Object.entries(photos).map(([id, photo]) => (
            <figure key={id}>
              <Photo id={id} local={local}/>
              <figcaption>{photo.alt}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="section">
        <span className="eyebrow">Relatos de ejemplo</span>
        <h2>Lo que la gente viene a ver</h2>
        <div className="quotes">
          {quotes.map(([text, who]) => (
            <blockquote key={who}>
              <p>{text}</p>
              <footer>{who}</footer>
            </blockquote>
          ))}
        </div>
        <p className="muted">Testimonios ilustrativos para la demostración. No son reseñas de clientes reales.</p>
      </section>

      <section className="section">
        <div className="sectiontitle">
          <div>
            <span className="eyebrow">Antes de reservar</span>
            <h2>Prepara el viaje</h2>
          </div>
          <a href="/blog">Ver las guías →</a>
        </div>
        <Cards items={posts} base="blog" local={local}/>
      </section>

      <section className="band">
        <h2>El lago sale al amanecer. El cupo es pequeño.</h2>
        <p>Reserva Lago Sandoval si tienes un día. Si tienes más tiempo, la collpa y la selva profunda están en la misma página.</p>
        <a className="button" href="/paquetes">Elegir un paquete</a>
      </section>
    </>
  );
}

export function Catalog({section, local}) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');
  const source = section === 'blog' ? posts : section === 'destinos' ? tours.slice(0, 3) : tours;
  let items = source.filter((item) => (item.name + ' ' + item.desc).toLowerCase().includes(search.toLowerCase()));
  if (sort === 'price') items = [...items].sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') items = [...items].sort((a, b) => b.price - a.price);

  return (
    <>
      <PageHead
        title={sections[section]}
        desc={section === 'paquetes' ? 'Cuatro salidas, de un día a una semana. El precio es por persona.' : 'Información para decidir el paquete antes de reservar.'}
        crumbs={[{href: '/', label: 'Inicio'}, {label: sections[section]}]}
      />
      <section className="section">
        <div className="filters">
          <label>Buscar<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ej. Sandoval o guacamayos"/></label>
          {section === 'paquetes' && (
            <label>Ordenar
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="">Destacados</option>
                <option value="price">Menor precio</option>
                <option value="price-desc">Mayor precio</option>
              </select>
            </label>
          )}
        </div>
        <p className="muted">{items.length} {items.length === 1 ? 'resultado' : 'resultados'}</p>
        <Cards items={items} base={section} local={local}/>
        {!items.length && <p>No se encontraron resultados. Prueba con Sandoval, collpa o selva.</p>}
      </section>
    </>
  );
}

export function Detail({item, section, local}) {
  const gallery = item.gallery || [item.img];
  const reservable = Boolean(item.price);
  return (
    <>
      <PageHead
        title={item.name}
        desc={item.desc}
        crumbs={[{href: '/', label: 'Inicio'}, {href: '/' + section, label: sections[section]}, {label: item.name}]}
      />
      <section className="section detail">
        <div>
          <div className={gallery.length > 1 ? 'gallery' : 'gallery single'}>
            {gallery.map((id) => (
              <figure key={id}>
                <Photo id={id} local={local}/>
              </figure>
            ))}
          </div>
          <h2>{reservable ? 'Así se vive' : 'Para planificar'}</h2>
          <p>{item.story || item.desc}</p>
          {item.highlights && <ul className="ticks">{item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>}
          {item.itinerary && (
            <>
              <h2>Día a día</h2>
              <ol className="timeline">
                {item.itinerary.map((step) => <li key={step.time}><strong>{step.time}</strong><span>{step.text}</span></li>)}
              </ol>
            </>
          )}
          {item.includes && (
            <>
              <h2>Qué incluye</h2>
              <ul className="ticks">{item.includes.map((include) => <li key={include}>{include}</li>)}</ul>
            </>
          )}
        </div>
        {reservable ? (
          <aside className="buybox">
            <span className="eyebrow">Reserva tu lugar</span>
            <div className="price">{money(item.price)} <small>por persona</small></div>
            <p>{item.days} · grupo de hasta 8 · salida desde Puerto Maldonado</p>
            <a className="button" href={'/reservar/' + item.slug}>Reservar ahora</a>
            <p className="muted">La solicitud es una demostración académica. No hay cobro ni cupo real.</p>
          </aside>
        ) : (
          <aside className="buybox">
            <span className="eyebrow">¿Listo para ir?</span>
            <p>Esta guía prepara la visita. El paquete lo reservas en la página de experiencias.</p>
            <a className="button" href="/paquetes">Ver paquetes</a>
          </aside>
        )}
      </section>
      <section className="section">
        <h2>Otras salidas</h2>
        <Cards items={tours.filter((tour) => tour.slug !== item.slug).slice(0, 3)} base="paquetes" local={local}/>
      </section>
    </>
  );
}

export function Booking({item, local}) {
  const [people, setPeople] = useState(1);
  const [message, setMessage] = useState('');
  const [ok, setOk] = useState(false);
  const [sending, setSending] = useState(false);
  return (
    <>
      <PageHead
        title={'Reservar ' + item.name}
        desc="Deja tus datos de prueba. El total se calcula al instante y no se realiza ningún cobro."
        crumbs={[{href: '/', label: 'Inicio'}, {href: '/paquetes/' + item.slug, label: item.name}, {label: 'Reserva'}]}
      />
      <section className="section booking">
        <form onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          setSending(true);
          setOk(false);
          try {
            await api('/api/book', {...Object.fromEntries(new FormData(form)), slug: item.slug, people});
            setMessage('Solicitud de prueba registrada. En el laboratorio SEO puedes verla en Reservas.');
            setOk(true);
            form.reset();
            setPeople(1);
          } catch (error) {
            setMessage(error.message);
          } finally {
            setSending(false);
          }
        }}>
          <label>Nombre<input name="name" autoComplete="name" required/></label>
          <label>Correo<input name="email" type="email" autoComplete="email" required/></label>
          <label>Fecha de la salida<input name="date" type="date" required/></label>
          <label>Personas
            <input name="people" type="number" min="1" max="20" value={people} onChange={(event) => setPeople(Number(event.target.value) || 1)} required/>
          </label>
          <button className="button" disabled={sending}>{sending ? 'Enviando…' : 'Confirmar solicitud'}</button>
          <p role="status" className={ok ? 'status-ok' : ''}>{message}</p>
          <p className="muted">Usa datos ficticios. Este formulario no confirma una salida real.</p>
        </form>
        <aside className="buybox">
          <Photo id={item.img} local={local}/>
          <h2>{item.name}</h2>
          <p>{item.days} · {money(item.price)} por persona</p>
          <div className="price">{money(item.price * people)} <small>total estimado</small></div>
        </aside>
      </section>
    </>
  );
}
