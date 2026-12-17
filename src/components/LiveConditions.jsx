import React, {useEffect,useState} from 'react';

export const localDate=value=>value?new Date(value).toLocaleString('es-HN',{timeZone:'America/Tegucigalpa',dateStyle:'short',timeStyle:'short'}):'Sin fecha';
export function OccupancySummary({destinationId}) {
 const [data,setData]=useState(null);
 useEffect(()=>{const a=new AbortController();setData(null);
  fetch(`/api/destinations/${encodeURIComponent(destinationId)}/occupancy`,{signal:a.signal})
   .then(async r=>{if(!r.ok)throw Error();return r.json()}).then(setData)
   .catch(()=>{if(!a.signal.aborted)setData({estado:'no_disponible'})});return()=>a.abort();
 },[destinationId]);
 return <div className="detailOccupancy"><span className="eyebrow">Ocupación turística · simulada</span><p>{!data?'Consultando ocupación…':data.medicion?`${data.medicion.visitantes} / ${data.medicion.capacidad} visitantes · ${data.medicion.ocupacion}% · ${data.estado==='vigente'?'Dato reciente':'Dato desactualizado'}`:data.estado==='no_disponible'?'La medición no está disponible.':'Este destino aún no tiene mediciones.'}</p>{data?.medicion&&<small>Recibido: {localDate(data.medicion.recibido_en)} · PostgreSQL / MQTT</small>}</div>;
}
export function PlanConditions({data=[]}) {
 if(!data.length)return null;
 return <div className="planConditions"><b>Condiciones consultadas</b>{data.map(c=><div key={c.destino_id}>
  <strong>{c.ocupacion?.destino?.nombre||c.destino_id}</strong>
  <span>{c.clima?.estado==='disponible'?`${c.clima.temperatura} °C · lluvia ${c.clima.lluvia} mm · Open-Meteo (${c.clima.fecha.replace('T',' ')})`:'Clima no disponible · Open-Meteo'}</span>
  <span>{c.ocupacion?.medicion?`Ocupación simulada ${c.ocupacion.medicion.ocupacion}% · ${c.ocupacion.estado} · ${localDate(c.ocupacion.medicion.recibido_en)}`:'Ocupación: sin medición disponible'}</span>
 </div>)}</div>;
}
export function GenerationLabel({result}) {
 return <span className={`generationBadge ${result.origen==='llm'?'generated':''}`}>{result.origen==='llm'?`IA generativa · ${result.proveedor==='nous'?'Nous Research':result.proveedor==='openrouter'?'OpenRouter':result.proveedor||'API'}${result.modelo?' / '+result.modelo:''}`:'Respuesta por reglas'}</span>;
}
