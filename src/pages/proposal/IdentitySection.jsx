import React from 'react';
import SectionHeading from './SectionHeading.jsx';
import {paleta, tono} from '../../data/proposal.mjs';

export default function IdentitySection() {
  return <section className="pSection pSection--paper" id="identidad" aria-labelledby="identidad-titulo">
    <div className="pWrap">
      <SectionHeading numero="02" eyebrow="Identidad visual" id="identidad-titulo"
        titulo={<>Una marca que se siente <em>Honduras.</em></>}
        texto="La identidad de TourIA combina la naturaleza y el patrimonio del país con la claridad de una herramienta digital. Los mismos colores, tipografías y tono se usan en el portal y en cada pieza de comunicación."/>

      <div className="pBrandGrid">
        <article className="pLogoCard">
          <div className="pLogo" aria-label="Logotipo TourIA Honduras" role="img">
            <span className="pLogoMark" aria-hidden="true">✺</span>
            <span className="pLogoWord" aria-hidden="true">Tour<span>IA</span><small>HONDURAS</small></span>
          </div>
          <p className="pLogoTagline">Viajar mejor comienza con <em>curiosidad.</em></p>
          <dl className="pLogoMeaning">
            <div><dt>Nombre</dt><dd><b>Tour + IA:</b> turismo apoyado por inteligencia artificial, sin perder el toque local.</dd></div>
            <div><dt>Símbolo</dt><dd><b>✺ Sol tropical</b> que también funciona como sello de viaje: calidez, energía y descubrimiento.</dd></div>
          </dl>
          <div className="pLogoLight" aria-hidden="true">
            <span className="brandIcon">✺</span><span className="pLogoWord">Tour<span>IA</span><small>HONDURAS</small></span>
          </div>
        </article>

        <div className="pBrandSide">
          <article className="pPalette">
            <h3>Paleta de color</h3>
            <ul>{paleta.map(c => <li key={c.hex}>
              <span className="pSwatch" style={{background: c.hex}} aria-hidden="true"/>
              <b>{c.nombre}</b>
              <code>{c.hex}</code>
              <p>{c.uso}</p>
            </li>)}</ul>
          </article>
          <article className="pType">
            <div>
              <span className="pTypeSample pTypeSample--serif" aria-hidden="true">Aa</span>
              <b>Playfair Display</b>
              <p>Titulares con carácter editorial. La cursiva dorada resalta la idea clave: <em>«Descúbrela a tu manera.»</em></p>
            </div>
            <div>
              <span className="pTypeSample" aria-hidden="true">Aa</span>
              <b>DM Sans</b>
              <p>Textos, formularios y botones. Legible en pantallas pequeñas y a tamaños reducidos.</p>
            </div>
          </article>
        </div>
      </div>

      <div className="pTone">
        <h3>Tono de voz</h3>
        <ul>{tono.map(t => <li key={t.rasgo}>
          <b>{t.rasgo}</b>
          <p>{t.texto}</p>
          <p className="pToneDo"><span>Decimos</span>{t.decimos}</p>
          <p className="pToneDont"><span>Evitamos</span>{t.evitamos}</p>
        </li>)}</ul>
      </div>
    </div>
  </section>;
}
