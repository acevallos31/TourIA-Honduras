import React,{useState,useEffect,useRef} from 'react';
import {DestinationPhoto} from './DestinationPhoto.jsx';
import {GenerationLabel,PlanConditions} from './LiveConditions.jsx';
export default function AssistantChat({setDetail,modelChoice='',modelProvider='openrouter'}) {
 const [messages,setMessages]=useState([]),[text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const end=useRef(null);
 useEffect(()=>{const container=end.current?.parentElement,items=container?.querySelectorAll('.chatMessage'),last=items?.[items.length-1];
  if(last)container.scrollTop+=last.getBoundingClientRect().top-container.getBoundingClientRect().top;
 },[messages,busy]);
 async function send(event){event.preventDefault();if(!text.trim()||busy)return;
  const next=[...messages,{role:'user',content:text.trim()}].slice(-11);setMessages(next);setText('');setBusy(true);setError('');
  try{const r=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next.map(({role,content})=>({role,content})),proveedor_ia:modelProvider,...(modelChoice?{modelo_ia:modelChoice}:{})})});
   const data=await r.json();if(!r.ok||typeof data.mensaje!=='string')throw Error(data.error||'El asistente no está disponible.');
   setMessages([...next,{role:'assistant',content:data.mensaje,result:data}]);
  }catch(e){setError(e.message||'No se pudo contactar al asistente.')}finally{setBusy(false)}
 }
 return <div className="assistantChat"><div className="chatHeader"><h3>Conversa con TourIA ✦</h3><button onClick={()=>{setMessages([]);setError('')}} disabled={busy}>Nueva consulta</button></div>
  <p className="chatHint">Indica presupuesto, días e intereses. También puedes consultar «clima y ocupación de Copán».</p>
  <div className="chatMessages" aria-live="polite">{!messages.length&&<div className="chatMessage assistant"><b>TourIA</b><p>¿Qué quieres conocer? Por ejemplo: «Cultura, L 2500, 2 días, desde San Pedro Sula».</p><small>Catálogo, clima y ocupación consultados en el servidor.</small></div>}
  {messages.map((m,i)=><div key={i} className={`chatMessage ${m.role}`}><b>{m.role==='user'?'Tú':'TourIA'}</b>{m.result&&<GenerationLabel result={m.result}/>}<p>{m.content}</p>{m.result?.lugares?.map(d=><button className="chatDestination" key={d.id} onClick={()=>setDetail(d)}><DestinationPhoto id={d.id} name={d.nombre} variant="thumbnail"/><span>{d.nombre}{d.compatible===false&&<small>Alternativa: revisa los criterios del plan</small>}</span><span>↗</span></button>)}{m.result?.condiciones&&<PlanConditions data={m.result.condiciones}/>}</div>)}
  {busy&&<p className="chatWaiting" role="status">Consultando datos y preparando la respuesta…</p>}<div ref={end}/></div>
  {error&&<p className="plannerError" role="alert">{error}</p>}
  <form onSubmit={send} className="chatForm"><label htmlFor="chat-input">Tu mensaje</label><textarea id="chat-input" rows="2" maxLength="1200" value={text} onChange={e=>setText(e.target.value)} placeholder="Quiero un viaje cultural de 2 días con L 2500…" required/><button type="submit" className="submit" disabled={busy||!text.trim()}>{busy?'Preparando…':'Enviar mensaje ↗'}</button></form>
 </div>;
}
