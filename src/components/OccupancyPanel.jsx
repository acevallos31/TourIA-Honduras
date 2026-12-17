import React,{useEffect,useState} from 'react';
import {localDate} from './LiveConditions.jsx';
export default function OccupancyPanel() {
 const [data,setData]=useState(null),[history,setHistory]=useState([]),[status,setStatus]=useState(null),[loading,setLoading]=useState(true);
 useEffect(()=>{const controller=new AbortController();let active=true;
  const get=async path=>{const r=await fetch(path,{signal:controller.signal});if(!r.ok)throw Error();return r.json()};
  async function refresh(){const results=await Promise.allSettled([get('/api/destinations/copan/occupancy'),get('/api/destinations/copan/occupancy/history?limite=8'),get('/api/iot/status')]);if(!active)return;
   setData(results[0].status==='fulfilled'?results[0].value:{estado:'no_disponible'});
   setHistory(results[1].status==='fulfilled'?results[1].value.data:[]);
   setStatus(results[2].status==='fulfilled'?results[2].value:null);setLoading(false);
  }
  void refresh();const timer=setInterval(refresh,10000);return()=>{active=false;controller.abort();clearInterval(timer)};
 },[]);
 const m=data?.medicion,high=m&&m.ocupacion>=80,old=data?.estado==='desactualizado';
 const connection=status?.suscrito?'Receptor MQTT conectado':status?.habilitado?'MQTT conectando…':'Receptor MQTT deshabilitado';
 return <section className="iotSection" id="iot"><div className="sectionHeader"><div><span className="eyebrow">INTERNET DE LAS COSAS</span><h2>Descubre el ritmo <em>del destino.</em></h2><p>El piloto de Copán conecta un ESP32 de Wokwi con MQTT y PostgreSQL. El panel se actualiza cada 10 segundos.</p></div><span className="simulationBadge">DATOS SIMULADOS</span></div>
  <div className="iotGrid"><article className="occupancyCard"><div className="occupancyTitle"><span>🏛️ Copán Ruinas</span><small className={status?.suscrito?'connection online':'connection'}>{connection}</small></div>
   <div className="occupancyNumber">{loading?'…':m?m.visitantes:'—'}<small>{m?`de ${m.capacidad} visitantes simulados`:'Sin medición disponible'}</small></div>
   <div className="occupancyBar" role="progressbar" aria-label="Porcentaje de ocupación simulada" aria-valuenow={m?Math.min(100,m.ocupacion):undefined} aria-valuemin="0" aria-valuemax="100"><span style={{width:m?Math.min(100,m.ocupacion)+'%':'0%'}} className={high?'high':''}/></div>
   <div className="occupancyMeta"><b>{m?`${m.ocupacion}% de ocupación`:'Esperando datos'}</b><span>{m?(old?'Dato desactualizado':'Dato reciente'):data?.estado==='no_disponible'?'Servicio no disponible':'No se interpreta como 0%'}</span></div>
   {(high||old)&&<p className="iotAlert" role="status">{old?'La última medición es antigua. Espera una nueva publicación del ESP32.':m.ocupacion>100?'La medición supera la capacidad de referencia.':'Afluencia simulada alta: considera otra opción o momento de visita.'}</p>}
   {m&&<><div className="counters"><span><b>↗ {m.entradas}</b>Entradas</span><span><b>↙ {m.salidas}</b>Salidas</span><span><b>{m.evento}</b>Último evento</span></div><p className="iotSource">{m.dispositivo} · Recibido {localDate(m.recibido_en)}<br/>Fuente: PostgreSQL · mensajes MQTT de simulación</p></>}
  </article><article className="iotHistory"><h3>Últimas mediciones</h3>{history.length?<ol>{history.map(row=><li key={row.id}><span>{row.evento==='entrada'?'↗':row.evento==='salida'?'↙':'↻'} <b>{row.visitantes} visitantes</b><small>{localDate(row.recibido_en)} · {row.evento}</small></span><strong>{row.ocupacion}%</strong></li>)}</ol>:<p>Las publicaciones del dispositivo aparecerán aquí al recibirse. El piloto está instalado únicamente para Copán.</p>}<div className="iotFlow">ESP32 / Wokwi <span>→</span> MQTT <span>→</span> Node.js <span>→</span> PostgreSQL <span>→</span> React</div></article></div>
  <p className="dataDisclaimer">Simulación académica con capacidad de referencia; no representa el aforo real. Broker público sin autenticación del origen. No se inventan datos para los otros destinos.</p>
 </section>;
}
