import {tours, posts} from './catalog.js';
import {sections, exists} from './seo.js';
import {Footer, Header, PageHead} from './ui.jsx';
import {Admin} from './admin.jsx';
import {Booking, Catalog, Detail, Home} from './pages.jsx';

export default function App({path, state, origin, local}) {
  const [, section, slug] = path.split('/');
  const item = (section === 'blog' ? posts : tours).find((entry) => entry.slug === slug);
  let content;

  if (!exists(path)) {
    content = <PageHead title="Página no encontrada" desc="Ese enlace no existe. Vuelve al inicio y elige un paquete en Tambopata."/>;
  } else if (path === '/') {
    content = <Home local={local}/>;
  } else if (section === 'admin') {
    content = <Admin path={path} state={state} origin={origin}/>;
  } else if (section === 'reservar' && item) {
    content = <Booking item={item} local={local}/>;
  } else if (['destinos', 'paquetes', 'blog'].includes(section)) {
    content = slug && item
      ? <Detail item={item} section={section} local={local}/>
      : <Catalog section={section} local={local}/>;
  } else {
    content = (
      <>
        <PageHead title={sections[section]} desc="Turismo de naturaleza en Tambopata, Madre de Dios." crumbs={[{href: '/', label: 'Inicio'}, {label: sections[section]}]}/>
        <section className="section narrow">
          {section === 'nosotros' ? (
            <>
              <h2>La propuesta</h2>
              <p>Amazonía Tours reúne salidas cortas y de varios días en Tambopata para observar fauna sin convertir el bosque en un recorrido apurado.</p>
              <h2>Cómo se trabaja</h2>
              <p>Grupos de hasta 8 personas, guías de la zona y precios visibles antes de reservar. La información del sitio es referencial: confirma siempre las condiciones con un operador autorizado.</p>
              <h2>Este sitio</h2>
              <p>Es un proyecto académico. El formulario guarda una solicitud de prueba en este computador y no procesa pagos.</p>
            </>
          ) : (
            <>
              <h2>Arma tu salida desde un paquete</h2>
              <p>Elige la experiencia, revisa el día a día y deja una solicitud de demostración. No hay atención comercial real.</p>
              <a className="button" href="/paquetes">Ver paquetes</a>
            </>
          )}
        </section>
      </>
    );
  }

  return (
    <>
      <Header/>
      <main id="contenido">{content}</main>
      <Footer/>
    </>
  );
}
