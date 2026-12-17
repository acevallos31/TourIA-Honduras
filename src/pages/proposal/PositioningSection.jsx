import React from 'react';
import SectionHeading from './SectionHeading.jsx';
import {posicionamiento, pilares, alternativas, comparacion} from '../../data/proposal.mjs';

const valores = {
  si: {icono: '✓', texto: 'Sí'},
  parcial: {icono: '◐', texto: 'Parcial'},
  no: {icono: '—', texto: 'No'},
};

function Valor({v}) {
  const valor = valores[v];
  return <span className={`pCmp pCmp--${v}`}><span aria-hidden="true">{valor.icono}</span><span className="pSrOnly">{valor.texto}</span></span>;
}

export default function PositioningSection() {
  return <section className="pSection pSection--paper" id="posicionamiento" aria-labelledby="posicionamiento-titulo">
    <div className="pWrap">
      <SectionHeading numero="04" eyebrow="Posicionamiento" id="posicionamiento-titulo"
        titulo={<>El punto de partida para <em>descubrir Honduras.</em></>}
        texto="TourIA se posiciona como una herramienta visual y transparente para decidir a dónde ir, no como una agencia ni como una red social más."/>

      <article className="pStatement">
        <span className="pTag pTag--gold">Declaración de posicionamiento</span>
        <p>{posicionamiento.map((parte, i) => parte.enfasis
          ? <em key={i}>{parte.texto}</em>
          : <React.Fragment key={i}>{parte.texto}</React.Fragment>)}</p>
      </article>

      <ul className="pPillars" aria-label="Pilares de posicionamiento">{pilares.map(p => <li key={p.titulo}>
        <span aria-hidden="true">{p.icono}</span><b>{p.titulo}</b><p>{p.texto}</p>
      </li>)}</ul>

      <div className="pCompare">
        <div className="pCompareHead">
          <h3 id="comparacion-titulo">Diferenciación frente a las alternativas habituales</h3>
          <span className="pSwipe" aria-hidden="true">Desliza para comparar →</span>
        </div>
        <div className="pCompareScroll" role="region" aria-labelledby="comparacion-titulo" tabIndex={0}>
          <table>
            <caption className="pSrOnly">Comparación de TourIA con redes sociales, buscadores y blogs, y agencias de viaje</caption>
            <thead><tr><th scope="col">Lo que necesita el viajero</th>
              <th scope="col" className="pCompareUs">TourIA</th>
              {alternativas.map(a => <th scope="col" key={a}>{a}</th>)}</tr></thead>
            <tbody>{comparacion.map(fila => <tr key={fila.criterio}>
              <th scope="row">{fila.criterio}</th>
              <td className="pCompareUs"><Valor v="si"/></td>
              {fila.valores.map((v, i) => <td key={alternativas[i]}><Valor v={v}/></td>)}
            </tr>)}</tbody>
          </table>
        </div>
        <p className="pCompareLegend"><span><Valor v="si"/> Sí</span><span><Valor v="parcial"/> Parcial</span>
          <span><Valor v="no"/> No</span> Comparación cualitativa elaborada por el equipo según el uso habitual de cada
          alternativa; no es un estudio de mercado.</p>
      </div>
    </div>
  </section>;
}
