import React, {useEffect, useRef, useState} from 'react';
import {DestinationPhoto, PhotoCredit} from '../components/DestinationPhoto.jsx';
import {secciones, datosClave} from '../data/proposal.mjs';
import MissionSection from './proposal/MissionSection.jsx';
import ValueSection from './proposal/ValueSection.jsx';
import IdentitySection from './proposal/IdentitySection.jsx';
import MarketSection from './proposal/MarketSection.jsx';
import PositioningSection from './proposal/PositioningSection.jsx';
import MarketingSection from './proposal/MarketingSection.jsx';
import ActionsSection from './proposal/ActionsSection.jsx';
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
      {secciones.filter(s => s.id !== 'inicio').map(s => <a key={s.id} href={`#${s.id}`}
        className={activa === s.id ? 'on' : undefined}
        aria-current={activa === s.id ? 'location' : undefined}>{s.label}</a>)}
    </nav>
    <div className="pTopActions">
      <a className="pBack" href="/">← Volver al portal</a>
      <a className="navCta" href="/#planificador">Probar TourIA <span aria-hidden="true">↗</span></a>
    </div>
  </header>;
}

function Hero() {
  return <section className="pHero" id="inicio" aria-labelledby="propuesta-titulo">
    <div className="pWrap pHeroGrid">
      <div className="pHeroCopy">
        <span className="pKicker">✧ Turismo inteligente · Hecho en Honduras</span>
        <h1 id="propuesta-titulo">Tu escapada por Honduras, <em>planeada en minutos.</em></h1>
        <p>TourIA Honduras es un portal de turismo inteligente: reúne destinos, presupuesto, días y clima en un solo
          lugar y te recomienda a dónde ir con apoyo de inteligencia artificial.</p>
        <div className="pHeroActions">
          <a className="pBtn pBtn--gold" href="/#planificador">Planear mi aventura <span aria-hidden="true">↗</span></a>
          <a className="pBtn pBtn--ghost" href="#contacto">Solicitar información</a>
        </div>
        <p className="pHeroNote">Prototipo académico · Gratis y sin registro · Costos orientativos</p>
      </div>
      <figure className="pHeroVisual">
        <div className="pMock">
          <div className="pMockHead"><span>✦ Tu recomendación</span><span>Reglas del catálogo</span></div>
          <div className="pMockChips" aria-label="Criterios de ejemplo"><span>Cultura</span><span>L 2,000</span><span>2 días</span></div>
          <div className="pMockPhoto">
            <DestinationPhoto id="copan" name="Copán Ruinas"/>
            <PhotoCredit id="copan"/>
          </div>
          <h3>Copán Ruinas</h3>
          <p className="pMockMeta">Copán · Cultura · desde L 1,800 orientativo</p>
          <p className="pMockStatus">✓ Cumple tus criterios de presupuesto y días</p>
        </div>
        <span className="pFloat pFloat--a"><b aria-hidden="true">☀</b> Clima con fuente y fecha</span>
        <span className="pFloat pFloat--b"><b aria-hidden="true">◈</b> Explórala en RA</span>
        <span className="pFloat pFloat--c"><b aria-hidden="true">✦</b> IA o reglas, siempre identificado</span>
        <figcaption>Ejemplo ilustrativo del planificador</figcaption>
      </figure>
    </div>
  </section>;
}

function Facts() {
  return <section className="pFacts" aria-label="TourIA en cifras">
    <ul>{datosClave.map(d => <li key={d.texto}><strong>{d.valor}</strong><span>{d.texto}</span></li>)}</ul>
  </section>;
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
      <Hero/>
      <Facts/>
      <MissionSection/>
      <ValueSection/>
      <IdentitySection/>
      <MarketSection/>
      <PositioningSection/>
      <MarketingSection/>
      <ActionsSection/>
      <ContactSection/>
    </main>
    <ProposalFooter/>
  </div>;
}
