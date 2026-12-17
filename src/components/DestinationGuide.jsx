import React, {useEffect, useState} from 'react';
import {destinos, findDestino} from '../data/destinations.mjs';
import {guideFor, guideHref, guideSources} from '../data/destination-guides.mjs';
import {DestinationPhoto, PhotoCredit, findPhoto} from './DestinationPhoto.jsx';
import {OccupancySummary} from './LiveConditions.jsx';
import {consultarClima} from '../lib/weather.mjs';
import {loadGuideDestination, guideViewers} from '../lib/guide-destination.mjs';
import './destination-guide.css';

function Weather({destino}) {
  const [weather, setWeather] = useState(null);
  const [state, setState] = useState('loading');
  useEffect(() => {
    const abort = new AbortController();
    consultarClima(destino, {signal: abort.signal}).then(value => {
      setWeather(value); setState('ok');
    }).catch(() => { if (!abort.signal.aborted) setState('error'); });
    return () => abort.abort();
  }, [destino.id]);
  return <div className="weatherBox"><div className="weatherIcon" aria-hidden="true">☀</div><div>
    <span className="eyebrow">Consulta meteorológica</span><h3>{destino.nombre}</h3>
    <p>{state === 'ok' ? `${weather.temperatura} °C · precipitación ${weather.lluvia} mm` : state === 'loading' ? 'Consultando pronóstico…' : 'Clima no disponible en este momento.'}</p>
    <small>{state === 'ok' ? `Open-Meteo · ${weather.fecha} (hora local)` : 'Vuelve a consultar cuando el servicio esté disponible.'}</small>
  </div></div>;
}

export function GuideHeader() {
  return <header className="guideHeader"><a className="guideBrand" href="/" aria-label="TourIA Honduras, inicio">✺ Tour<span>IA</span><small>HONDURAS</small></a>
    <nav aria-label="Navegación de la guía"><a href="/#explorar">Todos los destinos</a><a className="guidePlanLink" href="/#planificador">Planear mi viaje ↗</a></nav>
  </header>;
}

