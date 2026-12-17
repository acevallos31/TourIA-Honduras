// Composición del video de TourIA Honduras sobre un canvas de 1280 × 720.
// dibujar(ctx, t) pinta el fotograma del segundo t: es determinista, así que el
// mismo guion produce siempre el mismo video. El contenido sale de src/data.
import * as d from '/src/data/proposal.mjs';
import {video, capitulos, lineaDeTiempo, duracionTotal} from '/src/data/video.mjs';
import fotos from '/src/data/destination-photos.json';

const W = video.ancho;
const H = video.alto;
const X0 = 88;
const ANCHO = W - X0 * 2;
const C = {
  deep: '#103c32', forest: '#205945', gold: '#d7a663', gold2: '#e4ba73', clay: '#a8703f', terracota: '#b9804c',
  sand: '#efe8da', cream: '#f7f6ef', paper: '#fbfaf5', ink: '#183c31', muted: '#56675d', line: '#e2e2d4',
  claro: '#eef2e8', suave: 'rgba(238,242,232,.78)',
};
const SERIF = "'Playfair Display', Georgia, serif";
const SANS = "'DM Sans', 'Segoe UI', 'Segoe UI Symbol', 'Noto Sans Symbols 2', sans-serif";
const SIMBOLOS = "'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', sans-serif";

const imagenes = {};
const linea = lineaDeTiempo();

// ---------- Carga de recursos ----------

export async function preparar() {
  const fuentes = [
    new FontFace('DM Sans', 'url(/fonts/dm-sans-latin.woff2)', {weight: '400 700'}),
    new FontFace('Playfair Display', 'url(/fonts/playfair-latin.woff2)', {weight: '500 700'}),
    new FontFace('Playfair Display', 'url(/fonts/playfair-italic-latin.woff2)', {weight: '500 700', style: 'italic'}),
  ];
  for (const f of await Promise.all(fuentes.map(f => f.load()))) document.fonts.add(f);
  await Promise.all(['copan', 'roatan', 'pico', 'tela', 'omoa', 'yojoa'].map(async id => {
    const img = new Image();
    img.src = fotos[id].large.src;
    await img.decode();
    imagenes[id] = img;
  }));
}

// ---------- Utilidades de animación ----------

const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const salida = p => 1 - Math.pow(1 - p, 3);
const suave = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const avance = (t, inicio, dur = 0.7) => limitar((t - inicio) / dur);

function aparecer(ctx, t, inicio, dibujo, {dy = 22, dx = 0, dur = 0.7} = {}) {
  const p = salida(avance(t, inicio, dur));
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha *= p;
  ctx.translate(dx * (1 - p), dy * (1 - p));
  dibujo(p);
  ctx.restore();
}

// ---------- Texto ----------

function fuente(ctx, {familia = SANS, tam = 20, peso = 400, estilo = 'normal'}) {
  ctx.font = `${estilo} ${peso} ${tam}px ${familia}`;
}

function piezas(segs) {
  return typeof segs === 'string' ? [{t: segs}] : segs;
}

/** Divide texto con énfasis en líneas que caben en `ancho`. */
function maquetar(ctx, segs, ancho, base, enfasis) {
  const tokens = [];
  for (const s of piezas(segs)) {
    for (const parte of s.t.split(/(\s+)/)) if (parte) tokens.push({t: parte, em: Boolean(s.em), espacio: /^\s+$/.test(parte)});
  }
  const lineas = [[]];
  let x = 0;
  for (const token of tokens) {
    fuente(ctx, token.em ? enfasis : base);
    const w = ctx.measureText(token.espacio ? ' ' : token.t).width;
    const actual = lineas.at(-1);
    if (token.espacio) {
      if (actual.length) { actual.push({...token, w}); x += w; }
      continue;
    }
    if (x + w > ancho && actual.length) {
      while (actual.length && actual.at(-1).espacio) x -= actual.pop().w;
      lineas.push([]);
      x = 0;
    }
    lineas.at(-1).push({...token, w});
    x += w;
  }
  return lineas.map(l => {
    while (l.length && l.at(-1).espacio) l.pop();
    return {tokens: l, ancho: l.reduce((suma, tk) => suma + tk.w, 0)};
  });
}

/**
 * Escribe un párrafo. `segs` admite texto o [{t, em}] para resaltar.
 * Con `t` e `inicio`, cada línea aparece escalonada. Devuelve la altura usada.
 */
function texto(ctx, segs, x, y, op = {}) {
  const {
    ancho = ANCHO, tam = 20, familia = SANS, peso = 400, estilo = 'normal', color = C.ink,
    emColor = C.clay, emFamilia = familia, emPeso = peso, emEstilo = 'italic', lh = 1.4, alinear = 'left',
    t = null, inicio = 0, paso = 0.1, espaciado = 0,
  } = op;
  if (espaciado > 0) segs = piezas(segs).map(s => ({...s, t: s.t.toUpperCase()}));
  const base = {familia, tam, peso, estilo};
  const enfasis = {familia: emFamilia, tam, peso: emPeso, estilo: emEstilo};
  ctx.save();
  ctx.letterSpacing = `${espaciado}px`;
  const lineas = maquetar(ctx, segs, ancho, base, enfasis);
  ctx.textBaseline = 'middle';
  lineas.forEach((l, i) => {
    const pintar = () => {
      let cx = alinear === 'center' ? x + (ancho - l.ancho) / 2 : alinear === 'right' ? x + ancho - l.ancho : x;
      const cy = y + (i + 0.5) * tam * lh;
      for (const tk of l.tokens) {
        fuente(ctx, tk.em ? enfasis : base);
        ctx.fillStyle = tk.em ? emColor : color;
        if (!tk.espacio) ctx.fillText(tk.t, cx, cy);
        cx += tk.w;
      }
    };
    if (t === null) pintar();
    else aparecer(ctx, t, inicio + i * paso, pintar, {dy: 14});
  });
  ctx.restore();
  return lineas.length * tam * lh;
}

function resaltar(frase, parte) {
  const i = frase.indexOf(parte);
  if (i < 0) return [{t: frase}];
  return [{t: frase.slice(0, i)}, {t: parte, em: true}, {t: frase.slice(i + parte.length)}];
}

