import React from 'react';
import SectionHeading from './SectionHeading.jsx';
import {mensajes, canales, criterioCanales} from '../../data/proposal.mjs';

export default function MarketingSection() {
  return <section className="pSection pSection--deep" id="marketing" aria-labelledby="marketing-titulo">
    <div className="pWrap">
      <SectionHeading numero="05" eyebrow="Estrategia de marketing" id="marketing-titulo" claro
        titulo={<>Mensajes claros, <em>canales donde ya están.</em></>}
        texto="Tres mensajes acompañan al viajero desde la inspiración hasta la decisión. Cada uno tiene un objetivo, una etapa del recorrido y una llamada a la acción concreta."/>

      <ol className="pMessages">{mensajes.map((m, i) => <li key={m.texto}>
        <span className="pMessageType"><b>0{i + 1}</b>{m.tipo}</span>
        <p className="pMessageText">«{m.texto}»</p>
        <dl>
          <div><dt>Objetivo</dt><dd>{m.objetivo}</dd></div>
          <div><dt>Etapa</dt><dd>{m.etapa}</dd></div>
        </dl>
        <span className="pMessageCta">{m.cta} <span aria-hidden="true">↗</span></span>
      </li>)}</ol>
      <p className="pTrust"><span aria-hidden="true">✓</span> Todas las piezas incluyen la aclaración de confianza:
        costos orientativos, ocupación simulada y origen visible de cada recomendación.</p>

      <div className="pChannelsHead">
        <h3>Canales de <em>promoción</em></h3>
        <p><b>Criterio de selección:</b> {criterioCanales}</p>
      </div>
      <ul className="pChannels">{canales.map(c => <li key={c.nombre}>
        <div className="pChannelTop">
          <span className="pChannelIcon" aria-hidden="true">{c.icono}</span>
          <div><h4>{c.nombre}</h4><span className="pChannelRole">{c.rol}</span></div>
        </div>
        <p>{c.justificacion}</p>
        <p className="pChannelFormats"><b>Formatos:</b> {c.formatos}</p>
        <span className="pChannelCta">CTA: «{c.cta}»</span>
      </li>)}</ul>
    </div>
  </section>;
}
