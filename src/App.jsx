import React, {useState,useEffect} from 'react';
import {destinos,categorias,findDestino} from './data/destinations.mjs';
import {solicitarRecomendacion} from './lib/planner.mjs';
import {limitesPlanificador} from './lib/recommend-input.mjs';
import {consultarClima} from './lib/weather.mjs';
import {DestinationPhoto,PhotoCredit} from './components/DestinationPhoto.jsx';
import PhotoCredits from './components/PhotoCredits.jsx';
import ProposalPage from './pages/ProposalPage.jsx';
import OccupancyPanel from './components/OccupancyPanel.jsx';
import AssistantChat from './components/AssistantChat.jsx';
import ModelSelector from './components/ModelSelector.jsx';
import {OccupancySummary,PlanConditions,GenerationLabel} from './components/LiveConditions.jsx';
const money=x=>'L '+new Intl.NumberFormat('es-HN').format(x);
function Icon({name}){const icons={sun:'☀',compass:'✧',location:'⌖',arrow:'↗',layers:'◈',spark:'✦',map:'⌁',camera:'▣'};return <span aria-hidden="true">{icons[name]||'✦'}</span>}
function Header({page,setPage}){return <header className="top"><button className="brand" onClick={()=>setPage('inicio')} aria-label="Ir al inicio"><span className="brandIcon">✺</span><span>Tour<span className="accent">IA</span><small>HONDURAS</small></span></button><nav aria-label="Navegación principal">{[['inicio','Inicio'],['destinos','Destinos'],['planificador','Asistente IA'],['iot','Ocupación IoT'],['ar','Realidad aumentada']].map(([key,name])=><button key={key} className={page===key?'navBtn on':'navBtn'} aria-current={page===key?'page':undefined} onClick={()=>setPage(key)}>{name}</button>)}</nav><div className="topActions"><a className="navProposal" href="/propuesta"><span className="npIcon" aria-hidden="true">✦</span><span className="npFull">Nuestra propuesta</span><span className="npShort">Propuesta</span></a><button className="navCta" onClick={()=>setPage('planificador')}>Planear viaje <Icon name="arrow"/></button></div></header>}
function Landscape({d,large=false}){return <span className={`landscape ${d.color||'forest'} ${large?'large':''}`} aria-hidden="true"><span className="sun-disc"/><span className="hill hill-back"/><span className="hill hill-front"/><span className="landmark">{d.emoji}</span><span className="landscapeShine"/></span>}
function SiteCard({d,onSee}){return <article className="siteCard"><div className="cardTop"><button className="cardImageButton" onClick={()=>onSee(d)} aria-label={`Explorar ${d.nombre}`}><DestinationPhoto id={d.id} name={d.nombre} fallback={<Landscape d={d}/>}/></button>{d.ar&&<span className="arFlag">◈ RA disponible</span>}<PhotoCredit id={d.id}/></div><div className="cardBody"><div className="cardCategory">{d.categoria} · {d.departamento}</div><h3>{d.nombre}</h3><p>{d.descripcion}</p><div className="cardFooter"><span>Desde {money(d.costo)} <small>orientativo</small></span><button onClick={()=>onSee(d)} aria-label={`Ver detalles de ${d.nombre}`}>Ver destino ↗</button></div></div></article>}
function Weather({destino}){const [weather,setWeather]=useState(null),[state,setState]=useState('loading');useEffect(()=>{const a=new AbortController();setState('loading');setWeather(null);consultarClima(destino,{signal:a.signal}).then(w=>{setWeather(w);setState('ok')}).catch(e=>{if(!a.signal.aborted)setState('error')});return()=>a.abort()},[destino?.id]);return <div className="weatherBox"><div className="weatherIcon">☀</div><div><span className="eyebrow">Consulta meteorológica</span><h4>{destino.nombre}</h4><p>{state==='ok'?`${weather.temperatura} °C · precipitación ${weather.lluvia} mm`:state==='loading'?'Consultando pronóstico...':'No hay datos meteorológicos disponibles en este momento.'}</p><small>{state==='ok'?`Fuente: Open-Meteo · ${weather.fecha} (hora local)`:'No se sustituye una falla de API con datos inventados.'}</small></div></div>}
function Details({d,onClose,onGoAR}){if(!d)return null;return <div className="veil" role="presentation" onClick={onClose}><div className="detail" role="dialog" aria-modal="true" aria-labelledby="destino-title" onClick={e=>e.stopPropagation()}><button className="close" onClick={onClose} aria-label="Cerrar">×</button><figure className="detailVisual"><DestinationPhoto id={d.id} name={d.nombre} variant="detail" fallback={<Landscape d={d} large/>}/><figcaption><PhotoCredit id={d.id}/></figcaption></figure><div className="detailContent"><div className="eyebrow">{d.departamento} · {d.categoria}</div><h2 id="destino-title">{d.nombre}</h2><p>{d.descripcion}</p><div className="tags">{d.actividades.map(a=><span key={a}>{a}</span>)}</div><Weather destino={d}/><OccupancySummary destinationId={d.id}/><div className="detailFoot"><span>Presupuesto ilustrativo por persona: <b>{money(d.costo)}</b> · {d.dias} día(s)</span>{d.ar&&<button className="filled" onClick={()=>onGoAR(d)}>Explorar en RA ↗</button>}</div><p className="tiny">Cifras de presupuesto exclusivamente didácticas, no precios verificados. La experiencia RA es una reconstrucción 3D conceptual.</p></div></div></div>}
function Planner({setDetail}) {
 const [interes,setInteres]=useState('Todas'),[presupuesto,setPresupuesto]=useState('2500'),[dias,setDias]=useState('2'),[texto,setTexto]=useState(''),[origin,setOrigin]=useState(''),[mode,setMode]=useState('form');
 const [result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [modelChoice,setModelChoice]=useState('');
 const [modelProvider,setModelProvider]=useState('openrouter');
 const motivos={categoria:'Otra categoría',presupuesto:'Supera el presupuesto',dias:'Requiere más días'};
 async function submit(e) {
  e.preventDefault();setBusy(true);setError('');setResult(null);
  try {setResult(await solicitarRecomendacion({interes,presupuesto:Number(presupuesto),dias:Number(dias),texto,origen_viaje:origin},{incluirCondiciones:true,modeloIA:modelChoice,proveedorIA:modelProvider}))}
  catch(err) {setError(err.message || 'No se pudo procesar la recomendación.')}
  finally {setBusy(false)}
 }
 return <section className="plannerWrap" id="planificador">
  <div className="plannerIntro"><div className="eyebrow pale">✦ TU ASISTENTE TURÍSTICO</div><h2>Tu próximo viaje,<br/><em>a tu manera.</em></h2><p>Cuéntanos qué buscas. TourIA reúne tus preferencias, el clima y la ocupación disponible para ayudarte a elegir tu próxima escapada.</p><div className="flowPoints"><span>01 · Preferencias</span><span>02 · Destinos</span><span>03 · Tu ruta</span></div><div className="assistantBubble"><span className="bubbleMark">✶</span><span>Cada respuesta indica su origen: reglas del catálogo o IA generativa. Las condiciones incluyen fuente y fecha; la ocupación del piloto es simulada.</span></div></div>
  <div className="plannerPanel"><ModelSelector value={modelChoice} onChange={setModelChoice} provider={modelProvider} onProviderChange={setModelProvider}/><div className="plannerTabs" role="group" aria-label="Modo del asistente"><button className={mode==='form'?'active':''} onClick={()=>setMode('form')}>Planificar viaje</button><button className={mode==='chat'?'active':''} onClick={()=>setMode('chat')}>Conversar con TourIA</button></div>{mode==='chat'?<AssistantChat setDetail={setDetail} modelChoice={modelChoice} modelProvider={modelProvider}/>:<><h3>Diseña tu experiencia <span>✳</span></h3>
   <form onSubmit={submit}>
    <label>¿Qué te gustaría conocer?<select value={interes} onChange={e=>setInteres(e.target.value)}>{categorias.map(c=><option key={c}>{c}</option>)}</select></label>
    <div className="duo"><label>Presupuesto por persona (L)<input type="number" min="0" max={limitesPlanificador.presupuestoMaximo} value={presupuesto} onChange={e=>setPresupuesto(e.target.value)}/></label><label>Días disponibles<input type="number" min="1" max={limitesPlanificador.diasMaximos} value={dias} onChange={e=>setDias(e.target.value)}/></label></div>
    <label>Ciudad de origen <small>(opcional)</small><input value={origin} maxLength="100" onChange={e=>setOrigin(e.target.value)} placeholder="Ej. San Pedro Sula"/></label>
    <label>Cuéntale más a TourIA <small>(opcional)</small><textarea rows="3" maxLength={limitesPlanificador.textoMaximo} value={texto} onChange={e=>setTexto(e.target.value)} placeholder="Ej. Viajar con mi familia y conocer lugares naturales..."/></label>
    <button className="submit" type="submit" disabled={busy}>{busy?'Consultando datos e IA…':'✦ Generar recomendaciones'} <Icon name="arrow"/></button>
   </form>
   {error&&<p className="plannerError" role="alert">{error}</p>}
   {result&&<div className="recommendations" aria-live="polite">
    <div className="resultHead"><strong>{result.ajuste?'Destinos para ti':'Sin coincidencias'}</strong><GenerationLabel result={result}/></div>
    <p>{result.mensaje}</p>
    <p className="resultSource">{result.fuente_catalogo==='postgresql'?'Catálogo consultado en PostgreSQL.':'Catálogo local de demostración.'}</p>
    <PlanConditions data={result.condiciones}/>
    {!result.ajuste&&<p className="warning">{result.lugares.length?'Estas alternativas no cumplen todos tus criterios; revisa los motivos indicados.':'No hay destinos disponibles en el catálogo para mostrar alternativas.'}</p>}
    {result.lugares.map((d,i)=><button className="resultLine" key={d.id} onClick={()=>setDetail(d)} aria-label={`Ver recomendación de ${d.nombre}`}><DestinationPhoto id={d.id} name={d.nombre} variant="thumbnail" fallback={<Landscape d={d}/>}/><span className="resultCopy"><b><span className="resultNumber">0{i+1}</span>{d.nombre}</b><small>{d.categoria} · {money(d.costo)} estimados</small>{!d.compatible&&<small className="alternativeReason">Alternativa: {d.incumplimientos.map(code=>motivos[code]||code).join(' · ')}</small>}</span><span aria-hidden="true">↗</span></button>)}
   </div>}</>}
  </div>
 </section>;
}
function ARExperience({chosen,setChosen}){const sites=destinos.filter(d=>d.ar);const active=findDestino(chosen)||sites[0];return <section className="arSection" id="ra"><div className="sectionHeader"><div><span className="eyebrow">NUEVA FORMA DE EXPLORAR</span><h2>El patrimonio <em>cobra vida.</em></h2><p>Conoce representaciones conceptuales 3D de destinos hondureños. Escanea un marcador Hiro con tu cámara para superponer el modelo en tu entorno.</p></div><span className="tagOutline">EXPERIENCIA EXPERIMENTAL</span></div><div className="arGrid"><div className="arSelector"><h3>Elige tu experiencia</h3>{sites.map(d=><button key={d.id} className={active.id===d.id?'arChoice active':'arChoice'} onClick={()=>setChosen(d.id)}><span className="choiceIcon">{d.emoji}</span><span><b>{d.nombre}</b><small>{d.departamento} · {d.id==='copan'?'Estela M y maqueta':'Maqueta interactiva'}</small></span><span>↗</span></button>)}<div className="arHelp"><b>¿Cómo funciona?</b><p>Abre el visor en un teléfono, permite el acceso a la cámara y apunta al marcador Hiro desde otra pantalla o impreso.</p><a href="/ar/assets/hiro.png" target="_blank" rel="noreferrer">Abrir marcador Hiro ↗</a></div></div><div className="arPreview"><div className="arPreviewHead"><span>◉ Fotografía del destino</span><small>Imagen real</small></div><div style={{position:"relative",height:"clamp(240px,36vw,420px)",overflow:"hidden"}}><DestinationPhoto key={active.id} id={active.id} name={active.nombre} variant="detail"/><PhotoCredit id={active.id}/></div><div className="arPreviewFoot"><div><b>{active.nombre}</b><small>{active.departamento} · Honduras</small><a href={`/ar/preview.html?destino=${encodeURIComponent(active.id)}`} target="_blank" rel="noreferrer" style={{color:"inherit",textDecoration:"underline"}}>Explorar modelo 3D sin cámara ↗</a></div><a className="filled" href={`/ar/camera.html?destino=${encodeURIComponent(active.id)}`} target="_blank" rel="noreferrer">▣ Abrir cámara RA ↗</a></div></div></div><p className="arFootnote">La RA necesita HTTPS (o localhost) y permiso de cámara. Las bibliotecas y el marcador están guardados localmente. La vista 3D sirve de alternativa cuando no se puede usar la cámara. El contenido es didáctico y no sustituye información patrimonial oficial.</p></section>}
function Footer(){return <footer><div><span className="brandFoot">✺ TourIA <small>HONDURAS</small></span><p>Un prototipo académico de turismo inteligente para descubrir, planificar y explorar Honduras.</p></div><div><b>Fuentes y transparencia</b><p>Clima: Open-Meteo · RA: AR.js / A-Frame · Costos y modelos: simulados · Sin reservas ni pagos.</p><a className="photoCreditsLink" href="/creditos-fotografias" target="_blank" rel="noreferrer">Fotografías: autores y licencias ↗</a></div><div><b>CEUTEC · Tecnologías Emergentes</b><p>Proyecto independiente. Prototipo exploratorio, no servicio turístico comercial.</p><a className="photoCreditsLink" href="/propuesta">Propuesta, mercado y marketing →</a></div></footer>}
const sectionSelectors = {destinos:'#explorar',planificador:'#planificador',iot:'#iot',ar:'#ra'};

function TourIAApp() {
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
 function setPage(next, behavior='smooth') {
  setActivePage(next);
  const selector=sectionSelectors[next];
  const element=selector&&document.querySelector(selector);
  const headerHeight=document.querySelector('.top')?.getBoundingClientRect().height||0;
  const top=element?Math.max(0,window.scrollY+element.getBoundingClientRect().top-headerHeight-16):0;
  window.scrollTo({top,behavior});
 }
 useEffect(()=>{
  let frame=0;
  const update=()=>{
   frame=0;
   const offset=(document.querySelector('.top')?.getBoundingClientRect().height||0)+24;
   let active='inicio';
   for(const [name,selector] of Object.entries(sectionSelectors)) {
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
 useEffect(()=>{
  // Enlaces externos como /#planificador llegan a su sección tras el primer render.
  const destino=Object.keys(sectionSelectors).find(key => sectionSelectors[key] === window.location.hash);
  if(!destino)return undefined;
  // El contenido asíncrono puede mover la sección durante la carga inicial.
  // Dejar de ajustar en cuanto el visitante empiece a navegar.
  const align=()=>setPage(destino,'instant');
  const observer=typeof ResizeObserver==='function' ? new ResizeObserver(align) : null;
  const frame=requestAnimationFrame(align);
  observer?.observe(document.querySelector('main'));
  observer?.observe(document.querySelector('.top'));
  const events=['pointerdown','wheel','keydown','touchstart'];
  const timer=setTimeout(stop,3000);
  function stop(){
   cancelAnimationFrame(frame);
   clearTimeout(timer);
   observer?.disconnect();
   for(const event of events)window.removeEventListener(event,stop);
  }
  for(const event of events)window.addEventListener(event,stop,{passive:true});
  return stop;
 },[]);
 return <><Header page={page} setPage={setPage}/><main><section className="hero"><div className="heroContents"><div className="heroKicker">✧ UNA NUEVA FORMA DE VIAJAR</div><h1>Honduras te<br/>espera. <em>Descúbrela</em><br/>a tu manera.</h1><p>Compara destinos, presupuesto y días en un solo lugar. TourIA reúne información turística, clima y ocupación simulada para ayudarte a planear tu próxima aventura.</p><div className="heroActions"><button className="heroMain" onClick={()=>setPage('planificador')}>Planear mi aventura <Icon name="arrow"/></button><button className="heroSecondary" onClick={()=>setPage('destinos')}>Explorar destinos ↗</button></div></div><div className="heroArt" aria-hidden="true"><div className="heroHalo"/><div className="mountain far"/><div className="mountain close"/><div className="travelStamp">✺<small>HONDURAS</small></div></div><div className="heroNumber">14.6° N · HONDURAS</div></section><section className="metrics" aria-label="Características del prototipo"><div><strong>08</strong><span>destinos iniciales</span></div><div><strong>03</strong><span>escenarios de RA</span></div><div><strong>24/7</strong><span>exploración en línea</span></div><div className="metricsLast">Hecho para descubrir lo nuestro <span>✦</span></div></section><section className="discover" id="explorar"><div className="sectionHeader"><div><span className="eyebrow">EXPLORA HONDURAS</span><h2>Destinos para <em>enamorarte.</em></h2><p>De playas turquesa a ciudades llenas de historia. Cada lugar tiene algo que contar.</p></div><div className="categoryButtons">{categorias.map(c=><button className={category===c?'active':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div></div><div className="cards">{catalog.filter(d=>category==='Todas'||d.categoria===category).map(d=><SiteCard key={d.id} d={d} onSee={setDetail}/>)}</div><p className="dataDisclaimer">{catalogSource==='postgresql'?'Catálogo cargado desde PostgreSQL.':'Catálogo local de demostración.'} {catalogNotice} Costos por persona estimados para mostrar el flujo de planificación; verifica precios, accesos y horarios con operadores oficiales.</p></section><Planner setDetail={setDetail}/><OccupancyPanel/><ARExperience chosen={selectedAR} setChosen={setSelectedAR}/><section className="closing"><span>✦ TURISMO + TECNOLOGÍA + CULTURA</span><h2>Viajar mejor comienza<br/>con <em>curiosidad.</em></h2><button onClick={()=>setPage('planificador')}>Crear mi ruta →</button></section></main><Footer/><Details d={detail} onClose={()=>setDetail(null)} onGoAR={d=>{setDetail(null);setSelectedAR(d.id);setPage('ar')}}/></>}

export default function App() {
 const ruta=window.location.pathname.replace(/\/$/,'');
 if(ruta==='/creditos-fotografias')return <PhotoCredits/>;
 if(ruta==='/propuesta')return <ProposalPage/>;
 return <TourIAApp/>;
}
