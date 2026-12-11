import { destinos } from '../data/destinations.mjs';
export function sugerir({interes='Todas',presupuesto=2500,dias=2,texto='',catalogo=destinos}={}) {
 const budget=Math.max(0,Number(presupuesto)||0), duration=Math.max(1,Number(dias)||1);
 const tokens=String(texto).toLowerCase();
 const detected=tokens.match(/playa|mar|arrecife|snorkel/) ? 'Playa' : tokens.match(/historia|arqueolog|museo|maya|cultura|colonial/) ? 'Cultura' : tokens.match(/sender|montaña|bosque|naturaleza|aves|ecoturismo/) ? 'Naturaleza' : null;
 const tipo=interes==='Todas'&&detected?detected:interes;
 const ranked=catalogo.map(d=>({...d,score:(tipo==='Todas'||tipo===d.categoria?5:0)+(d.costo<=budget?4:-4)+(d.dias<=duration?3:-2)+(tokens.includes(d.nombre.toLowerCase())?8:0),compatible:d.costo<=budget&&d.dias<=duration})).sort((a,b)=>b.score-a.score||a.costo-b.costo);
 const selected=ranked.filter(x=>x.compatible).slice(0,3);
 return {lugares:selected.length?selected:ranked.slice(0,3),ajuste:selected.length>0,criterios:{tipo,presupuesto:budget,dias:duration},modo:'reglas_demostracion'};
}
export function construirContexto(lugares){return lugares.map(x=>`${x.nombre}: ${x.categoria}, ${x.departamento}, L ${x.costo} estimados (hipotesis), ${x.dias} dias recomendados`).join('; ')}
