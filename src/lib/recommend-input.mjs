import { categorias } from '../data/destinations.mjs';

// Límites y valores que ya utiliza el formulario.
export const limitesPlanificador = Object.freeze({
  presupuestoMaximo: 100000,
  diasMaximos: 30,
  textoMaximo: 1200,
  cuerpoMaximoBytes: 8192,
});

export class ErrorValidacion extends Error {
  constructor(message) {
    super(message);
    this.name = 'ErrorValidacion';
  }
}

export function validarSolicitud(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new ErrorValidacion('La solicitud debe ser un objeto JSON.');
  }

  const interes = value.interes === undefined ? 'Todas' : value.interes;
  const presupuesto = value.presupuesto === undefined ? 2500 : value.presupuesto;
  const dias = value.dias === undefined ? 2 : value.dias;
  const texto = value.texto === undefined ? '' : value.texto;

  if (typeof interes !== 'string' || !categorias.includes(interes)) {
    throw new ErrorValidacion('Selecciona una categoría reconocida: ' + categorias.join(', ') + '.');
  }
  if (typeof presupuesto !== 'number' || !Number.isFinite(presupuesto) ||
      presupuesto < 0 || presupuesto > limitesPlanificador.presupuestoMaximo) {
    throw new ErrorValidacion('El presupuesto debe ser un número finito entre 0 y 100000.');
  }
  if (!Number.isInteger(dias) || dias < 1 || dias > limitesPlanificador.diasMaximos) {
    throw new ErrorValidacion('Los días deben ser un número entero entre 1 y 30.');
  }
  if (typeof texto !== 'string' || texto.length > limitesPlanificador.textoMaximo) {
    throw new ErrorValidacion('El texto debe ser una cadena de hasta 1200 caracteres.');
  }

  // Solo estos campos pueden llegar al motor; no se admiten catálogos del cliente.
  return { interes, presupuesto, dias, texto };
}
