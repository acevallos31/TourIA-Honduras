import React from 'react';
import SectionHeading from './SectionHeading.jsx';
import {mision, vision, valores} from '../../data/proposal.mjs';

export default function MissionSection() {
  return <section className="pSection pSection--paper" id="mision" aria-labelledby="mision-titulo">
    <div className="pWrap">
      <SectionHeading numero="01" eyebrow="Misión y visión" id="mision-titulo" centrado
        titulo={<>Lo que nos <em>mueve.</em></>}
        texto="La razón de ser de TourIA Honduras y el lugar al que queremos llegar."/>

      <div className="pMissionGrid">
        <article className="pMission pMission--dark">
          <span className="pMissionIcon" aria-hidden="true">◎</span>
          <span className="pTag pTag--gold">Nuestra misión</span>
          <p>{mision}</p>
          <small>Lo que hacemos hoy</small>
        </article>
        <article className="pMission">
          <span className="pMissionIcon" aria-hidden="true">✧</span>
          <span className="pTag pTag--clay">Nuestra visión</span>
          <p>{vision}</p>
          <small>Hacia dónde vamos</small>
        </article>
      </div>

      <h3 className="pValuesTitle">Nuestros <em>valores</em></h3>
      <ul className="pValues">{valores.map(v => <li key={v.titulo}>
        <span aria-hidden="true">{v.icono}</span>
        <div><b>{v.titulo}</b><p>{v.texto}</p></div>
      </li>)}</ul>
    </div>
  </section>;
}