function medir(ctx, txt, op) {
  ctx.save();
  fuente(ctx, op);
  ctx.letterSpacing = `${op.espaciado || 0}px`;
  const w = ctx.measureText(txt).width;
  ctx.restore();
  return w;
}

// ---------- Formas y piezas gráficas ----------

function rect(ctx, x, y, w, h, r, relleno, borde, grosor = 1.5) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (relleno) { ctx.fillStyle = relleno; ctx.fill(); }
  if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = grosor; ctx.stroke(); }
}

function tarjeta(ctx, x, y, w, h, {r = 18, relleno = '#fff', borde = C.line, sombra = true} = {}) {
  ctx.save();
  if (sombra) {
    ctx.shadowColor = 'rgba(16,60,50,.12)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
  }
  rect(ctx, x, y, w, h, r, relleno);
  ctx.restore();
  if (borde) rect(ctx, x, y, w, h, r, null, borde, 1);
}

/** Sello solar de TourIA (versión vectorial del ✺ del sitio). */
function sol(ctx, x, y, r, {color = C.gold, giro = 0} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.4, r * 0.085);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const r1 = i % 2 ? r * 0.7 : r;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function estrella(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rr = i % 2 ? r * 0.22 : r;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function marcaTexto(ctx, x, y, tam, {claro = false} = {}) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  fuente(ctx, {familia: SERIF, tam, peso: 700});
  ctx.fillStyle = claro ? C.cream : C.ink;
  ctx.fillText('Tour', x, y);
  const w = ctx.measureText('Tour').width;
  ctx.fillStyle = claro ? C.gold2 : C.terracota;
  ctx.fillText('IA', x + w, y);
  fuente(ctx, {tam: Math.round(tam * 0.2), peso: 700});
  ctx.letterSpacing = `${Math.round(tam * 0.11)}px`;
  ctx.fillStyle = claro ? C.gold2 : C.forest;
  ctx.fillText('HONDURAS', x + 2, y + tam * 0.42);
  ctx.restore();
}

