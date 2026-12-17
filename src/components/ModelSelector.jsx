import React, { useEffect, useMemo, useState } from 'react';

// Public metadata only. The OpenRouter API key remains in the Node.js backend.
export default function ModelSelector({ value, onChange, provider='openrouter', onProviderChange=()=>{} }) {
 const [catalog,setCatalog]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const [search,setSearch]=useState(''),[onlyFree,setOnlyFree]=useState(provider==='openrouter');

 useEffect(()=>{
  const controller=new AbortController();
  setLoading(true);setCatalog(null);setError('');setOnlyFree(provider==='openrouter');
  fetch('/api/ai/models?proveedor='+encodeURIComponent(provider),{signal:controller.signal})
   .then(async response=>{if(!response.ok)throw Error('El catalogo no esta disponible');return response.json()})
   .then(data=>{if(!Array.isArray(data.modelos))throw Error('Catalogo invalido');setCatalog(data);})
   .catch(()=>{if(!controller.signal.aborted)setError('No se pudo consultar el catálogo del proveedor. Se mantiene el modo por reglas.');})
   .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
  return()=>controller.abort();
 },[provider]);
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
 return <section className="modelPicker" aria-label="Catalogo de modelos de IA">
  <div className="modelPickerHead"><strong>Proveedor y modelo de IA</strong>
   <span>{catalog?.total!==undefined?`${catalog.total} modelos compatibles`:loading?'Consultando catalogo…':'Catalogo no disponible'}</span></div>
  <p>Escoge OpenRouter o Nous Research. Cada proveedor utiliza sus propias credenciales y su catálogo; los modelos de pago requieren autorización administrativa.</p>
  <label className="modelProvider">Proveedor<select value={provider} onChange={event=>{onProviderChange(event.target.value);onChange('');}}><option value="openrouter">OpenRouter</option><option value="nous">Nous Research</option></select></label>
  {catalog&&<div className="modelPickerControls">
   <label>Buscar modelo<input value={search} onChange={event=>setSearch(event.target.value)} maxLength="80" placeholder="Nombre o proveedor"/></label>
   <label>Modelo disponible<select value={value} onChange={event=>onChange(event.target.value)} disabled={!catalog.configurada}>
    <option value="">Automatico (primer modelo autorizado)</option>
    {selected&&!items.some(item=>item.id===selected.id)&&<option value={selected.id}>{selected.name}</option>}
    {items.map(item=><option key={item.id} value={item.id} disabled={!item.allowed}>
     {item.name} · {item.free?'Gratis':item.allowed?'Autorizado':'No habilitado'}
    </option>)}
   </select></label>
   <label className="modelPickerToggle"><input type="checkbox" checked={onlyFree} onChange={event=>setOnlyFree(event.target.checked)}/> Solo gratuitos</label>
  </div>}
  {selected&&<small>{selected.id} · {priceLabel(selected)}</small>}
  {!catalog?.configurada&&catalog&&<small>Este proveedor todavía no tiene credenciales configuradas en TourIA. El catálogo no activa por sí solo la IA.</small>}
  {error&&<small role="status">{error}</small>}
 </section>;
}
