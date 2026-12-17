import React from 'react';
import SectionHeading from './SectionHeading.jsx';
import {
  estrategia, segmento, necesidades, segmentosSecundarios, pilares, mensajes, coherencia,
  criterioCanales, canales, planContenidos, embudo,
} from '../../data/proposal.mjs';

function Paso({numero, pregunta, tema, children}) {
  return <li className="pStep">
    <header>
      <span aria-hidden="true">{numero}</span>
      <h3>{pregunta}</h3>
      <p>{tema}</p>
    </header>
    <div className="pStepBody">{children}</div>
  </li>;
}

export default function StrategySection() {
  return <section className="pSection" id="estrategia" aria-labelledby="estrategia-titulo">
    <div className="pWrap">
      <SectionHeading numero="02" eyebrow="Estrategia de marketing" id="estrategia-titulo"
        titulo={<>Del primer vistazo a la <em>primera recomendación.</em></>}
        texto="Una estrategia orgánica y de bajo costo para lanzar el prototipo. Es una propuesta del equipo: todavía no se ha ejecutado ni tiene resultados medidos."/>

      <div className="pGoal">
        <div>
          <span className="pTag pTag--gold">Objetivo</span>
          <p>{estrategia.objetivo}</p>
        </div>
        <dl>
          <dt>Métrica principal</dt>
          <dd>{estrategia.metrica}</dd>
        </dl>
      </div>

      <ol className="pSteps">
        <Paso numero="01" pregunta="¿A quién?" tema="Segmento y necesidades">
          <p className="pStepLead"><b>{segmento.titulo}.</b> {segmento.texto}</p>
          <ul className="pNeedChips" aria-label="Necesidades del segmento">
            {necesidades.map(n => <li key={n.titulo}><span aria-hidden="true">{n.icono}</span>
              <b>{n.titulo}</b><small>{n.texto}</small></li>)}
          </ul>
          <p className="pStepNote">También: {segmentosSecundarios.map(s => `${s.titulo.toLowerCase()} (${s.etiqueta.toLowerCase()})`).join(' y ')}.
            El segmento es una hipótesis de trabajo por validar con usuarios.</p>
        </Paso>

        <Paso numero="02" pregunta="¿Cómo nos posicionamos?" tema="Posicionamiento y diferencia">
          <blockquote className="pPosition">{estrategia.posicionamiento}</blockquote>
          <ul className="pPillarChips" aria-label="Pilares de la marca">
            {pilares.map(p => <li key={p.titulo}><span aria-hidden="true">{p.icono}</span>{p.titulo}</li>)}
          </ul>
          <p className="pStepNote">A diferencia de las redes sociales, los blogs o una agencia, TourIA reúne costos, clima con
            fuente y exploración 3D en un solo lugar (comparación cualitativa del equipo).</p>
        </Paso>

        <Paso numero="03" pregunta="¿Qué decimos?" tema="Mensajes clave">
          <ul className="pMsgs">{mensajes.map((m, i) => <li key={m.tipo}>
            <small>{m.tipo} · {m.etapa}</small>
            <p>«{m.texto}»</p>
            <span className="pMsgWhere">En el portal: {coherencia[i]?.portal}</span>
            <span className="pMsgCta">{m.cta} →</span>
          </li>)}</ul>
        </Paso>

        <Paso numero="04" pregunta="¿Dónde lo decimos?" tema="Canales de promoción">
          <p className="pStepLead">Elegimos {criterioCanales}</p>
          <ul className="pChannelGrid">{canales.map(c => <li key={c.nombre} className={c.nombre === 'Portal web' ? 'is-main' : undefined}>
            <span aria-hidden="true">{c.icono}</span>
            <div>
              <b>{c.nombre}</b>
              <small>{c.rol}</small>
              <p>{c.justificacion}</p>
            </div>
          </li>)}</ul>
        </Paso>

        <Paso numero="05" pregunta="¿Cuándo?" tema="Plan de acción de 4 semanas">
          <ol className="pWeeks">{planContenidos.map(s => <li key={s.semana}>
            <small>{s.semana}</small>
            <b>{s.tema}</b>
            <ul>{s.piezas.map(p => <li key={p.titulo}><span>{p.formato}</span>{p.titulo}<small>{p.canal}</small></li>)}</ul>
          </li>)}</ol>
        </Paso>

        <Paso numero="06" pregunta="¿Cómo medimos?" tema="Captación, embudo y métricas">
          <ol className="pFlow">{embudo.map((e, i) => <li key={e.etapa} className={e.principal ? 'is-main' : undefined}>
            <small>{String(i + 1).padStart(2, '0')} · {e.donde}</small>
            <b>{e.etapa}</b>
            <p>{e.accion}</p>
            <span>{e.principal ? 'Métrica principal' : 'Métrica'}: {e.metrica}</span>
          </li>)}</ol>
          <p className="pStepNote">La acción que esperamos de cada visitante es <b>generar una recomendación</b> en el planificador;
            desde ahí puede explorar en realidad aumentada o escribirnos.</p>
        </Paso>
      </ol>
    </div>
  </section>;
}
