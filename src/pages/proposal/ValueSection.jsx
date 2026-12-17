import React from 'react';
import SectionHeading from './SectionHeading.jsx';
import {problemas, soluciones, propuestaValor, beneficios, pasos} from '../../data/proposal.mjs';

export default function ValueSection() {
  return <section className="pSection" id="propuesta" aria-labelledby="propuesta-problema">
    <div className="pWrap">
      <SectionHeading numero="01" eyebrow="Problema y solución" id="propuesta-problema"
        titulo={<>Del caos de pestañas a <em>una decisión clara.</em></>}
        texto="Organizar una escapada por Honduras implica comparar lugares, presupuesto, tiempo y condiciones en muchas fuentes distintas. TourIA lo reúne en un solo lugar."/>

      <div className="pVs">
        <article className="pProblem">
          <span className="pTag pTag--clay">El problema</span>
          <h3>Planear una escapada hoy</h3>
          <ul>{problemas.map((p, i) => <li key={p.titulo}>
            <span className="pNum" aria-hidden="true">0{i + 1}</span>
            <div><b>{p.titulo}</b><p>{p.texto}</p></div>
          </li>)}</ul>
          <p className="pProblemQuote">«¿A dónde vamos este feriado con L 2,000 y dos días?» Esa es la pregunta que
            TourIA ayuda a responder.</p>
        </article>
        <span className="pVsArrow" aria-hidden="true">→</span>
        <article className="pSolution">
          <span className="pTag pTag--gold">Nuestra solución</span>
          <h3>TourIA reúne todo en un portal</h3>
          <ul>{soluciones.map(s => <li key={s.titulo}>
            <span className="pIcon" aria-hidden="true">{s.icono}</span>
            <div><b>{s.titulo}</b><p>{s.texto}</p></div>
          </li>)}</ul>
        </article>
      </div>

      <div className="pValue">
        <span className="pTag pTag--clay">Propuesta de valor</span>
        <blockquote>{propuestaValor.antes} <em>{propuestaValor.enfasis}</em></blockquote>
      </div>
      <ul className="pBenefits" aria-label="Beneficios para los usuarios">{beneficios.map(b => <li key={b.titulo}>
        <span className="pBenefitIcon" aria-hidden="true">{b.icono}</span>
        <h3>{b.titulo}</h3>
        <p>{b.texto}</p>
      </li>)}</ul>

      <div className="pSteps">
        <h3>¿Cómo <em>funciona?</em></h3>
        <ol>{pasos.map(p => <li key={p.n}><span aria-hidden="true">{p.n}</span><b>{p.titulo}</b><p>{p.texto}</p></li>)}</ol>
        <a className="pBtn pBtn--forest" href="/#planificador">Probar el planificador <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>;
}
