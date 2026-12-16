import React, {useEffect} from 'react';
import photos from '../data/destination-photos.json';
import './photo-credits.css';

export default function PhotoCredits() {
  useEffect(() => {
    document.title = 'Fotografías: autores y licencias · TourIA Honduras';
    try {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (Object.hasOwn(photos, id)) document.getElementById(id)?.scrollIntoView();
    } catch { /* Un fragmento inválido conserva la vista general de créditos. */ }
  }, []);

  return <div className="photoCreditsPage">
    <header>
      <a href="/">✺ TourIA Honduras · Volver a explorar</a>
      <h1>Fotografías que cuentan Honduras.</h1>
      <p>Autores, fuentes y licencias de las imágenes de nuestros ocho destinos. Las fotografías se incluyen en el sitio; consultar los créditos no requiere servicios externos.</p>
    </header>
    <main>{Object.entries(photos).map(([id, photo]) => <article id={id} key={id}>
      <img src={photo.small.src} width={photo.small.width} height={photo.small.height}
        alt={photo.alt} loading="lazy" decoding="async" style={{objectPosition: photo.position}}/>
      <div className="creditCopy">
        <span className="creditEyebrow">HONDURAS · FOTOGRAFÍA</span>
        <h2>{photo.destination}</h2>
        <p><strong>Autor:</strong> {photo.author}<br/>
          <strong>Licencia:</strong> <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license} ↗</a></p>
        <p className="creditSource"><a href={photo.sourceUrl} target="_blank" rel="noreferrer">{photo.title} · Wikimedia Commons ↗</a></p>
        <p className="creditChanges">{photo.changes} Las versiones locales conservan la licencia indicada para esta fotografía.</p>
      </div>
    </article>)}</main>
    <footer>Fuentes consultadas el 15 de diciembre de 2026. Fotografías de referencia; no indican condiciones actuales del destino. Las licencias corresponden a las fotografías individuales y sus adaptaciones, sin modificar la licencia del código de la aplicación.</footer>
  </div>;
}
