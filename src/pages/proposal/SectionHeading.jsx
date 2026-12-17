import React from 'react';

export default function SectionHeading({numero, eyebrow, titulo, texto, id, centrado = false, claro = false}) {
  const clases = ['pHead', centrado && 'pHead--center', claro && 'pHead--light'].filter(Boolean).join(' ');
  return <header className={clases}>
    <span className="pEyebrow"><b>{numero}</b>{eyebrow}</span>
    <h2 id={id}>{titulo}</h2>
    {texto && <p>{texto}</p>}
  </header>;
}
