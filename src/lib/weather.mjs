export async function consultarClima(destino,{signal}={}) {
 const r=await fetch(`/api/destinations/${encodeURIComponent(destino.id)}/weather`,{signal});
 if(!r.ok)throw new Error(`Servicio meteorológico: ${r.status}`);
 const data=await r.json();if(typeof data.temperatura!=='number')throw new Error('Respuesta del clima incompleta');
 return data;
}