function icono(ctx, glifo, x, y, r, {fondo = C.sand, color = C.clay, tam = r * 0.95} = {}) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fondo;
  ctx.fill();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${tam}px ${glifo === 'L' ? SERIF : SIMBOLOS}`;
  ctx.fillStyle = color;
  ctx.fillText(glifo, x, y + 1);
  ctx.restore();
}

function etiqueta(ctx, txt, x, y, {fondo = C.sand, color = C.clay, tam = 12, alto = 28} = {}) {
  const op = {tam, peso: 700, espaciado: 1.6};
  const w = medir(ctx, txt.toUpperCase(), op) + 28;
  rect(ctx, x, y, w, alto, alto / 2, fondo);
  ctx.save();
  fuente(ctx, op);
  ctx.letterSpacing = '1.6px';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(txt.toUpperCase(), x + 14, y + alto / 2 + 1);
  ctx.restore();
  return w;
}

function boton(ctx, txt, x, y, {fondo = C.gold, color = C.deep, tam = 17, alto = 50, centrado = false} = {}) {
  const op = {tam, peso: 700};
  const w = medir(ctx, txt, op) + 56;
  const bx = centrado ? x - w / 2 : x;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.18)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rect(ctx, bx, y, w, alto, alto / 2, fondo);
  ctx.restore();
  ctx.save();
  fuente(ctx, op);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(txt, bx + w / 2, y + alto / 2 + 1);
  ctx.restore();
  return w;
}

function antetitulo(ctx, txt, x, y, {color = C.clay, num = null, alinear = 'left'} = {}) {
  const op = {tam: 13, peso: 700, espaciado: 3.2};
  const etiquetaW = medir(ctx, txt.toUpperCase(), op);
  const extra = num ? 46 : 0;
  let cx = alinear === 'center' ? x - (etiquetaW + extra) / 2 : x;
  ctx.save();
  if (num) {
    ctx.beginPath();
    ctx.arc(cx + 17, y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.globalAlpha *= 0.55;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.globalAlpha /= 0.55;
    fuente(ctx, {familia: SERIF, tam: 13, peso: 700});
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(num, cx + 17, y + 1);
    ctx.textAlign = 'left';
    cx += extra;
  }
  fuente(ctx, op);
  ctx.letterSpacing = '3.2px';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(txt.toUpperCase(), cx, y + 1);
  ctx.restore();
}

function nota(ctx, txt, x, y, {color = C.muted, ancho = ANCHO, alinear = 'left'} = {}) {
  texto(ctx, txt, x, y, {tam: 14, color, ancho, alinear, lh: 1.4});
}

function foto(ctx, id, x, y, w, h, {t = 0, dur = 8, r = 0, zoom = [1.02, 1.1]} = {}) {
  const img = imagenes[id];
  const [px, py] = fotos[id].position.split(' ').map(v => parseFloat(v) / 100);
  const z = zoom[0] + (zoom[1] - zoom[0]) * suave(limitar(t / dur));
  const escala = Math.max(w / img.naturalWidth, h / img.naturalHeight) * z;
  const iw = img.naturalWidth * escala;
  const ih = img.naturalHeight * escala;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  ctx.drawImage(img, x + (w - iw) * px, y + (h - ih) * py, iw, ih);
  ctx.restore();
}

function credito(ctx, id, xDerecha, y) {
  const f = fotos[id];
  const txt = `Foto: ${f.author} · ${f.license} · Wikimedia Commons`;
  const op = {tam: 12, peso: 500};
  const w = medir(ctx, txt, op) + 24;
  rect(ctx, xDerecha - w, y, w, 26, 13, 'rgba(10,30,24,.58)');
  ctx.save();
  fuente(ctx, op);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  ctx.fillText(txt, xDerecha - w + 12, y + 14);
  ctx.restore();
}

// ---------- Fondos ----------

function fondoOscuro(ctx, t) {
  ctx.fillStyle = C.deep;
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.92, -40, 0, W * 0.92, -40, 760);
  g.addColorStop(0, 'rgba(228,186,115,.22)');
  g.addColorStop(1, 'rgba(228,186,115,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const g2 = ctx.createRadialGradient(0, H, 0, 0, H, 640);
  g2.addColorStop(0, 'rgba(32,89,69,.75)');
  g2.addColorStop(1, 'rgba(32,89,69,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha *= 0.07;
  sol(ctx, W - 70, H - 40, 300, {color: C.gold2, giro: t * 0.04});
  ctx.restore();
}

function fondoClaro(ctx, t, color = C.paper) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W - 60, 40, 0, W - 60, 40, 520);
  g.addColorStop(0, color === C.sand ? 'rgba(255,255,255,.55)' : 'rgba(239,232,218,.95)');
  g.addColorStop(1, 'rgba(239,232,218,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha *= 0.06;
  sol(ctx, W - 40, 30, 230, {color: C.terracota, giro: -t * 0.04});
  ctx.restore();
}

function fondoFoto(ctx, id, t, dur, {zoom, oscurecer = 0.72} = {}) {
  foto(ctx, id, 0, 0, W, H, {t, dur, zoom});
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, `rgba(16,60,50,${oscurecer + 0.2})`);
  g.addColorStop(0.6, `rgba(16,60,50,${oscurecer})`);
  g.addColorStop(1, `rgba(16,60,50,${Math.max(0, oscurecer - 0.32)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function pie(ctx, escena, oscuro) {
  const cap = capitulos.findIndex(c => c.id === escena.capitulo);
  const color = oscuro ? 'rgba(238,242,232,.62)' : 'rgba(24,60,49,.58)';
  ctx.save();
  ctx.globalAlpha *= 0.95;
  sol(ctx, X0 + 9, H - 34, 9, {color: oscuro ? C.gold2 : C.terracota});
  fuente(ctx, {tam: 13, peso: 700});
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText('TourIA Honduras', X0 + 26, H - 33);
  ctx.textAlign = 'right';
  fuente(ctx, {tam: 13, peso: 500});
  ctx.fillText(`${capitulos[cap].titulo}  ·  ${String(cap + 1).padStart(2, '0')} / ${String(capitulos.length).padStart(2, '0')}`, W - X0, H - 33);
  ctx.restore();
}

// ---------- Escenas ----------

const escenasDibujo = {
  intro: {oscuro: true, pie: false, dibujar(ctx, t, dur) {
    fondoFoto(ctx, 'copan', t, dur + 1, {zoom: [1.14, 1.03], oscurecer: 0.66});
    aparecer(ctx, t, 0.15, p => sol(ctx, X0 + 44, 196, 44 * (0.6 + 0.4 * p), {color: C.gold2, giro: t * 0.18}), {dy: 0});
    aparecer(ctx, t, 0.35, () => marcaTexto(ctx, X0 + 110, 222, 84, {claro: true}), {dx: -18, dy: 0});
    aparecer(ctx, t, 1.0, () => antetitulo(ctx, '✧ Turismo inteligente · Hecho en Honduras', X0, 318, {color: C.gold2}));
    texto(ctx, [{t: 'Tu escapada por Honduras, '}, {t: 'planeada en minutos.', em: true}], X0, 346, {
      ancho: 720, tam: 56, familia: SERIF, peso: 600, color: C.cream, emColor: C.gold2, lh: 1.18, t, inicio: 1.3, paso: 0.18,
    });
    texto(ctx, 'Destinos, presupuesto, días y clima en un solo lugar, con apoyo de inteligencia artificial.', X0, 500, {
      ancho: 620, tam: 22, color: C.suave, lh: 1.5, t, inicio: 2.1,
    });
    aparecer(ctx, t, 2.6, () => {
      etiqueta(ctx, 'Prototipo académico · Gratis y sin registro', X0, 594, {fondo: 'rgba(255,255,255,.12)', color: C.claro});
    });
    credito(ctx, 'copan', W - 28, H - 46);
  }},

  mision: {oscuro: true, dibujar(ctx, t) {
    fondoOscuro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Misión y visión', X0, 92, {color: C.gold2, num: '01'}));
    aparecer(ctx, t, 0.3, p => {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(X0 + 96, 330, 30 + i * 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * salida(limitar(p * 1.3 - i * 0.15)));
        ctx.strokeStyle = i === 0 ? C.gold2 : 'rgba(228,186,115,.35)';
        ctx.lineWidth = i === 0 ? 3 : 1.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(X0 + 96, 330, 10, 0, Math.PI * 2);
      ctx.fillStyle = C.gold2;
      ctx.fill();
    }, {dy: 0, dur: 1.4});
    aparecer(ctx, t, 0.5, () => {
      etiqueta(ctx, 'Nuestra misión', X0, 470, {fondo: 'rgba(228,186,115,.16)', color: C.gold2});
      texto(ctx, [{t: 'Lo que '}, {t: 'hacemos hoy.', em: true}], X0, 512, {ancho: 340, tam: 38, familia: SERIF, peso: 600, color: C.cream, emColor: C.gold2, lh: 1.2});
    });
    aparecer(ctx, t, 0.6, () => rect(ctx, 470, 170, 1.5, 400, 0, 'rgba(228,186,115,.35)'), {dy: 0});
    texto(ctx, resaltar(d.mision, 'de forma sencilla y confiable'), 520, 196, {
      ancho: 672, tam: 32, familia: SERIF, peso: 500, color: '#f9f6ea', emColor: C.gold2, lh: 1.5, t, inicio: 0.9, paso: 0.16,
    });
  }},

  vision: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Misión y visión', X0, 92, {num: '01'}));
    aparecer(ctx, t, 0.3, p => {
      estrella(ctx, X0 + 96, 330, 64 * (0.5 + 0.5 * p), C.terracota);
      estrella(ctx, X0 + 176, 262, 18 * p, C.gold);
      estrella(ctx, X0 + 34, 410, 12 * p, C.gold);
    }, {dy: 0, dur: 1});
    aparecer(ctx, t, 0.5, () => {
      etiqueta(ctx, 'Nuestra visión', X0, 470);
      texto(ctx, [{t: 'Hacia dónde '}, {t: 'vamos.', em: true}], X0, 512, {ancho: 340, tam: 38, familia: SERIF, peso: 600, color: C.ink, emColor: C.terracota, lh: 1.2});
    });
    aparecer(ctx, t, 0.6, () => rect(ctx, 470, 170, 1.5, 400, 0, 'rgba(168,112,63,.3)'), {dy: 0});
    texto(ctx, resaltar(d.vision, 'la plataforma de referencia'), 520, 216, {
      ancho: 672, tam: 32, familia: SERIF, peso: 500, color: C.ink, emColor: C.terracota, lh: 1.5, t, inicio: 0.9, paso: 0.16,
    });
  }},

  valores: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t, C.sand);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Nuestros valores', W / 2, 108, {alinear: 'center', num: '01'}));
    texto(ctx, [{t: 'Lo que '}, {t: 'nos guía.', em: true}], X0, 140, {
      tam: 54, familia: SERIF, peso: 600, alinear: 'center', emColor: C.terracota, t, inicio: 0.3,
    });
    const w = (ANCHO - 3 * 24) / 4;
    d.valores.forEach((v, i) => aparecer(ctx, t, 0.9 + i * 0.25, () => {
      const x = X0 + i * (w + 24);
      tarjeta(ctx, x, 268, w, 300, {relleno: C.paper});
      icono(ctx, v.icono, x + 52, 330, 30);
      texto(ctx, v.titulo, x + 28, 384, {ancho: w - 56, tam: 27, familia: SERIF, peso: 700});
      texto(ctx, v.texto, x + 28, 430, {ancho: w - 56, tam: 18, color: C.muted, lh: 1.5});
    }, {dy: 30}));
  }},

  problema: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'El problema', X0, 92, {num: '02'}));
    texto(ctx, [{t: 'Planear una escapada '}, {t: 'no debería costar tanto.', em: true}], X0, 124, {
      ancho: 900, tam: 50, familia: SERIF, peso: 600, emColor: C.terracota, lh: 1.15, t, inicio: 0.3, paso: 0.15,
    });
    const w = (ANCHO - 48) / 3;
    d.problemas.forEach((p, i) => aparecer(ctx, t, 1.1 + i * 0.35, () => {
      const x = X0 + i * (w + 24);
      tarjeta(ctx, x, 318, w, 290);
      texto(ctx, String(i + 1).padStart(2, '0'), x + 32, 346, {tam: 44, familia: SERIF, peso: 700, color: 'rgba(185,128,76,.5)'});
      const alto = texto(ctx, p.titulo, x + 32, 414, {ancho: w - 64, tam: 26, familia: SERIF, peso: 700, lh: 1.2});
      texto(ctx, p.texto, x + 32, 414 + alto + 12, {ancho: w - 64, tam: 18, color: C.muted, lh: 1.55});
    }, {dy: 30}));
  }},

  solucion: {oscuro: true, dibujar(ctx, t) {
    fondoOscuro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'La solución', X0, 92, {color: C.gold2, num: '02'}));
    texto(ctx, [{t: 'TourIA lo reúne '}, {t: 'en un solo lugar.', em: true}], X0, 124, {
      ancho: 1000, tam: 50, familia: SERIF, peso: 600, color: C.cream, emColor: C.gold2, t, inicio: 0.3,
    });
    const w = (ANCHO - 24) / 2;
    d.soluciones.forEach((s, i) => aparecer(ctx, t, 0.9 + i * 0.3, () => {
      const x = X0 + (i % 2) * (w + 24);
      const y = 236 + Math.floor(i / 2) * 196;
      rect(ctx, x, y, w, 176, 18, 'rgba(255,255,255,.06)', 'rgba(255,255,255,.13)', 1);
      icono(ctx, s.icono, x + 56, y + 58, 28, {fondo: C.gold, color: C.deep});
      texto(ctx, s.titulo, x + 106, y + 30, {ancho: w - 136, tam: 25, familia: SERIF, peso: 700, color: C.cream});
      texto(ctx, s.texto, x + 106, y + 72, {ancho: w - 136, tam: 17.5, color: C.suave, lh: 1.5});
    }, {dy: 26}));
  }},

  valor: {oscuro: true, dibujar(ctx, t, dur) {
    fondoFoto(ctx, 'roatan', t, dur + 1, {zoom: [1.03, 1.12], oscurecer: 0.7});
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Propuesta de valor', W / 2, 132, {color: C.gold2, alinear: 'center', num: '02'}));
    texto(ctx, [{t: d.propuestaValor.antes + ' '}, {t: d.propuestaValor.enfasis, em: true}], 150, 176, {
      ancho: W - 300, tam: 40, familia: SERIF, peso: 500, color: '#fdfbf3', emColor: C.gold2, alinear: 'center', lh: 1.4, t, inicio: 0.4, paso: 0.2,
    });
    const items = d.beneficios;
    const gap = 14;
    const anchos = items.map(b => medir(ctx, b.titulo, {tam: 17, peso: 700}) + 74);
    let x = (W - (anchos.reduce((a, b) => a + b, 0) + gap * (items.length - 1))) / 2;
    items.forEach((b, i) => {
      const bx = x;
      aparecer(ctx, t, 2.2 + i * 0.2, () => {
        rect(ctx, bx, 476, anchos[i], 54, 27, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.22)', 1);
        icono(ctx, b.icono, bx + 28, 503, 16, {fondo: C.gold, color: C.deep, tam: 15});
        texto(ctx, b.titulo, bx + 54, 492, {tam: 17, peso: 700, color: C.cream, ancho: 400});
      });
      x += anchos[i] + gap;
    });
    credito(ctx, 'roatan', W - 28, 24);
  }},

  pasos: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Cómo funciona', W / 2, 108, {alinear: 'center', num: '02'}));
    texto(ctx, [{t: 'Tres pasos '}, {t: 'para tu escapada.', em: true}], X0, 140, {
      tam: 52, familia: SERIF, peso: 600, alinear: 'center', emColor: C.terracota, t, inicio: 0.3,
    });
    const centros = [X0 + 184, W / 2, W - X0 - 184];
    const pLinea = suave(avance(t, 1.0, 2.2));
    ctx.save();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = 'rgba(168,112,63,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centros[0], 330);
    ctx.lineTo(centros[0] + (centros[2] - centros[0]) * pLinea, 330);
    ctx.stroke();
    ctx.restore();
    d.pasos.forEach((p, i) => aparecer(ctx, t, 0.9 + i * 0.6, () => {
      const cx = centros[i];
      ctx.beginPath();
      ctx.arc(cx, 330, 48, 0, Math.PI * 2);
      ctx.fillStyle = C.deep;
      ctx.fill();
      texto(ctx, p.n, cx - 48, 308, {ancho: 96, tam: 30, familia: SERIF, peso: 700, color: C.gold2, alinear: 'center', lh: 1.45});
      texto(ctx, p.titulo, cx - 170, 404, {ancho: 340, tam: 30, familia: SERIF, peso: 700, alinear: 'center'});
      texto(ctx, p.texto, cx - 160, 456, {ancho: 320, tam: 18, color: C.muted, alinear: 'center', lh: 1.55});
    }, {dy: 26}));
  }},

  identidad: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Identidad visual', X0, 92, {num: '03'}));
    texto(ctx, [{t: 'Una marca '}, {t: 'con raíces hondureñas.', em: true}], X0, 122, {
      ancho: 1000, tam: 46, familia: SERIF, peso: 600, emColor: C.terracota, t, inicio: 0.3,
    });
    aparecer(ctx, t, 0.8, () => {
      tarjeta(ctx, X0, 218, 400, 400, {relleno: C.deep, borde: null});
      sol(ctx, X0 + 82, 300, 40, {color: C.gold2, giro: t * 0.15});
      marcaTexto(ctx, X0 + 140, 320, 60, {claro: true});
      rect(ctx, X0 + 36, 384, 328, 1, 0, 'rgba(255,255,255,.15)');
      texto(ctx, 'Aa', X0 + 36, 410, {tam: 44, familia: SERIF, peso: 700, color: C.gold2});
      texto(ctx, 'Playfair Display · titulares', X0 + 116, 424, {tam: 17, color: C.claro, ancho: 260});
      texto(ctx, 'Aa', X0 + 36, 486, {tam: 44, familia: SANS, peso: 700, color: C.gold2});
      texto(ctx, 'DM Sans · textos e interfaz', X0 + 116, 500, {tam: 17, color: C.claro, ancho: 260});
      texto(ctx, 'Sello ✺ inspirado en el sol y el patrimonio maya.', X0 + 36, 566, {tam: 14, color: 'rgba(238,242,232,.6)', ancho: 330});
    }, {dy: 30});
    const x0 = X0 + 432;
    const w = (ANCHO - 432 - 4 * 14) / 5;
    d.paleta.forEach((c, i) => aparecer(ctx, t, 1.2 + i * 0.18, () => {
      const x = x0 + i * (w + 14);
      tarjeta(ctx, x, 218, w, 236, {r: 16});
      rect(ctx, x + 8, 226, w - 16, 136, 11, c.hex, c.hex === '#EFE8DA' ? C.line : null, 1);
      texto(ctx, c.nombre, x + 14, 374, {ancho: w - 20, tam: 15, peso: 700, lh: 1.25});
      texto(ctx, c.hex, x + 14, 418, {ancho: w - 20, tam: 13, color: C.muted});
    }, {dy: 24}));
    aparecer(ctx, t, 2.4, () => {
      tarjeta(ctx, x0, 474, ANCHO - 432, 144, {r: 16, relleno: C.sand, borde: null, sombra: false});
      texto(ctx, 'Tono de voz', x0 + 28, 494, {tam: 13, peso: 700, color: C.clay, espaciado: 2});
      const tw = (ANCHO - 432 - 56) / 3;
      d.tono.forEach((v, i) => {
        texto(ctx, v.rasgo, x0 + 28 + i * tw, 522, {tam: 23, familia: SERIF, peso: 700, ancho: tw - 16});
        texto(ctx, v.decimos, x0 + 28 + i * tw, 560, {tam: 15, familia: SERIF, estilo: 'italic', peso: 500, color: C.muted, ancho: tw - 20, lh: 1.4});
      });
    }, {dy: 20});
  }},

  segmento: {oscuro: true, dibujar(ctx, t) {
    fondoOscuro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Mercado objetivo', X0, 92, {color: C.gold2, num: '04'}));
    texto(ctx, [{t: 'Turistas nacionales '}, {t: 'de 20 a 40 años.', em: true}], X0, 122, {
      ancho: 1000, tam: 48, familia: SERIF, peso: 600, color: C.cream, emColor: C.gold2, t, inicio: 0.3,
    });
    texto(ctx, d.segmento.texto, X0, 196, {ancho: 820, tam: 20, color: C.suave, lh: 1.5, t, inicio: 0.8});
    const w = (ANCHO - 3 * 18) / 4;
    d.segmento.datos.forEach((dato, i) => aparecer(ctx, t, 1.3 + i * 0.15, () => {
      const x = X0 + i * (w + 18);
      rect(ctx, x, 286, w, 104, 16, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.14)', 1);
      texto(ctx, dato.k, x + 22, 304, {tam: 12, peso: 700, color: C.gold2, espaciado: 2});
      texto(ctx, dato.v, x + 22, 330, {ancho: w - 40, tam: 19, familia: SERIF, peso: 600, color: C.cream, lh: 1.3});
    }, {dy: 20}));
    aparecer(ctx, t, 2.2, () => texto(ctx, 'Lo que necesitan', X0, 420, {tam: 13, peso: 700, color: C.gold2, espaciado: 2.4}));
    d.necesidades.forEach((n, i) => aparecer(ctx, t, 2.4 + i * 0.2, () => {
      const x = X0 + i * (w + 18);
      rect(ctx, x, 444, w, 172, 16, 'rgba(228,186,115,.1)', null);
      icono(ctx, n.icono, x + 40, 482, 18, {fondo: C.gold, color: C.deep, tam: 16});
      texto(ctx, n.titulo, x + 22, 510, {ancho: w - 44, tam: 19, familia: SERIF, peso: 700, color: C.cream});
      texto(ctx, n.texto, x + 22, 544, {ancho: w - 44, tam: 15, color: C.suave, lh: 1.45});
    }, {dy: 20}));
    aparecer(ctx, t, 3.4, () => nota(ctx, 'Segmento propuesto como hipótesis de trabajo, por validar con usuarios.  * Rango orientativo según el catálogo.', X0, 632, {color: 'rgba(238,242,232,.6)'}));
  }},

  perfiles: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Perfiles de usuario', X0, 92, {num: '04'}));
    texto(ctx, [{t: 'Para quién '}, {t: 'diseñamos.', em: true}], X0, 122, {
      ancho: 900, tam: 46, familia: SERIF, peso: 600, emColor: C.terracota, t, inicio: 0.3,
    });
    const w = (ANCHO - 24) / 2;
    d.perfiles.forEach((p, i) => aparecer(ctx, t, 0.8 + i * 0.4, () => {
      const x = X0 + i * (w + 24);
      tarjeta(ctx, x, 206, w, 408);
      ctx.beginPath();
      ctx.arc(x + 66, 268, 36, 0, Math.PI * 2);
      ctx.fillStyle = i ? C.terracota : C.deep;
      ctx.fill();
      texto(ctx, p.iniciales, x + 30, 250, {ancho: 72, tam: 24, familia: SERIF, peso: 700, color: C.gold2, alinear: 'center', lh: 1.5});
      texto(ctx, `${p.nombre}, ${p.edad}`, x + 120, 236, {tam: 28, familia: SERIF, peso: 700, ancho: w - 150});
      texto(ctx, `${p.ciudad} · ${p.rol}`, x + 120, 276, {tam: 16, color: C.muted, ancho: w - 150});
      const alto = texto(ctx, `«${p.cita}»`, x + 36, 330, {ancho: w - 72, tam: 20, familia: SERIF, estilo: 'italic', peso: 500, color: C.ink, lh: 1.45});
      let y = 330 + alto + 18;
      for (const [k, v] of [['Busca', p.busca], ['Le frena', p.frena], ['TourIA le ayuda', p.ayuda]]) {
        texto(ctx, k, x + 36, y, {tam: 12, peso: 700, color: C.clay, espaciado: 1.8, ancho: 140});
        const h = texto(ctx, v, x + 176, y - 3, {ancho: w - 212, tam: 15.5, color: C.ink, lh: 1.4});
        y += Math.max(h, 22) + 12;
      }
    }, {dy: 30}));
    aparecer(ctx, t, 2.2, () => nota(ctx, 'Perfiles ilustrativos construidos por el equipo; no provienen de entrevistas reales.', X0, 630));
  }},

  posicionamiento: {oscuro: true, dibujar(ctx, t) {
    fondoOscuro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Posicionamiento', X0, 92, {color: C.gold2, num: '05'}));
    aparecer(ctx, t, 0.3, () => texto(ctx, '“', X0 - 10, 100, {tam: 120, familia: SERIF, peso: 700, color: 'rgba(228,186,115,.35)'}), {dy: 0});
    const segs = d.posicionamiento.map(p => ({t: p.texto, em: p.enfasis}));
    texto(ctx, segs, X0 + 40, 150, {
      ancho: ANCHO - 80, tam: 29, familia: SERIF, peso: 500, color: '#f9f6ea', emColor: C.gold2, lh: 1.5, t, inicio: 0.5, paso: 0.22,
    });
    const w = (ANCHO - 3 * 18) / 4;
    d.pilares.forEach((p, i) => aparecer(ctx, t, 3.2 + i * 0.2, () => {
      const x = X0 + i * (w + 18);
      rect(ctx, x, 476, w, 128, 16, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.14)', 1);
      icono(ctx, p.icono, x + 42, 516, 20, {fondo: C.gold, color: C.deep, tam: 17});
      texto(ctx, p.titulo, x + 76, 500, {ancho: w - 92, tam: 21, familia: SERIF, peso: 700, color: C.cream});
      texto(ctx, p.texto, x + 24, 552, {ancho: w - 48, tam: 15, color: C.suave, lh: 1.4});
    }, {dy: 20}));
  }},

  diferenciacion: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Diferenciación', X0, 92, {num: '05'}));
    texto(ctx, [{t: 'Lo que '}, {t: 'nos distingue.', em: true}], X0, 122, {
      ancho: 900, tam: 46, familia: SERIF, peso: 600, emColor: C.terracota, t, inicio: 0.3,
    });
    const columnas = ['TourIA', ...d.alternativas];
    const xCrit = X0;
    const wCrit = 420;
    const wCol = (ANCHO - wCrit) / columnas.length;
    const yCab = 206;
    const hFila = 58;
    aparecer(ctx, t, 0.7, () => {
      tarjeta(ctx, xCrit + wCrit + 6, yCab - 8, wCol - 12, 60 + hFila * d.comparacion.length + 8, {relleno: C.deep, borde: null, r: 16});
      columnas.forEach((c, i) => texto(ctx, c, xCrit + wCrit + i * wCol + 8, yCab + 6, {
        ancho: wCol - 16, tam: i ? 15 : 19, familia: i ? SANS : SERIF, peso: 700, alinear: 'center', color: i ? C.muted : C.gold2, lh: 1.3,
      }));
    }, {dy: 0});
    d.comparacion.forEach((fila, r) => aparecer(ctx, t, 1.0 + r * 0.22, () => {
      const y = yCab + 60 + r * hFila;
      rect(ctx, xCrit, y + hFila - 1, wCrit + 6, 1, 0, C.line);
      rect(ctx, xCrit + wCrit + wCol - 6, y + hFila - 1, ANCHO - wCrit - wCol + 6, 1, 0, C.line);
      if (r < d.comparacion.length - 1) rect(ctx, xCrit + wCrit + 24, y + hFila - 1, wCol - 48, 1, 0, 'rgba(255,255,255,.1)');
      texto(ctx, fila.criterio, xCrit, y + hFila / 2 - 11, {ancho: wCrit - 24, tam: 17, color: C.ink, lh: 1.3});
      ['si', ...fila.valores].forEach((v, i) => marcaComparacion(ctx, v, xCrit + wCrit + i * wCol + wCol / 2, y + hFila / 2, i === 0));
    }, {dy: 10, dx: -10}));
    aparecer(ctx, t, 2.6, () => {
      const y = 642;
      marcaComparacion(ctx, 'si', X0 + 10, y + 10, false);
      texto(ctx, 'Sí', X0 + 26, y, {tam: 14, color: C.muted});
      marcaComparacion(ctx, 'parcial', X0 + 70, y + 10, false);
      texto(ctx, 'Parcial', X0 + 86, y, {tam: 14, color: C.muted});
      marcaComparacion(ctx, 'no', X0 + 160, y + 10, false);
      texto(ctx, 'No', X0 + 176, y, {tam: 14, color: C.muted});
      nota(ctx, 'Comparación cualitativa elaborada por el equipo; no es un estudio de mercado.', X0 + 230, y, {ancho: 800});
    });
  }},

  mensajes: {oscuro: true, dibujar(ctx, t) {
    fondoOscuro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Mensajes clave', X0, 92, {color: C.gold2, num: '06'}));
    texto(ctx, [{t: 'Tres mensajes, '}, {t: 'un mismo hilo.', em: true}], X0, 122, {
      ancho: 900, tam: 46, familia: SERIF, peso: 600, color: C.cream, emColor: C.gold2, t, inicio: 0.3,
    });
    const gap = 28;
    const w = (ANCHO - 2 * gap) / 3;
    d.mensajes.forEach((m, i) => aparecer(ctx, t, 0.9 + i * 0.45, () => {
      const x = X0 + i * (w + gap);
      rect(ctx, x, 216, w, 384, 20, i === 0 ? 'rgba(228,186,115,.14)' : 'rgba(255,255,255,.06)', 'rgba(255,255,255,.14)', 1);
      texto(ctx, m.tipo, x + 30, 244, {tam: 12, peso: 700, color: C.gold2, espaciado: 2.2, ancho: w - 60});
      texto(ctx, `«${m.texto}»`, x + 30, 278, {ancho: w - 60, tam: 26, familia: SERIF, peso: 600, color: C.cream, lh: 1.3});
      texto(ctx, m.objetivo, x + 30, 404, {ancho: w - 60, tam: 16, color: C.suave, lh: 1.5});
      etiqueta(ctx, m.etapa, x + 30, 488, {fondo: 'rgba(255,255,255,.1)', color: C.claro, tam: 11});
      boton(ctx, `${m.cta} →`, x + 30, 530, {tam: 15, alto: 44});
      if (i < 2) {
        ctx.save();
        ctx.strokeStyle = C.gold2;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const ax = x + w + gap / 2;
        ctx.moveTo(ax - 6, 398);
        ctx.lineTo(ax + 4, 408);
        ctx.lineTo(ax - 6, 418);
        ctx.stroke();
        ctx.restore();
      }
    }, {dy: 30}));
  }},

  canales: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Canales de promoción', X0, 84, {num: '06'}));
    texto(ctx, [{t: 'Donde nuestro público '}, {t: 'ya está.', em: true}], X0, 110, {
      ancho: 1000, tam: 44, familia: SERIF, peso: 600, emColor: C.terracota, t, inicio: 0.3,
    });
    texto(ctx, [{t: 'Criterio: '}, {t: d.criterioCanales}], X0, 176, {ancho: 980, tam: 17, color: C.muted, lh: 1.45, t, inicio: 0.6});
    const gap = 20;
    const w = (ANCHO - 2 * gap) / 3;
    d.canales.forEach((c, i) => aparecer(ctx, t, 1.0 + i * 0.22, () => {
      const x = X0 + (i % 3) * (w + gap);
      const y = 236 + Math.floor(i / 3) * 214;
      tarjeta(ctx, x, y, w, 196, {r: 16, relleno: i === 5 ? C.deep : '#fff', borde: i === 5 ? null : C.line});
      const oscura = i === 5;
      icono(ctx, c.icono, x + 42, y + 42, 22, {fondo: oscura ? C.gold : C.sand, color: oscura ? C.deep : C.clay, tam: 19});
      texto(ctx, c.nombre, x + 76, y + 20, {ancho: w - 96, tam: 21, familia: SERIF, peso: 700, color: oscura ? C.cream : C.ink});
      texto(ctx, c.rol, x + 76, y + 50, {ancho: w - 96, tam: 11.5, peso: 700, color: oscura ? C.gold2 : C.clay, espaciado: 1.6});
      texto(ctx, c.justificacion, x + 24, y + 84, {ancho: w - 48, tam: 14.5, color: oscura ? C.suave : C.muted, lh: 1.45});
    }, {dy: 24}));
  }},

  plan: {oscuro: false, dibujar(ctx, t) {
    fondoClaro(ctx, t, C.sand);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Plan de acción', X0, 92, {num: '07'}));
    texto(ctx, [{t: 'Cuatro semanas '}, {t: 'de lanzamiento.', em: true}], X0, 122, {
      ancho: 1000, tam: 46, familia: SERIF, peso: 600, emColor: C.terracota, t, inicio: 0.3,
    });
    const gap = 18;
    const w = (ANCHO - 3 * gap) / 4;
    const pLinea = suave(avance(t, 0.8, 2.4));
    rect(ctx, X0 + 24, 228, (ANCHO - 48) * pLinea, 3, 2, C.terracota);
    d.planContenidos.forEach((s, i) => aparecer(ctx, t, 0.9 + i * 0.4, () => {
      const x = X0 + i * (w + gap);
      ctx.beginPath();
      ctx.arc(x + 24, 229, 9, 0, Math.PI * 2);
      ctx.fillStyle = C.terracota;
      ctx.fill();
      tarjeta(ctx, x, 256, w, 360, {r: 16, relleno: C.paper});
      texto(ctx, s.semana, x + 24, 278, {tam: 12, peso: 700, color: C.clay, espaciado: 2});
      texto(ctx, s.tema, x + 24, 302, {tam: 32, familia: SERIF, peso: 700});
      s.piezas.forEach((p, j) => {
        const y = 368 + j * 120;
        rect(ctx, x + 24, y, w - 48, 1, 0, C.line);
        etiqueta(ctx, p.formato, x + 24, y + 16, {tam: 10.5, alto: 24});
        const alto = texto(ctx, p.titulo, x + 24, y + 50, {ancho: w - 48, tam: 16.5, peso: 700, lh: 1.3});
        texto(ctx, p.canal, x + 24, y + 54 + alto, {ancho: w - 48, tam: 13.5, color: C.muted, lh: 1.3});
      });
    }, {dy: 30}));
    aparecer(ctx, t, 2.8, () => nota(ctx, 'Plan propuesto para el lanzamiento del prototipo; aún no se ha ejecutado.', X0, 634));
  }},

  embudo: {oscuro: true, dibujar(ctx, t) {
    fondoOscuro(ctx, t);
    aparecer(ctx, t, 0.1, () => antetitulo(ctx, 'Embudo y métricas', X0, 84, {color: C.gold2, num: '07'}));
    texto(ctx, [{t: 'Del primer vistazo '}, {t: 'a la primera recomendación.', em: true}], X0, 110, {
      ancho: 1100, tam: 42, familia: SERIF, peso: 600, color: C.cream, emColor: C.gold2, t, inicio: 0.3,
    });
    const anchos = [1104, 1064, 1024, 984, 944];
    d.embudo.forEach((e, i) => aparecer(ctx, t, 0.9 + i * 0.35, () => {
      const w = anchos[i];
      const x = (W - w) / 2;
      const y = 196 + i * 86;
      const principal = Boolean(e.principal);
      rect(ctx, x, y, w, 74, 37, principal ? C.gold : 'rgba(255,255,255,.07)', principal ? null : 'rgba(255,255,255,.14)', 1);
      const tinta = principal ? C.deep : C.cream;
      texto(ctx, String(i + 1).padStart(2, '0'), x + 30, y + 22, {tam: 15, peso: 700, color: principal ? C.forest : C.gold2});
      texto(ctx, e.etapa, x + 70, y + 16, {tam: 27, familia: SERIF, peso: 700, color: tinta});
      texto(ctx, e.accion, x + 240, y + 14, {tam: 17, peso: 700, color: tinta, ancho: w - 560});
      texto(ctx, e.donde, x + 240, y + 40, {tam: 14, color: principal ? 'rgba(16,60,50,.75)' : C.suave, ancho: w - 560});
      texto(ctx, principal ? 'Métrica principal' : 'Métrica', x + w - 300, y + 14, {tam: 11, peso: 700, color: principal ? C.forest : C.gold2, espaciado: 1.6, ancho: 260});
      texto(ctx, e.metrica, x + w - 300, y + 36, {tam: 17, familia: SERIF, peso: 700, color: tinta, ancho: 270});
    }, {dy: 18}));
  }},

  cierre: {oscuro: true, pie: false, dibujar(ctx, t, dur) {
    fondoFoto(ctx, 'pico', t, dur + 1, {zoom: [1.1, 1.0], oscurecer: 0.66});
    aparecer(ctx, t, 0.2, p => sol(ctx, W / 2, 170, 52 * (0.6 + 0.4 * p), {color: C.gold2, giro: t * 0.18}), {dy: 0});
    texto(ctx, [{t: 'Descubre Honduras '}, {t: 'a tu manera.', em: true}], 0, 248, {
      ancho: W, tam: 64, familia: SERIF, peso: 600, color: C.cream, emColor: C.gold2, alinear: 'center', t, inicio: 0.6,
    });
    texto(ctx, 'Planea tu escapada en el portal TourIA o escríbenos en el formulario de contacto.', 160, 360, {
      ancho: W - 320, tam: 22, color: C.suave, alinear: 'center', lh: 1.5, t, inicio: 1.2,
    });
    aparecer(ctx, t, 1.8, () => boton(ctx, 'Planear mi aventura  ↗', W / 2, 446, {centrado: true, tam: 19, alto: 58}));
    aparecer(ctx, t, 2.4, () => {
      nota(ctx, 'Prototipo académico · CEUTEC CCC504 · Costos orientativos y ocupación del piloto IoT simulada.', 0, 584, {color: 'rgba(238,242,232,.75)', ancho: W, alinear: 'center'});
      nota(ctx, 'Fotografías de Wikimedia Commons con licencias CC BY, CC BY-SA y dominio público; autores en /creditos-fotografias.', 0, 610, {color: 'rgba(238,242,232,.6)', ancho: W, alinear: 'center'});
    });
    credito(ctx, 'pico', W - 28, H - 46);
  }},
};

