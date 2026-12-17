import React from 'react';
import SectionHeading from './SectionHeading.jsx';
import {planContenidos, embudo, coherencia} from '../../data/proposal.mjs';

export default function ActionsSection() {
  return <section className="pSection" id="acciones" aria-labelledby="acciones-titulo">
    <div className="pWrap">
      <SectionHeading numero="06" eyebrow="Acciones y contenidos" id="acciones-titulo"
        titulo={<>Un plan de cuatro semanas para <em>atraer viajeros.</em></>}
        texto="Cada semana refuerza un mensaje con piezas pensadas para su canal. Todas terminan en el portal, donde el visitante prueba TourIA."/>

      <ol className="pCalendar">{planContenidos.map(s => <li key={s.semana}>
        <header><span>{s.semana}</span><h3>{s.tema}</h3></header>
        <ul>{s.piezas.map(p => <li key={p.titulo}>
          <span className="pPieceMeta"><b>{p.formato}</b>{p.canal}</span>
          <h4>{p.titulo}</h4>
          <p>{p.texto}</p>
        </li>)}</ul>
      </li>)}</ol>
      <p className="pNote"><b>Plan propuesto.</b> Las piezas describen la estrategia académica: no se han publicado
        campañas, no hay presupuesto pagado y no se reportan resultados.</p>

      <h3 className="pSubhead">Cómo atraemos usuarios y <em>qué esperamos de ellos</em></h3>
      <ol className="pFunnel">{embudo.map((e, i) => <li key={e.etapa} className={e.principal ? 'is-main' : undefined}>
        <span className="pFunnelStep">{String(i + 1).padStart(2, '0')}</span>
        <h4>{e.etapa}</h4>
        <p className="pFunnelWhere">{e.donde}</p>
        <p className="pFunnelAction"><span>Acción esperada</span>{e.accion}</p>
        <p className="pFunnelMetric"><span>Métrica</span>{e.metrica}</p>
        {e.principal && <span className="pFunnelBadge">Acción principal</span>}
      </li>)}</ol>
      <p className="pFunnelNote">La conversión principal es <b>generar una recomendación en el planificador</b>.
        Las métricas son propuestas; el prototipo no incorpora analítica comercial.</p>

      <div className="pCoherence">
        <h3 className="pSubhead">Una sola voz en <em>portal, marca y campaña</em></h3>
        <div className="pCoherenceScroll" role="region" aria-labelledby="coherencia-titulo" tabIndex={0}>
          <table>
            <caption id="coherencia-titulo" className="pSrOnly">Relación entre mensajes, portal, identidad y canales</caption>
            <thead><tr><th scope="col">Mensaje</th><th scope="col">Dónde se cumple en el portal</th>
              <th scope="col">Recurso de identidad</th><th scope="col">Canal principal</th></tr></thead>
            <tbody>{coherencia.map(c => <tr key={c.mensaje}>
              <th scope="row">«{c.mensaje}»</th><td>{c.portal}</td><td>{c.identidad}</td><td>{c.canal}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  </section>;
}
