import React, { useEffect, useMemo, useState } from 'react';

// Public metadata only. The OpenRouter API key remains in the Node.js backend.
export default function ModelSelector({ value, onChange }) {
 const [catalog,setCatalog]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const [search,setSearch]=useState(''),[onlyFree,setOnlyFree]=useState(true);
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/api/ai/models',{signal:controller.signal})
   .then(async response=>{if(!response.ok)throw Error('El catalogo no esta disponible');return response.json()})
   .then(data=>{if(!Array.isArray(data.modelos))throw Error('Catalogo invalido');setCatalog(data);})
   .catch(()=>{if(!controller.signal.aborted)setError('No se pudo consultar el catalogo de OpenRouter. Se mantiene el modo por reglas.');})
   .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
  return()=>controller.abort();
 },[]);
 const items=useMemo(()=>{
  const query=search.trim().toLocaleLowerCase('es');
  return (catalog?.modelos||[])
   .filter(item=>(!onlyFree||item.free) && (!query||(`${item.name} ${item.id}`).toLocaleLowerCase('es').includes(query)))
   .slice(0,80);
 },[catalog,search,onlyFree]);
 const selected=catalog?.modelos?.find(model=>model.id===value);
 const priceLabel=model=>model.free?'Gratis':model.input_usd_million===null||model.output_usd_million===null
  ?'Precio desconocido'
  :`USD ${model.input_usd_million}/${model.output_usd_million} por 1M tokens (entrada/salida)`;
 return <section className="modelPicker" aria-label="Catalogo de modelos de OpenRouter">
  <div className="modelPickerHead"><strong>Modelo de IA · OpenRouter</strong>
   <span>{catalog?.total!==undefined?`${catalog.total} modelos compatibles`:loading?'Consultando catalogo…':'Catalogo no disponible'}</span></div>
  <p>Selecciona un modelo para planificar y conversar. Los modelos de pago requieren autorización del administrador.</p>
  {catalog&&<div className="modelPickerControls">
   <label>Buscar modelo<input value={search} onChange={event=>setSearch(event.target.value)} maxLength="80" placeholder="Nombre o proveedor"/></label>
   <label>Modelo disponible<select value={value} onChange={event=>onChange(event.target.value)} disabled={!catalog.configurada}>
    <option value="">Automatico (primer modelo autorizado)</option>
    {selected&&!items.some(item=>item.id===selected.id)&&<option value={selected.id}>{selected.name}</option>}
    {items.map(item=><option key={item.id} value={item.id} disabled={!item.allowed}>
     {item.name} · {item.free?'Gratis':item.allowed?'Pago habilitado':'Pago no habilitado'}
    </option>)}
   </select></label>
   <label className="modelPickerToggle"><input type="checkbox" checked={onlyFree} onChange={event=>setOnlyFree(event.target.checked)}/> Solo gratuitos</label>
  </div>}
  {selected&&<small>{selected.id} · {priceLabel(selected)}</small>}
  {!catalog?.configurada&&catalog&&<small>La clave OpenRouter todavia no esta configurada en el servidor. El catalogo no activa la IA.</small>}
  {error&&<small role="status">{error}</small>}
 </section>;
}
