import React, {useEffect, useRef, useState} from 'react';
import {video, capitulosConTiempo, duracionTotal, formatoTiempo} from '../../data/video.mjs';

const capitulos = capitulosConTiempo();
const duracion = formatoTiempo(duracionTotal);

function capituloEn(t) {
  let indice = 0;
  capitulos.forEach((c, i) => { if (t >= c.inicio - 0.05) indice = i; });
  return indice;
}

export default function VideoSection() {
  const ref = useRef(null);
  const [actual, setActual] = useState(0);
  const [iniciado, setIniciado] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    const actualizar = () => {
      setActual(capituloEn(v.currentTime));
      if (v.currentTime > 0) setIniciado(true);
    };
    const alReproducir = () => setIniciado(true);
    v.addEventListener('timeupdate', actualizar);
    v.addEventListener('seeked', actualizar);
    v.addEventListener('play', alReproducir);
    return () => {
      v.removeEventListener('timeupdate', actualizar);
      v.removeEventListener('seeked', actualizar);
      v.removeEventListener('play', alReproducir);
    };
  }, []);

  const irA = capitulo => {
    const v = ref.current;
    if (!v) return;
    // Cada escena entra con un fundido: se salta al final para que el capítulo ya se vea completo.
    v.currentTime = capitulo.inicio + video.transicion;
    setActual(capitulos.indexOf(capitulo));
    setIniciado(true);
    v.play().catch(() => { /* Si el navegador bloquea la reproducción, el video queda en el capítulo elegido. */ });
  };

  return <section className="pVideo" id="video" aria-labelledby="propuesta-titulo">
    <div className="pWrap">
      <div className="pVideoIntro">
        <span className="pKicker">✧ Nuestra propuesta · Video de {duracion} min</span>
        <h1 id="propuesta-titulo">Conoce TourIA Honduras <em>en video.</em></h1>
        <p>Te presentamos TourIA Honduras: el problema que resolvemos, a quién nos dirigimos, cómo nos diferenciamos y
          cómo daremos a conocer la plataforma.</p>
      </div>

      <div className="pVideoGrid">
        <figure className="pPlayer">
          <div className="pPlayerFrame">
            <video ref={ref} controls preload="metadata" playsInline poster={video.poster}
              width={video.ancho} height={video.alto} aria-describedby="video-nota">
              <source src={video.src} type="video/mp4"/>
              Tu navegador no puede reproducir este video. <a href={video.src}>Descárgalo en MP4</a>.
            </video>
          </div>
          <figcaption id="video-nota">
            <span>Video sin audio · {duracion} min</span>
            Todo su contenido aparece como texto en pantalla y se resume en las secciones de esta página.
          </figcaption>
        </figure>

        <nav className="pChapters" aria-label="Capítulos del video">
          <h2>Capítulos <small>{capitulos.length}</small></h2>
          <ol>{capitulos.map((c, i) => {
            const activo = iniciado && i === actual;
            return <li key={c.id}>
              <button type="button" className={activo ? 'on' : undefined} aria-current={activo ? 'true' : undefined}
                onClick={() => irA(c)}>
                <span className="pChapterTime">{formatoTiempo(c.inicio)}</span>
                <span className="pChapterText"><b><span className="pSrOnly">Ir al capítulo </span>{c.titulo}</b>
                  <small>{c.resumen}</small></span>
              </button>
            </li>;
          })}</ol>
        </nav>
      </div>

      <div className="pVideoActions">
        <a className="pBtn pBtn--gold" href="/#planificador">Planear mi aventura <span aria-hidden="true">↗</span></a>
        <a className="pBtn pBtn--ghost" href="#contacto">Solicitar información</a>
        <p>Prototipo académico · Gratis y sin registro · Costos orientativos</p>
      </div>
    </div>
  </section>;
}
