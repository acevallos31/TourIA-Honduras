import React from 'react';
import SectionHeading from './SectionHeading.jsx';
import {segmento, caracteristicas, necesidades, perfiles, segmentosSecundarios} from '../../data/proposal.mjs';

function Persona({p}) {
  return <article className="pPersona">
    <header>
      <span className="pAvatar" aria-hidden="true">{p.iniciales}</span>
      <div><h4>{p.nombre}, {p.edad}</h4><small>{p.rol} · {p.ciudad}</small></div>
    </header>
    <blockquote>«{p.cita}»</blockquote>
    <dl>
      <div><dt>Busca</dt><dd>{p.busca}</dd></div>
      <div><dt>Le frena</dt><dd>{p.frena}</dd></div>
      <div className="pPersonaHelp"><dt>Cómo le ayuda TourIA</dt><dd>{p.ayuda}</dd></div>
    </dl>
  </article>;
}

export default function MarketSection() {
  return <section className="pSection" id="mercado" aria-labelledby="mercado-titulo">
    <div className="pWrap">
      <SectionHeading numero="03" eyebrow="Mercado objetivo" id="mercado-titulo"
        titulo={<>¿Para quién es <em>TourIA?</em></>}
        texto="Nos enfocamos en quienes ya viajan dentro del país y necesitan decidir rápido a dónde ir, con un presupuesto y unos días concretos."/>

      <div className="pSegment">
        <article className="pSegmentMain">
          <span className="pTag pTag--gold">Segmento principal</span>
          <h3>{segmento.titulo}</h3>
          <p>{segmento.texto}</p>
          <dl>{segmento.datos.map(d => <div key={d.k}><dt>{d.k}</dt><dd>{d.v}</dd></div>)}</dl>
          <small>* Rango de costos orientativos del catálogo académico de TourIA.</small>
        </article>
        <article className="pTraits">
          <h3>Características</h3>
          <ul>{caracteristicas.map(c => <li key={c}>{c}</li>)}</ul>
        </article>
      </div>

      <h3 className="pSubhead">Lo que <em>necesitan</em></h3>
      <ul className="pNeeds">{necesidades.map(n => <li key={n.titulo}>
        <span className="pBenefitIcon" aria-hidden="true">{n.icono}</span>
        <div><b>{n.titulo}</b><p>{n.texto}</p></div>
      </li>)}</ul>

      <h3 className="pSubhead">Perfiles <em>ilustrativos</em></h3>
      <div className="pPersonas">{perfiles.map(p => <Persona key={p.nombre} p={p}/>)}</div>

      <div className="pSecondary">
        {segmentosSecundarios.map(s => <article key={s.titulo}>
          <span className="pTag pTag--leaf">{s.etiqueta}</span>
          <h4>{s.titulo}</h4>
          <p>{s.texto}</p>
        </article>)}
      </div>

      <p className="pNote"><b>Hipótesis de segmentación.</b> El segmento proviene del avance de marketing del proyecto y
        los perfiles son ilustrativos: no representan personas reales ni resultados de entrevistas. Se validarían con
        entrevistas breves y con las métricas de uso del portal.</p>
    </div>
  </section>;
}
