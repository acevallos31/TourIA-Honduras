(() => {
  const scene = document.querySelector('a-scene'),
    target = document.getElementById('target'),
    loading = document.getElementById('loading');
  let auto = !matchMedia('(prefers-reduced-motion: reduce)').matches,
    dragging = false,
    lastX = 0,
    lastY = 0,
    scale = 1,
    angle = 0,
    pitch = 0;
  const fail = () => {
    loading.hidden = false;
    loading.textContent =
      'No se pudo iniciar WebGL. Prueba con Chrome o Edge y activa la aceleración gráfica.';
  };
  const timer = setTimeout(fail, 15000);
  function ready() {
    clearTimeout(timer);
    loading.hidden = true;
    document.body.dataset.ready = 'true';
  }
  try {
    if (!window.AFRAME || !window.TourIAScene) throw Error();
    const model = TourIAScene.createScene(
      target,
      new URLSearchParams(location.search).get('destino'),
      false,
    );
    document.getElementById('touria-model').setAttribute('scale', '1 1 1');
    if (model === TourIAScene.scenes.copan)
      TourIAScene.copanSelector(document.getElementById('touria-model'));
    scene.style.touchAction = 'none';
    scene.addEventListener('renderstart', ready, { once: true });
    if (scene.renderStarted) ready();
    scene.addEventListener('loaded', () => {
      scene.canvas?.addEventListener('webglcontextlost', fail);
    });
    scene.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      scene.setPointerCapture(e.pointerId);
    });
    scene.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      angle += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
      pitch += (e.clientY - lastY) * 0.012;
      lastY = e.clientY;
      target.object3D.rotation.set(pitch, angle, 0);
    });
    scene.addEventListener('pointerup', () => (dragging = false));
    scene.addEventListener('pointercancel', () => (dragging = false));
    function zoom(delta) {
      scale = Math.max(0.6, Math.min(1.7, scale + delta));
      target.object3D.scale.setScalar(scale);
    }
    document.getElementById('closer').onclick = () => zoom(0.15);
    document.getElementById('farther').onclick = () => zoom(-0.15);
    document.getElementById('reset').onclick = () => {
      scale = 1;
      angle = 0;
      pitch = 0;
      target.object3D.scale.setScalar(1);
      target.object3D.rotation.set(0, 0, 0);
    };
    const toggle = document.getElementById('rotate');
    function label() {
      toggle.textContent = auto ? 'Pausar giro' : 'Girar modelo';
      toggle.setAttribute('aria-pressed', String(auto));
    }
    label();
    toggle.onclick = () => {
      auto = !auto;
      label();
    };
    let previous = performance.now();
    function tick(now) {
      if (auto && !dragging && !document.hidden) {
        angle += Math.min(now - previous, 100) * 0.00025;
        target.object3D.rotation.y = angle;
      }
      previous = now;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  } catch {
    clearTimeout(timer);
    fail();
  }
})();
