// Validación compartida del formulario «Solicitar información» (frontend y API).
// Solo se piden los datos mínimos para responder y se exige consentimiento explícito.

export const perfilesContacto = Object.freeze({
  viajero: 'Viajero o viajera',
  operador: 'Operador o emprendimiento turístico',
  docente: 'Docente o evaluador',
  otro: 'Otro',
});

export const limitesContacto = Object.freeze({
  nombreMinimo: 2,
  nombreMaximo: 80,
  correoMaximo: 160,
  mensajeMinimo: 10,
  mensajeMaximo: 1000,
  cuerpoMaximoBytes: 4096,
});

export class ErrorContacto extends Error {
  constructor(message, campo = null) {
    super(message);
    this.name = 'ErrorContacto';
    this.campo = campo;
  }
}

const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Caracteres de control salvo tabulación y saltos de línea.
const control = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export function validarContacto(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new ErrorContacto('La solicitud debe ser un objeto JSON.');

  const nombre = typeof value.nombre === 'string' ? value.nombre.trim().replace(/\s+/g, ' ') : null;
  if (!nombre || control.test(nombre) || nombre.length < limitesContacto.nombreMinimo || nombre.length > limitesContacto.nombreMaximo)
    throw new ErrorContacto(`Escribe tu nombre (entre ${limitesContacto.nombreMinimo} y ${limitesContacto.nombreMaximo} caracteres).`, 'nombre');

  const correo = typeof value.correo === 'string' ? value.correo.trim().toLowerCase() : null;
  if (!correo || correo.length > limitesContacto.correoMaximo || !correoValido.test(correo))
    throw new ErrorContacto('Escribe un correo electrónico válido, por ejemplo nombre@dominio.com.', 'correo');

  if (typeof value.perfil !== 'string' || !Object.hasOwn(perfilesContacto, value.perfil))
    throw new ErrorContacto('Selecciona cómo te interesa TourIA.', 'perfil');

  const mensaje = typeof value.mensaje === 'string' ? value.mensaje.trim().replace(/\r\n/g, '\n') : null;
  if (!mensaje || control.test(mensaje) || mensaje.length < limitesContacto.mensajeMinimo || mensaje.length > limitesContacto.mensajeMaximo)
    throw new ErrorContacto(`Escribe un mensaje de entre ${limitesContacto.mensajeMinimo} y ${limitesContacto.mensajeMaximo} caracteres.`, 'mensaje');

  if (value.consentimiento !== true)
    throw new ErrorContacto('Para enviar la solicitud debes aceptar el uso de tus datos.', 'consentimiento');

  return {nombre, correo, perfil: value.perfil, mensaje};
}
