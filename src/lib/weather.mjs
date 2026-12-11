export async function consultarClima(destino,{signal}={}) {
 const u=new URL('https://api.open-meteo.com/v1/forecast');
 u.searchParams.set('latitude',String(destino.lat));u.searchParams.set('longitude',String(destino.lon));
 u.searchParams.set('current','temperature_2m,precipitation,weather_code');u.searchParams.set('timezone','America/Tegucigalpa');
 const r=await fetch(u,{signal});if(!r.ok)throw new Error(`Servicio meteorologico: ${r.status}`);
 const data=await r.json();if(!data.current||typeof data.current.temperature_2m!=='number')throw new Error('Respuesta del clima incompleta');
 return {temperatura:data.current.temperature_2m,lluvia:data.current.precipitation,fecha:data.current.time,fuente:'Open-Meteo'};
}
