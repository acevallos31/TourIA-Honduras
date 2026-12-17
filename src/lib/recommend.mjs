import { destinos } from '../data/destinations.mjs';
import { validarSolicitud } from './recommend-input.mjs';

export function sugerir({ catalogo = destinos, ...entrada } = {}) {
  const { interes, presupuesto, dias, texto } = validarSolicitud(entrada);
  const tokens = texto.toLowerCase();
  const detected = tokens.match(/playa|mar|arrecife|snorkel/) ? 'Playa'
    : tokens.match(/historia|arqueolog|museo|maya|cultura|colonial/) ? 'Cultura'
    : tokens.match(/sender|montaña|bosque|naturaleza|aves|ecoturismo/) ? 'Naturaleza' : null;
  // tipo conserva la preferencia de clasificación; interes es la restricción explícita.
  const tipo = interes === 'Todas' && detected ? detected : interes;
  const ranked = catalogo.map(d => {
    const incumplimientos = [];
    if (interes !== 'Todas' && d.categoria !== interes) incumplimientos.push('categoria');
    if (d.costo > presupuesto) incumplimientos.push('presupuesto');
    if (d.dias > dias) incumplimientos.push('dias');
    return {
      ...d,
      score: (tipo === 'Todas' || tipo === d.categoria ? 5 : 0)
        + (d.costo <= presupuesto ? 4 : -4)
        + (d.dias <= dias ? 3 : -2)
        + (tokens.includes(d.nombre.toLowerCase()) ? 8 : 0),
      compatible: incumplimientos.length === 0,
      incumplimientos,
    };
  }).sort((a, b) => b.score - a.score || a.costo - b.costo);

  const selected = ranked.filter(d => d.compatible).slice(0, 3);
  const alternatives = selected.length ? [] : [...ranked].sort((a, b) => {
    const categoryPriority = interes === 'Todas' ? 0
      : Number(b.categoria === interes) - Number(a.categoria === interes);
    return categoryPriority || a.incumplimientos.length - b.incumplimientos.length
      || b.score - a.score || a.costo - b.costo;
  }).slice(0, 3);

  return {
    lugares: selected.length ? selected : alternatives,
    ajuste: selected.length > 0,
    criterios: { tipo, interes, presupuesto, dias },
    modo: 'reglas_demostracion',
  };
}
export function construirContexto(lugares){return lugares.map(x=>`${x.nombre}: ${x.categoria}, ${x.departamento}, L ${x.costo} estimados (hipotesis), ${x.dias} dias recomendados`).join('; ')}
