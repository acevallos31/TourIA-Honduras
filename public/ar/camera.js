(() => {
 const id=new URLSearchParams(location.search).get('destino'),chosen=Object.prototype.hasOwnProperty.call(TourIAScene.scenes,id)?id:'copan';
 const model=TourIAScene.scenes[chosen],status=document.getElementById('status'),start=document.getElementById('start');
 document.querySelector('[data-dest-title]').textContent=model.name;
 document.querySelector('[data-description]').textContent=model.message;
 for(const link of document.querySelectorAll('[data-preview]'))link.href='/ar/preview.html?destino='+encodeURIComponent(chosen);
 const button=document.getElementById('start-camera');
 if(!isSecureContext||!navigator.mediaDevices?.getUserMedia){button.disabled=true;status.textContent='Para usar cámara, abre TourIA en HTTPS o localhost. La vista 3D sigue disponible.';return}
 let scene,video,timeout;
 const points={
  copan:[{title:'Plataformas',parts:[1,2,3,4],text:'Explora los volúmenes escalonados de esta maqueta. Introducen la arquitectura y la arqueología del catálogo de Copán; la forma es conceptual.'},
   {title:'Acceso frontal',parts:[6,7,8],text:'La escalinata ilustrativa ayuda a distinguir el frente. Gira la maqueta o el marcador para observar su relación con las plataformas.'},
   {title:'Volumen superior',parts:[5],text:'Este volumen representa de forma esquemática la parte superior. Prepara una visita cultural; no reproduce un edificio identificado del sitio.'}],
  omoa:[{title:'Murallas',parts:[1,2,3,4],text:'Observa cómo las murallas delimitan el recinto conceptual. La actividad conecta la exploración 3D con la arquitectura e historia del destino.'},
   {title:'Torres',parts:[5,6,7,8],text:'Localiza las cuatro torres simplificadas y gira la maqueta para comparar sus posiciones. Son volúmenes didácticos, no un levantamiento de la fortaleza.'},
   {title:'Patio',parts:[0,9],text:'El espacio interior permite reconocer la distribución ilustrativa. Fotografía y arquitectura son actividades disponibles en el catálogo del destino.'}],
  pico:[{title:'Relieve',parts:[1,2,3],text:'Las montañas estilizadas muestran el relieve de la representación. No indican cotas, rutas ni condiciones verificadas para senderismo.'},
   {title:'Bosque',parts:[4,5,6,7],text:'Los árboles representan el bosque tropical. Relaciona este entorno conceptual con las actividades de naturaleza del catálogo.'},
   {title:'Entorno',parts:[0],text:'La base, el río y la cascada reúnen los elementos del paisaje ilustrativo. Antes de una visita real, consulta el clima y verifica accesos con operadores del parque.'}],
 }[chosen];
 // Associate added geometry with the existing educational points.
 if(chosen==='copan'){for(let i=9;i<19;i++)points[1].parts.push(i);for(let i=19;i<model.parts.length;i++)points[0].parts.push(i);}
 if(chosen==='omoa'){for(let i=10;i<30;i++)points[0].parts.push(i);for(let i=30;i<model.parts.length;i++)points[1].parts.push(i);}
 if(chosen==='pico'){for(let i=8;i<26;i++)points[1].parts.push(i);for(let i=26;i<model.parts.length;i++)points[2].parts.push(i);}
 let modelEntity,selected=-1,visible=false;
 const controls=document.getElementById('ar-controls'),pointButtons=document.getElementById('ar-points');
 function selectPoint(index){
  if(!visible||!modelEntity)return;
  selected=index;const point=points[index];
  Array.from(modelEntity.children).forEach((part,i)=>part.setAttribute('color',point.parts.includes(i)?'#dba54e':model.parts[i][1].color));
  Array.from(pointButtons.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  document.getElementById('poi-description').textContent=point.title+': '+point.text;
  document.body.dataset.poi=String(index);
 }
 points.forEach((point,i)=>{const b=document.createElement('button');b.type='button';b.textContent=point.title;b.disabled=true;b.setAttribute('aria-pressed','false');b.onclick=()=>selectPoint(i);pointButtons.appendChild(b)});
 document.getElementById('ar-turn').onclick=()=>{if(visible)modelEntity.object3D.rotation.y+=Math.PI/4};
 document.getElementById('ar-reset').onclick=()=>{if(visible){modelEntity.object3D.rotation.y=0;selectPoint(0)}};
 function tracking(found){visible=found;controls.hidden=false;for(const b of controls.querySelectorAll('button'))b.disabled=!found;
  if(!found)document.getElementById('poi-description').textContent='Vuelve a enfocar Hiro para explorar las partes de la maqueta.';
  else selectPoint(selected<0?0:selected);
 }
 function error(){clearTimeout(timeout);status.textContent='No se pudo acceder a la cámara. Comprueba el permiso del navegador o utiliza la vista 3D.';start.hidden=false;button.disabled=true;button.textContent='Recarga para volver a intentar'}
 window.addEventListener('camera-error',error);
 window.addEventListener('camera-init',e=>{video=e.detail?.video;clearTimeout(timeout);document.documentElement.style.background='transparent';document.body.style.background='transparent';status.textContent='Cámara lista: apunta al marcador Hiro.'});
 button.onclick=()=>{
  if(scene)return;start.hidden=true;status.textContent='Solicitando acceso a la cámara…';
  scene=document.createElement('a-scene');scene.setAttribute('embedded','');scene.setAttribute('renderer','logarithmicDepthBuffer: true; precision: medium; alpha: true');scene.setAttribute('vr-mode-ui','enabled: false');
  scene.setAttribute('arjs','sourceType: webcam; debugUIEnabled: false; cameraParametersUrl: /ar/assets/camera_para.dat;');
  const marker=document.createElement('a-marker');marker.id='marker';marker.setAttribute('type','pattern');marker.setAttribute('url','/ar/assets/hiro.patt');marker.setAttribute('smooth','true');marker.setAttribute('emitevents','true');
  const target=document.createElement('a-entity');marker.appendChild(target);scene.appendChild(marker);
  const camera=document.createElement('a-entity');camera.setAttribute('camera','');camera.setAttribute('cursor','rayOrigin: mouse; fuse: false');camera.setAttribute('raycaster','objects: .ar-part; far: 20');scene.appendChild(camera);
  marker.addEventListener('markerFound',()=>{clearTimeout(timeout);status.textContent='Marcador detectado: maqueta RA visible';document.body.dataset.marker='found';tracking(true)});
  marker.addEventListener('markerLost',()=>{status.textContent='Marcador perdido: vuelve a enfocar Hiro';document.body.dataset.marker='lost';tracking(false)});
  document.body.appendChild(scene);TourIAScene.createScene(target,chosen,false);modelEntity=document.getElementById('touria-model');modelEntity.setAttribute('scale','.55 .55 .55');
  Array.from(modelEntity.children).forEach((part,index)=>{part.classList.add('ar-part');part.addEventListener('click',()=>selectPoint(Math.max(0,points.findIndex(point=>point.parts.includes(index))))) });
  timeout=setTimeout(error,20000);
 };
 window.addEventListener('pagehide',()=>{clearTimeout(timeout);(video||document.querySelector('video'))?.srcObject?.getTracks().forEach(track=>track.stop());scene?.pause()});
})();
