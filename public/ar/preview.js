(() => {
 const scene=document.querySelector('a-scene'),target=document.getElementById('target'),loading=document.getElementById('loading');
 let auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,dragging=false,lastX=0,lastY=0,scale=1,angle=0,pitch=0;
 const fail=()=>{loading.hidden=false;loading.textContent='No se pudo iniciar WebGL. Prueba con Chrome o Edge y activa la aceleración gráfica.'};
 const timer=setTimeout(fail,15000);
 function ready(){clearTimeout(timer);loading.hidden=true;document.body.dataset.ready='true'}
 try {
  if(!window.AFRAME||!window.TourIAScene)throw Error();
  TourIAScene.createScene(target,new URLSearchParams(location.search).get('destino'),false);
  document.getElementById('touria-model').setAttribute('scale','1 1 1');
  if(new URLSearchParams(location.search).get('destino')==='copan'){
 const base=document.getElementById('touria-model'),glb=document.createElement('a-entity');
 glb.addEventListener('model-loaded',()=>{const T=AFRAME.THREE,b=new T.Box3().setFromObject(glb.getObject3D('mesh')),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=1.25/Math.max(s.x,s.y,s.z);if(!Number.isFinite(k)||k<=0)return;glb.object3D.scale.setScalar(k);glb.object3D.position.set(-c.x*k,-b.min.y*k,-c.z*k);for(const child of Array.from(base.children))if(child!==glb)child.remove();document.querySelector('.chip small').textContent='Altar M | sandma | CC BY 4.0';});
 glb.addEventListener('model-error',()=>glb.remove());
 glb.setAttribute('gltf-model','url(/ar/assets/altar_m_parque_arqueologico_copan_ruinas_hn.glb)');base.appendChild(glb);
 }
 scene.style.touchAction='none';
 scene.addEventListener('renderstart',ready,{once:true});
  if(scene.renderStarted)ready();
  scene.addEventListener('loaded',()=>{scene.canvas?.addEventListener('webglcontextlost',fail)});
  scene.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;dragging=true;lastX=e.clientX;lastY=e.clientY;scene.setPointerCapture(e.pointerId)});
  scene.addEventListener('pointermove',e=>{if(!dragging)return;angle+=(e.clientX-lastX)*.012;lastX=e.clientX;pitch+=(e.clientY-lastY)*.012;lastY=e.clientY;target.object3D.rotation.set(pitch,angle,0)});
  scene.addEventListener('pointerup',()=>dragging=false);scene.addEventListener('pointercancel',()=>dragging=false);
  function zoom(delta){scale=Math.max(.6,Math.min(1.7,scale+delta));target.object3D.scale.setScalar(scale)}
  document.getElementById('closer').onclick=()=>zoom(.15);document.getElementById('farther').onclick=()=>zoom(-.15);
  document.getElementById('reset').onclick=()=>{scale=1;angle=0;pitch=0;target.object3D.scale.setScalar(1);target.object3D.rotation.set(0,0,0)};
  const toggle=document.getElementById('rotate');
  function label(){toggle.textContent=auto?'Pausar giro':'Girar modelo';toggle.setAttribute('aria-pressed',String(auto))}label();toggle.onclick=()=>{auto=!auto;label()};
  let previous=performance.now();function tick(now){if(auto&&!dragging&&!document.hidden){angle+=Math.min(now-previous,100)*.00025;target.object3D.rotation.y=angle}previous=now;requestAnimationFrame(tick)}requestAnimationFrame(tick);
 }catch{clearTimeout(timer);fail()}
})();
