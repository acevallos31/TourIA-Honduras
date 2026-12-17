import React, {useEffect, useRef, useState} from 'react';
import {secciones} from '../data/proposal.mjs';
import VideoSection from './proposal/VideoSection.jsx';
import MissionSection from './proposal/MissionSection.jsx';
import StrategySection from './proposal/StrategySection.jsx';
import ContactSection from './proposal/ContactSection.jsx';
import './proposal.css';

function useSeccionActiva(ids) {
  const [activa, setActiva] = useState(ids[0]);
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return undefined;
    const visibles = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) visibles.set(entry.target.id, entry.isIntersecting);
      const primera = ids.find(id => visibles.get(id));
      if (primera) setActiva(primera);
    }, {rootMargin: '-40% 0px -55% 0px'});
    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [ids.join('|')]);
  return activa;
}

function ProposalHeader({activa}) {
  const navRef = useRef(null);
  useEffect(() => {
    // En pantallas angostas el menú se desplaza para mantener visible la sección activa.
    const nav = navRef.current;
    const link = nav?.querySelector('a.on');
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    const left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    nav.scrollTo({left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth'});
  }, [activa]);
  return <header className="pTop">
    <a className="pSkip" href="#contenido">Saltar al contenido</a>
    <a className="brand" href="/" aria-label="TourIA Honduras: volver al portal">
      <span className="brandIcon" aria-hidden="true">✺</span>
      <span>Tour<span className="accent">IA</span><small>HONDURAS</small></span>
    </a>
    <nav className="pNav" aria-label="Secciones de la propuesta" ref={navRef}>
      {secciones.map(s => <a key={s.id} href={`#${s.id}`}
        className={activa === s.id ? 'on' : undefined}
        aria-current={activa === s.id ? 'location' : undefined}>{s.label}</a>)}
    </nav>
    <div className="pTopActions">
      <a className="pBack" href="/">← Volver al portal</a>
      <a className="navCta" href="/#planificador">Probar TourIA <span aria-hidden="true">↗</span></a>
    </div>
  </header>;
}

function ProposalFooter() {
  return <footer className="pFooter">
    <div>
      <span className="brandFoot">✺ TourIA <small>HONDURAS</small></span>
      <p>Un prototipo académico de turismo inteligente para descubrir, planificar y explorar Honduras.</p>
    </div>
    <div>
      <b>Explora</b>
      <p><a href="/">Portal de destinos</a><br/><a href="/#planificador">Asistente y planificador</a><br/>
        <a href="/creditos-fotografias">Fotografías: autores y licencias</a></p>
    </div>
    <div>
      <b>CEUTEC · Tecnologías Emergentes</b>
      <p>Proyecto integrador CCC504. Costos y aforo simulados; sin reservas ni pagos.</p>
    </div>
  </footer>;
}

export default function ProposalPage() {
  const activa = useSeccionActiva(secciones.map(s => s.id));
  useEffect(() => {
    document.title = 'Nuestra propuesta · TourIA Honduras';
    try {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) document.getElementById(id)?.scrollIntoView();
    } catch { /* Un fragmento inválido conserva la vista inicial. */ }
  }, []);
  return <div className="proposal">
    <ProposalHeader activa={activa}/>
    <main id="contenido" tabIndex={-1}>
      <VideoSection/>
      <MissionSection/>
      <StrategySection/>
      <ContactSection/>
    </main>
    <ProposalFooter/>
  </div>;
}