export default function DestinationGuide({destinationId}) {
  const guide = guideFor(destinationId);
  const [catalog, setCatalog] = useState(() => ({id: destinationId, destination: findDestino(destinationId), state: 'loading'}));
  const current = catalog.id === destinationId ? catalog : {destination: findDestino(destinationId), state: 'loading'};
  const d = current.destination;
  const viewers = guideViewers(d);
  const [shareState, setShareState] = useState('');
  useEffect(() => {
    const abort = new AbortController();
    setCatalog({id: destinationId, destination: findDestino(destinationId), state: 'loading'});
    loadGuideDestination(destinationId, {signal: abort.signal}).then(value => {
      if (!abort.signal.aborted) setCatalog({id: destinationId, ...value});
    }).catch(() => { /* La navegación cancela la consulta anterior. */ });
    return () => abort.abort();
  }, [destinationId]);
  useEffect(() => {
    document.title = d ? `${d.nombre}: qué conocer · TourIA Honduras` : 'Destino no encontrado · TourIA Honduras';
  }, [d]);
  if (!d || !guide) return <div className="destinationGuide"><GuideHeader/><main className="guideContent"><h1>{guide && current.state === 'not_found' ? 'Este destino ya no figura en el catálogo del servicio.' : 'No encontramos esta guía.'}</h1><a href="/#explorar">Volver al catálogo de destinos ↗</a></main></div>;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(guideHref(d.id), window.location.origin).href);
      setShareState('Enlace copiado. Puedes pegarlo en WhatsApp.');
    } catch { setShareState('Copia la dirección de la barra del navegador para compartir esta guía.'); }
  }

  return <div className="destinationGuide"><GuideHeader/>
    <main>
      <div className="guideBreadcrumb"><a href="/#explorar">Destinos</a><span aria-hidden="true">/</span><span>{d.nombre}</span></div>
      <section className="guideHero" aria-labelledby="guide-title">
        <DestinationPhoto id={d.id} name={d.nombre} variant="guide"/>
        <div className="guideHeroCopy"><span className="guideKicker">GUÍAS TOURIA · {d.categoria.toLocaleUpperCase('es')}</span><h1 id="guide-title">{guide.title}</h1><p>⌖ {guide.location}</p></div>
        <PhotoCredit id={d.id}/>
      </section>
      <div className="guideContent">
        <div className="guideIntro"><p>{guide.intro}</p><button className="guideShare" onClick={copyLink}>Compartir guía ↗</button><span className="guideShareState" role="status">{shareState}</span></div>
        <p className="guideFinePrint" role="status">{current.state === 'loading' ? 'Consultando el catálogo del servicio; los valores iniciales son del catálogo local de demostración.' : current.origin === 'postgresql' ? 'Datos del destino consultados en el catálogo de PostgreSQL.' : current.state === 'fallback' ? 'No se pudo consultar el servicio. Se muestran valores del catálogo local de demostración.' : 'Datos del catálogo local de demostración del servicio.'}</p>
        <nav className="guideJump" aria-label="Secciones de la guía"><a href="#atractivos">Qué conocer <span>{guide.attractions.length}</span></a><a href="#historia">El lugar</a><a href="#tu-visita">Tu visita</a><a href="#fuentes">Fuentes</a></nav>
        <section id="atractivos" className="guideAttractions"><div className="guideSectionHeading"><span className="eyebrow">ENCUENTRA TU PRÓXIMA PARADA</span><h2>Lugares que <em>cuentan historias.</em></h2><p>Explora el destino y sus alrededores. Las excursiones cercanas se indican por separado para que puedas organizar los traslados.</p></div>
          <div className="attractionGrid">{guide.attractions.map((place, index) => <article className="attractionCard" id={`atractivo-${place.id}`} key={place.id}>
            {findPhoto(place.photo) ? <div className="attractionVisual"><DestinationPhoto id={place.photo} name={place.name} variant="attraction"/><PhotoCredit id={place.photo}/></div> : <div className="attractionUnpictured"><span aria-hidden="true">⌖</span><p>Descubre este lugar</p><small>Consulta la fuente y su ubicación.</small></div>}
            <div className="attractionCopy"><div className="attractionMeta"><span>0{index + 1}</span><b className={place.nearby ? 'nearby' : ''}>{place.nearby ? 'Excursión cercana' : 'En el destino'}</b></div>
              <h3>{place.name}</h3><p className="attractionLocation">⌖ {place.location}</p><p>{place.description}</p><ul className="attractionActivities" aria-label="Qué hacer">{place.activities.map(value => <li key={value}>{value}</li>)}</ul>
              <div className="attractionLinks"><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name}, ${place.location}, Honduras`)}`} target="_blank" rel="noreferrer">Ver ubicación ↗</a><a href={guideSources[place.sources[0]].url} target="_blank" rel="noreferrer">Consultar fuente ↗</a></div>
            </div>
          </article>)}</div>
        </section>
        <section id="historia" className="guideStory"><div><span className="eyebrow">CONOCE EL LUGAR</span><h2>{guide.contextTitle}</h2></div><p>{guide.context}</p></section>
        <section id="tu-visita" className="guideVisit"><div className="guideSectionHeading"><span className="eyebrow">ANTES DE SALIR</span><h2>Una visita <em>a tu manera.</em></h2></div>
          <div className="guideVisitGrid"><div className="guideConditions"><Weather destino={d}/><OccupancySummary destinationId={d.id}/><p className="guideFinePrint">Clima y ocupación se consultan al servicio de TourIA. La ocupación del piloto es simulada; no representa aforo real ni disponibilidad de entradas.</p></div>
            <div className="guidePlanning"><h3>Haz espacio para descubrir</h3><ul>{guide.tips.map(tip => <li key={tip}>{tip}</li>)}</ul><h4>Actividades del destino</h4><ul className="attractionActivities" aria-label="Actividades del destino">{d.actividades.map(activity => <li key={activity}>{activity}</li>)}</ul><p>Referencia didáctica del catálogo: <strong>L {new Intl.NumberFormat('es-HN').format(d.costo)}</strong> por persona · {d.dias} día(s). No es una cotización.</p><a className="guidePrimary" href="/#planificador">Planear con TourIA ↗</a>
              {viewers && <div className="guideAR"><b>Explora otra perspectiva</b><p> {d.id === 'copan' ? 'Explora la maqueta y la Estela M conceptual. El Altar M aparece si está disponible.' : 'Alterna entre el relieve del entorno y la maqueta. Usa Hiro para verla en tu espacio.'}</p><a href={viewers.preview} target="_blank" rel="noreferrer">Explorar en 3D ↗</a><a href={viewers.camera} target="_blank" rel="noreferrer">Abrir cámara RA ↗</a></div>}
            </div>
          </div>
        </section>
        <section id="fuentes" className="guideSources"><div><span className="eyebrow">PARA SEGUIR EXPLORANDO</span><h2>Información con fuentes.</h2><p>Consulta directamente accesos, horarios y condiciones antes de viajar. Las fotografías son de referencia y no muestran el estado actual del lugar.</p></div><ul>{guide.sources.map(key => <li key={key}><a href={guideSources[key].url} target="_blank" rel="noreferrer">{guideSources[key].label} ↗</a></li>)}<li><a href={`/creditos-fotografias?destino=${d.id}`}>Fotografías de esta guía: autores y licencias ↗</a></li></ul></section>
        <section className="guideMore"><h2>Sigue descubriendo Honduras.</h2><div>{destinos.filter(item => item.id !== d.id).slice(0, 3).map(item => <a key={item.id} href={guideHref(item.id)}>{item.nombre} ↗</a>)}</div><a href="/#explorar">Volver a los ocho destinos ↗</a></section>
      </div>
    </main><footer className="guideFooter"><a href="/">✺ TourIA Honduras</a><p>Turismo para descubrir lo nuestro · Prototipo académico</p><a href="/proyecto">Sobre el proyecto y sus diagramas ↗</a></footer>
  </div>;
}