function marcaComparacion(ctx, valor, x, y, destacado) {
  ctx.save();
  if (valor === 'si') {
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = destacado ? C.gold2 : C.forest;
    ctx.fill();
    ctx.strokeStyle = destacado ? C.deep : '#fff';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 5, y);
    ctx.lineTo(x - 1, y + 4);
    ctx.lineTo(x + 5, y - 4);
    ctx.stroke();
  } else if (valor === 'parcial') {
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.strokeStyle = C.terracota;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 10, Math.PI / 2, -Math.PI / 2);
    ctx.fillStyle = C.terracota;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(86,103,93,.55)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 7, y);
    ctx.lineTo(x + 7, y);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Fotograma completo ----------

function pintarEscena(ctx, escena, t) {
  const def = escenasDibujo[escena.id];
  def.dibujar(ctx, t, escena.duracion);
  if (def.pie !== false) pie(ctx, escena, def.oscuro);
}

export function dibujar(ctx, tGlobal) {
  const t = limitar(tGlobal, 0, duracionTotal - 1e-6);
  let i = linea.findIndex(e => t < e.inicio + e.duracion);
  if (i < 0) i = linea.length - 1;
  const escena = linea[i];
  const local = t - escena.inicio;
  ctx.save();
  ctx.globalAlpha = 1;
  if (i > 0 && local < video.transicion) {
    const anterior = linea[i - 1];
    pintarEscena(ctx, anterior, anterior.duracion + local);
    ctx.globalAlpha = suave(local / video.transicion);
  }
  pintarEscena(ctx, escena, local);
  ctx.restore();
  // Barra de progreso común a todo el video.
  ctx.fillStyle = 'rgba(215,166,99,.28)';
  ctx.fillRect(0, H - 4, W, 4);
  ctx.fillStyle = C.gold;
  ctx.fillRect(0, H - 4, W * (t / duracionTotal), 4);
}

export {duracionTotal, W as ancho, H as alto};
