import React, {useEffect} from 'react';
import {allPhotos as photos} from './DestinationPhoto.jsx';
import {destinationGuides, guideHref} from '../data/destination-guides.mjs';
import './photo-credits.css';

export default function PhotoCredits() {
  const destinationId = new URLSearchParams(window.location.search).get('destino');
  const guide = Object.hasOwn(destinationGuides, destinationId) ? destinationGuides[destinationId] : null;
  const ids = guide ? new Set([destinationId, ...guide.attractions.map(place => place.photo)]) : null;
  const entries = Object.entries(photos).filter(([id]) => !ids || ids.has(id));
  useEffect(() => {
    document.title = 'Fotografías: autores y licencias · TourIA Honduras';
    try {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (Object.hasOwn(photos, id)) document.getElementById(id)?.scrollIntoView();
    } catch { /* Un fragmento inválido conserva la vista general de créditos. */ }
  }, []);

  return <div className="photoCreditsPage">
    <header>
      <a href={guide ? guideHref(destinationId) : '/#explorar'}>✺ TourIA Honduras · {guide ? 'Volver a la guía' : 'Volver a explorar'}</a>
      <h1>Créditos de las fotografías.</h1>
      <p>Autores, fuentes y licencias de las fotografías locales de TourIA. {guide ? <a href="/creditos-fotografias">Ver todos los créditos ↗</a> : `${entries.length} fotografías de destinos y atractivos.`}</p>
    </header>
    <main>{entries.map(([id, photo]) => <article id={id} key={id}>
      <img src={photo.small.src} width={photo.small.width} height={photo.small.height}
        alt={photo.alt} loading="lazy" decoding="async" style={{objectPosition: photo.position}}/>
      <div className="creditCopy">
        <h2>{photo.destination}</h2>
        <p><strong>Autor:</strong> {photo.author}<br/>
          <strong>Licencia:</strong> <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license} ↗</a></p>
        <p className="creditSource"><a href={photo.sourceUrl} target="_blank" rel="noreferrer">{photo.title} · Wikimedia Commons ↗</a></p>
        <details><summary>Adaptaciones y archivos locales</summary><p className="creditChanges">{photo.changes} Las versiones locales conservan la licencia indicada para esta fotografía.</p><p className="creditSource">{photo.small.src}<br/>{photo.large.src}</p></details>
      </div>
    </article>)}</main>
    <footer>Consulta de cada fuente registrada en los metadatos de la fotografía. Fotografías de referencia; no indican condiciones actuales del destino. Las licencias corresponden a las fotografías individuales y sus adaptaciones, sin modificar la licencia del código de la aplicación.</footer>
  </div>;
}
