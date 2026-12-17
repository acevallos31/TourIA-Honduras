// Genera public/video/touria-propuesta.mp4 y su póster a partir de scripts/video/escenas.js.
// Uso: npm run video   (requiere Node 22 o superior y Google Chrome o Chromium;
// define CHROME_PATH si el navegador no está en una ruta habitual).
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as esperar} from 'node:timers/promises';
import {createServer} from 'vite';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const carpetaSalida = path.join(raiz, 'public/video');
const TROZO = 1 << 20;

function buscarChrome() {
  const candidatos = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const encontrado = candidatos.find(ruta => existsSync(ruta));
  if (!encontrado) throw new Error('No se encontró Chrome. Define CHROME_PATH con la ruta del ejecutable.');
  return encontrado;
}

async function abrirChrome(ejecutable, perfil) {
  const proceso = spawn(ejecutable, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`,
    '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank'], {stdio: 'ignore'});
  const archivoPuerto = path.join(perfil, 'DevToolsActivePort');
  for (let i = 0; i < 100; i++) {
    if (existsSync(archivoPuerto)) {
      const [puerto] = (await readFile(archivoPuerto, 'utf8')).split('\n');
      const paginas = await (await fetch(`http://127.0.0.1:${puerto}/json`)).json();
      const pagina = paginas.find(p => p.type === 'page');
      if (pagina) return {proceso, url: pagina.webSocketDebuggerUrl};
    }
    await esperar(150);
  }
  proceso.kill();
  throw new Error('Chrome no abrió el puerto de depuración a tiempo');
}

async function conectar(url) {
  const ws = new WebSocket(url);
  await new Promise((resolver, rechazar) => {
    ws.addEventListener('open', resolver, {once: true});
    ws.addEventListener('error', rechazar, {once: true});
  });
  let siguiente = 0;
  const pendientes = new Map();
  ws.addEventListener('message', evento => {
    const mensaje = JSON.parse(evento.data);
    if (mensaje.id && pendientes.has(mensaje.id)) {
      pendientes.get(mensaje.id)(mensaje);
      pendientes.delete(mensaje.id);
    } else if (mensaje.method === 'Runtime.consoleAPICalled') {
      const texto = mensaje.params.args.map(a => a.value ?? a.description).join(' ');
      if (!texto.startsWith('[vite]')) console.log(`  · ${texto}`);
    } else if (mensaje.method === 'Runtime.exceptionThrown') {
      console.error('  ! Error en la página:', mensaje.params.exceptionDetails.exception?.description ?? mensaje.params.exceptionDetails.text);
    }
  });
  const enviar = (method, params = {}) => new Promise(resolver => {
    const id = ++siguiente;
    pendientes.set(id, resolver);
    ws.send(JSON.stringify({id, method, params}));
  });
  const evaluar = async expression => {
    const {result, error} = await enviar('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
    if (error) throw new Error(error.message);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  return {enviar, evaluar, cerrar: () => ws.close()};
}

const servidor = await createServer({root: raiz, logLevel: 'error', server: {host: '127.0.0.1', port: 5190, strictPort: false}});
await servidor.listen();
const base = servidor.resolvedUrls.local[0];
const perfil = await mkdtemp(path.join(tmpdir(), 'touria-video-'));
let chrome;
try {
  chrome = await abrirChrome(buscarChrome(), perfil);
  const cdp = await conectar(chrome.url);
  await cdp.enviar('Runtime.enable');
  await cdp.enviar('Page.enable');
  await cdp.enviar('Page.navigate', {url: new URL('scripts/video/render.html', base).href});
  let listo = false;
  for (let i = 0; i < 150 && !listo; i++) {
    await esperar(200);
    listo = await cdp.evaluar('window.TourIAVideo?.listo === true').catch(() => false);
  }
  if (!listo) throw new Error('La página de render no terminó de cargar fuentes e imágenes');

  console.log('Codificando el video…');
  const info = await cdp.evaluar('TourIAVideo.codificar()');
  const total = await cdp.evaluar('TourIAVideo.tamano()');
  const partes = [];
  for (let inicio = 0; inicio < total; inicio += TROZO) {
    partes.push(Buffer.from(await cdp.evaluar(`TourIAVideo.leer(${inicio}, ${TROZO})`), 'base64'));
  }
  const mp4 = Buffer.concat(partes);
  if (mp4.length !== total) throw new Error('El archivo leído no coincide con el generado');
  const poster = Buffer.from(await cdp.evaluar(`TourIAVideo.fotograma(4.6, 'image/jpeg', 0.86)`), 'base64');
  cdp.cerrar();

  await mkdir(carpetaSalida, {recursive: true});
  await writeFile(path.join(carpetaSalida, 'touria-propuesta.mp4'), mp4);
  await writeFile(path.join(carpetaSalida, 'touria-propuesta-poster.jpg'), poster);
  console.log(`Listo: ${info.fotogramas} fotogramas (${info.duracion} s), ${info.codec}, ${(mp4.length / 1048576).toFixed(1)} MB en ${info.segundos} s.`);
  console.log(`Póster: ${(poster.length / 1024).toFixed(0)} KB.`);
} finally {
  chrome?.proceso.kill();
  await servidor.close();
  await rm(perfil, {recursive: true, force: true, maxRetries: 5, retryDelay: 300}).catch(() => {});
}
