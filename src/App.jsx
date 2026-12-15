import React, {useState,useEffect} from 'react';
import {destinos,categorias,findDestino} from './data/destinations.mjs';
import {solicitarRecomendacion} from './lib/planner.mjs';
import {limitesPlanificador} from './lib/recommend-input.mjs';
import {consultarClima} from './lib/weather.mjs';
const money=x=>'L '+new Intl.NumberFormat('es-HN').format(x);
function Icon({name}){const icons={sun:'☀',compass:'✧',location:'⌖',arrow:'↗',layers:'◈',spark:'✦',map:'⌁',camera:'▣'};return <span aria-hidden="true">{icons[name]||'✦'}</span>}
function Header({page,setPage}){return <header className="top"><button className="brand" onClick={()=>setPage('inicio')} aria-label="Ir al inicio"><span className="brandIcon">✺</span><span>Tour<span className="accent">IA</span><small>HONDURAS</small></span></button><nav aria-label="Navegación principal">{[['inicio','Inicio'],['destinos','Destinos'],['planificador','Planificador IA'],['ar','Realidad aumentada']].map(([key,name])=><button key={key} className={page===key?'navBtn on':'navBtn'} aria-current={page===key?'page':undefined} onClick={()=>setPage(key)}>{name}</button>)}</nav><button className="navCta" onClick={()=>setPage('planificador')}>Planear viaje <Icon name="arrow"/></button></header>}
function Landscape({d,large=false}){return <div className={`landscape ${d.color||'forest'} ${large?'large':''}`}><div className="sun-disc"/><div className="hill hill-back"/><div className="hill hill-front"/><span className="landmark" aria-hidden="true">{d.emoji}</span><div className="landscapeShine"/></div>}
function SiteCard({d,onSee}){return <article className="siteCard"><div className="cardTop"><Landscape d={d}/>{d.ar&&<span className="arFlag">◈ RA disponible</span>}</div><div className="cardBody"><div className="cardCategory">{d.categoria} · {d.departamento}</div><h3>{d.nombre}</h3><p>{d.descripcion}</p><div className="cardFooter"><span>Desde {money(d.costo)} <small>orientativo</small></span><button onClick={()=>onSee(d)} aria-label={`Ver detalles de ${d.nombre}`}>Ver destino ↗</button></div></div></article>}
function Weather({destino}){const [weather,setWeather]=useState(null),[state,setState]=useState('loading');useEffect(()=>{const a=new AbortController();setState('loading');setWeather(null);consultarClima(destino,{signal:a.signal}).then(w=>{setWeather(w);setState('ok')}).catch(e=>{if(!a.signal.aborted)setState('error')});return()=>a.abort()},[destino?.id]);return <div className="weatherBox"><div className="weatherIcon">☀</div><div><span className="eyebrow">Consulta meteorológica</span><h4>{destino.nombre}</h4><p>{state==='ok'?`${weather.temperatura} °C · precipitación ${weather.lluvia} mm`:state==='loading'?'Consultando pronóstico...':'No hay datos meteorológicos disponibles en este momento.'}</p><small>{state==='ok'?`Fuente: Open-Meteo · ${weather.fecha} (hora local)`:'No se sustituye una falla de API con datos inventados.'}</small></div></div>}
function Details({d,onClose,onGoAR}){if(!d)return null;return <div className="veil" role="presentation" onClick={onClose}><div className="detail" role="dialog" aria-modal="true" aria-labelledby="destino-title" onClick={e=>e.stopPropagation()}><button className="close" onClick={onClose} aria-label="Cerrar">×</button><Landscape d={d} large/><div className="detailContent"><div className="eyebrow">{d.departamento} · {d.categoria}</div><h2 id="destino-title">{d.nombre}</h2><p>{d.descripcion}</p><div className="tags">{d.actividades.map(a=><span key={a}>{a}</span>)}</div><Weather destino={d}/><div className="detailFoot"><span>Presupuesto ilustrativo por persona: <b>{money(d.costo)}</b> · {d.dias} día(s)</span>{d.ar&&<button className="filled" onClick={()=>onGoAR(d)}>Explorar en RA ↗</button>}</div><p className="tiny">Cifras de presupuesto exclusivamente didácticas, no precios verificados. La experiencia RA es una reconstrucción 3D conceptual.</p></div></div></div>}
function Planner({setDetail}) {
 const [interes,setInteres]=useState('Todas'),[presupuesto,setPresupuesto]=useState('2500'),[dias,setDias]=useState('2'),[texto,setTexto]=useState('');
 const [result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const motivos={categoria:'Otra categoría',presupuesto:'Supera el presupuesto',dias:'Requiere más días'};
 async function submit(e) {
  e.preventDefault();setBusy(true);setError('');setResult(null);
  try {setResult(await solicitarRecomendacion({interes,presupuesto:Number(presupuesto),dias:Number(dias),texto}))}
  catch(err) {setError(err.message || 'No se pudo procesar la recomendación.')}
  finally {setBusy(false)}
 }
 return <section className="plannerWrap" id="planificador">
  <div className="plannerIntro"><div className="eyebrow pale">✦ TU ASISTENTE TURÍSTICO</div><h2>Tu próximo viaje,<br/><em>a tu manera.</em></h2><p>Cuéntanos qué buscas. TourIA combina tus preferencias con un catálogo turístico de Honduras para sugerirte una escapada.</p><div className="flowPoints"><span>01 · Preferencias</span><span>02 · Destinos</span><span>03 · Tu ruta</span></div><div className="assistantBubble"><span className="bubbleMark">✶</span><span>Las respuestas de demostración usan reglas transparentes. La IA generativa requiere configurar un modelo en el servidor.</span></div></div>
  <div className="plannerPanel"><h3>Diseña tu experiencia <span>✳</span></h3>
   <form onSubmit={submit}>
    <label>¿Qué te gustaría conocer?<select value={interes} onChange={e=>setInteres(e.target.value)}>{categorias.map(c=><option key={c}>{c}</option>)}</select></label>
    <div className="duo"><label>Presupuesto por persona (L)<input type="number" min="0" max={limitesPlanificador.presupuestoMaximo} value={presupuesto} onChange={e=>setPresupuesto(e.target.value)}/></label><label>Días disponibles<input type="number" min="1" max={limitesPlanificador.diasMaximos} value={dias} onChange={e=>setDias(e.target.value)}/></label></div>
    <label>Cuéntale más a TourIA <small>(opcional)</small><textarea rows="3" maxLength={limitesPlanificador.textoMaximo} value={texto} onChange={e=>setTexto(e.target.value)} placeholder="Ej. Viajar con mi familia y conocer lugares naturales..."/></label>
    <button className="submit" type="submit" disabled={busy}>{busy?'Analizando...':'✦ Generar recomendaciones'} <Icon name="arrow"/></button>
   </form>
   {error&&<p className="plannerError" role="alert">{error}</p>}
   {result&&<div className="recommendations" aria-live="polite">
    <div className="resultHead"><strong>{result.ajuste?'Destinos para ti':'Sin coincidencias'}</strong><small>{result.origen==='llm'?'IA generativa (API)':'Modo demostración por reglas'}</small></div>
    <p>{result.mensaje}</p>
    <p className="resultSource">{result.fuente_catalogo==='postgresql'?'Catálogo consultado en PostgreSQL.':'Catálogo local de demostración.'}</p>
    {!result.ajuste&&<p className="warning">{result.lugares.length?'Estas alternativas no cumplen todos tus criterios; revisa los motivos indicados.':'No hay destinos disponibles en el catálogo para mostrar alternativas.'}</p>}
    {result.lugares.map((d,i)=><button className="resultLine" key={d.id} onClick={()=>setDetail(d)}><span className="resultNumber">0{i+1}</span><span><b>{d.nombre}</b><small>{d.categoria} · {money(d.costo)} estimados</small>{!d.compatible&&<small className="alternativeReason">Alternativa: {d.incumplimientos.map(code=>motivos[code]||code).join(' · ')}</small>}</span><span>↗</span></button>)}
   </div>}
  </div>
 </section>;
}
function ARExperience({chosen,setChosen}){const sites=destinos.filter(d=>d.ar);const active=findDestino(chosen)||sites[0];return <section className="arSection" id="ra"><div className="sectionHeader"><div><span className="eyebrow">NUEVA FORMA DE EXPLORAR</span><h2>El patrimonio <em>cobra vida.</em></h2><p>Conoce representaciones conceptuales 3D de destinos hondureños. Escanea un marcador Hiro con tu cámara para superponer el modelo en tu entorno.</p></div><span className="tagOutline">EXPERIENCIA EXPERIMENTAL</span></div><div className="arGrid"><div className="arSelector"><h3>Elige tu experiencia</h3>{sites.map(d=><button key={d.id} className={active.id===d.id?'arChoice active':'arChoice'} onClick={()=>setChosen(d.id)}><span className="choiceIcon">{d.emoji}</span><span><b>{d.nombre}</b><small>{d.departamento} · Modelo conceptual</small></span><span>↗</span></button>)}<div className="arHelp"><b>¿Cómo funciona?</b><p>Abre el visor en un teléfono, permite el acceso a la cámara y apunta al marcador Hiro desde otra pantalla o impreso.</p><a href="https://raw.githubusercontent.com/AR-js-org/AR.js/master/data/images/hiro.png" target="_blank" rel="noreferrer">Abrir marcador oficial ↗</a></div></div><div className="arPreview"><div className="arPreviewHead"><span>◉ Vista interactiva 3D</span><small>Modelo ilustrativo</small></div><iframe key={active.id} src={`/ar/preview.html?destino=${encodeURIComponent(active.id)}`} title={`Vista 3D de ${active.nombre}`} loading="lazy"/><div className="arPreviewFoot"><div><b>{active.nombre}</b><small>Representación artística, no levantamiento 3D oficial</small></div><a className="filled" href={`/ar/camera.html?destino=${encodeURIComponent(active.id)}`} target="_blank" rel="noreferrer">▣ Abrir cámara RA ↗</a></div></div></div><p className="arFootnote">La RA necesita HTTPS (o localhost), permiso de cámara y conexión para cargar las bibliotecas web. La vista 3D sirve de alternativa cuando no se puede usar la cámara. El contenido es didáctico y no sustituye información patrimonial oficial.</p></section>}
function Footer(){return <footer><div><span className="brandFoot">✺ TourIA <small>HONDURAS</small></span><p>Un prototipo académico de turismo inteligente para descubrir, planificar y explorar Honduras.</p></div><div><b>Fuentes y transparencia</b><p>Clima: Open-Meteo · RA: AR.js / A-Frame · Costos y modelos: simulados · Sin reservas ni pagos.</p></div><div><b>CEUTEC · Tecnologías Emergentes</b><p>Proyecto independiente. Prototipo exploratorio, no servicio turístico comercial.</p></div></footer>}
export default function App() {
 const [page,setActivePage]=useState('inicio'),[category,setCategory]=useState('Todas'),[detail,setDetail]=useState(null),[selectedAR,setSelectedAR]=useState('copan'),[catalog,setCatalog]=useState(destinos);
 const [catalogSource,setCatalogSource]=useState('catalogo_local'),[catalogNotice,setCatalogNotice]=useState('Consultando el catálogo del servicio...');
 useEffect(()=>{
  const ac=new AbortController();
  fetch('/api/destinations',{signal:ac.signal}).then(r=>{if(!r.ok)throw Error('Catálogo no disponible');return r.json()}).then(value=>{
   if(!Array.isArray(value.data)||!value.data.length||!['postgresql','catalogo_local'].includes(value.origen))throw Error('Catálogo no válido');
   setCatalog(value.data);setCatalogSource(value.origen);setCatalogNotice('');
  }).catch(()=>{if(!ac.signal.aborted)setCatalogNotice('El servicio no está disponible. Se muestran datos del catálogo local de demostración.');});
  return()=>ac.abort();
 },[]);
 function setPage(next) {
  setActivePage(next);
  const selector={destinos:'#explorar',planificador:'#planificador',ar:'#ra'}[next];
  const element=selector&&document.querySelector(selector);
  const headerHeight=document.querySelector('.top')?.getBoundingClientRect().height||0;
  const top=element?Math.max(0,window.scrollY+element.getBoundingClientRect().top-headerHeight-16):0;
  window.scrollTo({top,behavior:'smooth'});
 }
 useEffect(()=>{
  let frame=0;
  const update=()=>{
   frame=0;
   const offset=(document.querySelector('.top')?.getBoundingClientRect().height||0)+24;
   let active='inicio';
   for(const [name,selector] of [['destinos','#explorar'],['planificador','#planificador'],['ar','#ra']]) {
    if(document.querySelector(selector)?.getBoundingClientRect().top<=offset)active=name;
   }
   if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2)active='ar';
   setActivePage(active);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
  for(const element of [document.querySelector('.top'),document.querySelector('main')])if(element)observer?.observe(element);
  schedule();
  return()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);observer?.disconnect();if(frame)cancelAnimationFrame(frame)};
 },[]);
 return <><Header page={page} setPage={setPage}/><main><section className="hero"><div className="heroContents"><div className="heroKicker">✧ UNA NUEVA FORMA DE VIAJAR</div><h1>Honduras te<br/>espera. <em>Descúbrela</em><br/>a tu manera.</h1><p>Explora lugares increíbles, crea rutas según tus preferencias y experimenta el turismo con tecnología e innovación.</p><div className="heroActions"><button className="heroMain" onClick={()=>setPage('planificador')}>Planear mi aventura <Icon name="arrow"/></button><button className="heroSecondary" onClick={()=>setPage('destinos')}>Explorar destinos ↗</button></div></div><div className="heroArt" aria-hidden="true"><div className="heroHalo"/><div className="mountain far"/><div className="mountain close"/><div className="travelStamp">✺<small>HONDURAS</small></div></div><div className="heroNumber">14.6° N · HONDURAS</div></section><section className="metrics" aria-label="Características del prototipo"><div><strong>08</strong><span>destinos iniciales</span></div><div><strong>03</strong><span>escenarios de RA</span></div><div><strong>24/7</strong><span>exploración en línea</span></div><div className="metricsLast">Hecho para descubrir lo nuestro <span>✦</span></div></section><section className="discover" id="explorar"><div className="sectionHeader"><div><span className="eyebrow">EXPLORA HONDURAS</span><h2>Destinos para <em>enamorarte.</em></h2><p>De playas turquesa a ciudades llenas de historia. Cada lugar tiene algo que contar.</p></div><div className="categoryButtons">{categorias.map(c=><button className={category===c?'active':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div></div><div className="cards">{catalog.filter(d=>category==='Todas'||d.categoria===category).map(d=><SiteCard key={d.id} d={d} onSee={setDetail}/>)}</div><p className="dataDisclaimer">{catalogSource==='postgresql'?'Catálogo cargado desde PostgreSQL.':'Catálogo local de demostración.'} {catalogNotice} Costos por persona estimados para mostrar el flujo de planificación; verifica precios, accesos y horarios con operadores oficiales.</p></section><Planner setDetail={setDetail}/><ARExperience chosen={selectedAR} setChosen={setSelectedAR}/><section className="closing"><span>✦ TURISMO + TECNOLOGÍA + CULTURA</span><h2>Viajar mejor comienza<br/>con <em>curiosidad.</em></h2><button onClick={()=>setPage('planificador')}>Crear mi ruta →</button></section></main><Footer/><Details d={detail} onClose={()=>setDetail(null)} onGoAR={d=>{setDetail(null);setSelectedAR(d.id);setPage('ar')}}/></>}
