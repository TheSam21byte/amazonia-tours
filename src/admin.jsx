import {useState} from 'react';
import {defaults, pages} from './seo.js';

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

function AdminNav() {
  const links = [
    ['/admin', 'Resumen'],
    ['/admin/reservas', 'Reservas'],
    ['/admin/seo', 'Editor SEO'],
    ['/admin/auditoria', 'Auditoría'],
    ['/admin/palabras-clave', 'Palabras clave'],
    ['/admin/metricas', 'Métricas'],
    ['/sitemap.xml', 'Sitemap XML'],
    ['/robots.txt', 'Robots.txt'],
  ];
  return (
    <aside>
      <strong>LABORATORIO SEO</strong>
      {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
    </aside>
  );
}

function PageSelect({value, onChange}) {
  return (
    <label>Página
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {pages.map((page) => <option key={page} value={page}>{page === '/' ? 'Inicio' : page}</option>)}
      </select>
    </label>
  );
}

function lengthHint(value, min, max) {
  const ok = value.length >= min && value.length <= max;
  return <span className={ok ? 'hint ok' : 'hint'}>{value.length} caracteres · rango {min}-{max}</span>;
}

function Editor({state, origin}) {
  const [url, setUrl] = useState('/paquetes/lago-sandoval');
  const [draft, setDraft] = useState(state.seo['/paquetes/lago-sandoval'] || defaults('/paquetes/lago-sandoval'));
  const [message, setMessage] = useState('');
  const field = (key, value) => setDraft((current) => ({...current, [key]: value}));
  const keywordInTitle = draft.keyword && draft.title.toLowerCase().includes(draft.keyword.toLowerCase());

  return (
    <>
      <h1>Editor SEO</h1>
      <p>Estos campos salen en el HTML inicial. La vista previa imita un resultado de búsqueda.</p>
      <div className="editorgrid">
        <form onSubmit={async (event) => {
          event.preventDefault();
          try {
            await api('/api/seo', {url, ...draft});
            setMessage('Metadatos guardados. Recarga la página pública y revisa el código fuente.');
          } catch (error) {
            setMessage(error.message);
          }
        }}>
          <PageSelect value={url} onChange={(page) => {
            setUrl(page);
            setDraft(state.seo[page] || defaults(page));
            setMessage('');
            api('/api/seo?url=' + encodeURIComponent(page)).then(setDraft).catch((error) => setMessage(error.message));
          }}/>
          <label>Título SEO {lengthHint(draft.title || '', 30, 65)}
            <input value={draft.title} onChange={(event) => field('title', event.target.value)}/>
          </label>
          <label>Metadescripción {lengthHint(draft.description || '', 70, 160)}
            <textarea rows="4" value={draft.description} onChange={(event) => field('description', event.target.value)}/>
          </label>
          <label>Palabra clave interna
            <input value={draft.keyword} onChange={(event) => field('keyword', event.target.value)}/>
          </label>
          <p className={keywordInTitle ? 'hint ok' : 'hint'}>{keywordInTitle ? 'La palabra clave aparece en el título.' : 'Incluye la palabra clave dentro del título.'}</p>
          <label className="inline"><input type="checkbox" checked={!!draft.indexable} onChange={(event) => field('indexable', event.target.checked)}/> Permitir indexación</label>
          <button type="button" className="button outline" onClick={() => setDraft({title: 'Inicio', description: '', keyword: '', indexable: false})}>Cargar versión deficiente</button>
          <button type="button" className="button outline" onClick={() => setDraft(defaults(url))}>Restaurar optimizada</button>
          <button className="button">Guardar cambios</button>
          <p role="status">{message}</p>
        </form>
        <div>
          <h2>Vista previa de búsqueda</h2>
          <div className="serp">
            <small>{origin + url}</small>
            <h3>{draft.title || '(Sin título)'}</h3>
            <p>{draft.description || '(Sin descripción)'}</p>
          </div>
          <p className="muted">Google puede reescribir el título o el fragmento. Esta caja es ilustrativa. La meta keywords solo sirve para la práctica: Google no la usa como factor de ranking.</p>
          <a className="button outline" href={url} target="_blank" rel="noreferrer">Ver página</a>
          <a href="/admin/auditoria">Auditar</a>
        </div>
      </div>
    </>
  );
}

function Audit({state}) {
  const [url, setUrl] = useState('/paquetes/lago-sandoval');
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState(state.audits || []);
  return (
    <>
      <h1>Auditoría SEO</h1>
      <p>La nota usa las 8 comprobaciones de la demostración. Las recomendaciones avanzadas no cambian el 63 ni el 100.</p>
      <form onSubmit={async (event) => {
        event.preventDefault();
        setMessage('Analizando…');
        try {
          const report = await api('/api/audit', {url});
          setResult(report);
          setHistory((current) => [...current, {url, score: report.score, date: report.date}]);
          setMessage('');
        } catch (error) {
          setMessage(error.message);
        }
      }}>
        <PageSelect value={url} onChange={setUrl}/>
        <button className="button">Ejecutar auditoría</button>
        <p role="status">{message}</p>
      </form>
      {result && (
        <div className="audit-result">
          <h2>{result.score}/100 · Puntuación de la demostración</h2>
          <progress max="100" value={result.score}/>
          {result.results.map((item) => <p key={item.name} className={item.ok ? 'pass' : 'fail'}>{item.ok ? '✓' : '✕'} {item.name}</p>)}
          <h2>Recomendaciones avanzadas</h2>
          {result.advanced?.map((item) => <p key={item.name} className={item.ok ? 'pass' : 'fail'}>{item.ok ? '✓' : '✕'} {item.name}</p>)}
        </div>
      )}
      <h2>Historial de auditorías</h2>
      <div className="tablewrap">
        <table>
          <thead><tr><th>Página</th><th>Puntaje</th><th>Fecha</th></tr></thead>
          <tbody>
            {history.slice().reverse().map((item, index) => (
              <tr key={item.date + item.url + index}><td>{item.url}</td><td>{item.score}/100</td><td>{item.date.slice(0, 19).replace('T', ' ')}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {!history.length && <p>Todavía no hay auditorías guardadas.</p>}
      <p className="muted">No es una puntuación oficial ni una predicción de ranking.</p>
    </>
  );
}

function Metrics() {
  return (
    <>
      <h1>Rendimiento de búsqueda</h1>
      <p className="notice">Datos ficticios para la exposición. No provienen de Google.</p>
      <div className="stats">{[['Clics', '1,240'], ['Impresiones', '25,800'], ['CTR', '4.81%'], ['Posición media', '12.4']].map(([label, value]) => <div key={label}>{label}<strong>{value}</strong></div>)}</div>
      <h2>Clics orgánicos simulados</h2>
      <div className="bars">{[45, 85, 130, 210, 310, 460].map((value, index) => (
        <div key={value}><span>{value}</span><i style={{height: value / 460 * 220}}/><small>{['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'][index]}</small></div>
      ))}</div>
      <a href="https://search.google.com/search-console">Abrir Google Search Console</a>
    </>
  );
}

export function Admin({path, state, origin}) {
  let content;
  if (path === '/admin/seo') content = <Editor state={state} origin={origin}/>;
  else if (path === '/admin/auditoria') content = <Audit state={state}/>;
  else if (path === '/admin/metricas') content = <Metrics/>;
  else if (path === '/admin/palabras-clave') content = (
    <>
      <h1>Palabras clave</h1>
      <p>Términos objetivo de cada URL. No son volúmenes reales de búsqueda.</p>
      <div className="tablewrap">
        <table>
          <thead><tr><th>Página</th><th>Término objetivo</th></tr></thead>
          <tbody>{pages.map((page) => <tr key={page}><td><a href={page}>{page}</a></td><td>{(state.seo[page] || defaults(page)).keyword || 'Sin asignar'}</td></tr>)}</tbody>
        </table>
      </div>
      <p><a href="https://trends.google.com/trends/">Investigar en Google Trends</a></p>
    </>
  );
  else if (path === '/admin/reservas') content = (
    <>
      <h1>Solicitudes de reserva</h1>
      <div className="tablewrap">
        <table>
          <thead><tr><th>Nombre</th><th>Paquete</th><th>Fecha</th><th>Personas</th><th>Estado</th></tr></thead>
          <tbody>{state.reservas.map((reserva, index) => <tr key={reserva.email + reserva.date + index}><td>{reserva.name}</td><td>{reserva.slug}</td><td>{reserva.date}</td><td>{reserva.people}</td><td>Pendiente</td></tr>)}</tbody>
        </table>
      </div>
      {!state.reservas.length && <p>No hay solicitudes aún.</p>}
    </>
  );
  else content = (
    <>
      <span className="eyebrow">Demostración académica</span>
      <h1>Panel de control</h1>
      <div className="stats">{[['Reservas', state.reservas.length], ['Paquetes', 4], ['Artículos', 3], ['Auditorías', state.audits.length]].map(([label, value]) => <div key={label}>{label}<strong>{value}</strong></div>)}</div>
      <h2>Optimización paso a paso</h2>
      <p>Elige una página, audita su HTML, edita los metadatos y vuelve a medir.</p>
      <a className="button" href="/admin/seo">Abrir editor SEO</a>
      <a className="button outline" href="/admin/auditoria">Auditar página</a>
      <p className="notice">Entorno local sin autenticación. No publicar en Internet.</p>
    </>
  );
  return <div className="admin"><AdminNav/><section className="workspace">{content}</section></div>;
}
