import React, {useRef, useState} from 'react';
import SectionHeading from './SectionHeading.jsx';
import {enviarSolicitud} from '../../lib/contact.mjs';
import {limitesContacto, perfilesContacto} from '../../lib/contact-input.mjs';
import {accesosContacto} from '../../data/proposal.mjs';

const vacio = {nombre: '', correo: '', perfil: 'viajero', mensaje: '', consentimiento: false, sitio_web: ''};

function FieldError({id, children}) {
  return children ? <p className="pFieldError" id={id}>{children}</p> : null;
}

export default function ContactSection() {
  const [datos, setDatos] = useState(vacio);
  const [estado, setEstado] = useState('editando');
  const [error, setError] = useState({mensaje: '', campo: null});
  const [registro, setRegistro] = useState(null);
  const formRef = useRef(null);

  const cambiar = campo => e => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setDatos(d => ({...d, [campo]: value}));
    if (error.campo === campo) setError({mensaje: '', campo: null});
  };

  async function enviar(e) {
    e.preventDefault();
    setEstado('enviando');
    setError({mensaje: '', campo: null});
    try {
      const respuesta = await enviarSolicitud(datos);
      setRegistro({nombre: datos.nombre.trim().split(/\s+/)[0], id: respuesta.id || null});
      setEstado('enviado');
      setDatos(vacio);
    } catch (err) {
      setEstado('editando');
      setError({mensaje: err.message, campo: err.campo || null});
      if (err.campo) requestAnimationFrame(() => formRef.current?.querySelector(`[name="${err.campo}"]`)?.focus());
    }
  }

  const invalido = campo => error.campo === campo || undefined;
  const describe = (campo, ...otros) => [error.campo === campo ? `contacto-error-${campo}` : null, ...otros].filter(Boolean).join(' ') || undefined;

  return <section className="pSection pSection--sand" id="contacto" aria-labelledby="contacto-titulo">
    <div className="pWrap pContactGrid">
      <div className="pContactIntro">
        <SectionHeading numero="07" eyebrow="Contacto" id="contacto-titulo"
          titulo={<>¿Quieres saber más de <em>TourIA?</em></>}
          texto="Solicita información, propón una alianza o coordina una demostración. Tu solicitud queda registrada para que el equipo pueda responderte."/>
        <ul className="pContactLinks" aria-label="Otras formas de conocer TourIA">{accesosContacto.map(a => <li key={a.href}>
          <a href={a.href}><span aria-hidden="true">{a.icono}</span><span><b>{a.titulo}</b><small>{a.texto}</small></span><span aria-hidden="true">↗</span></a>
        </li>)}</ul>
        <p className="pContactProject">Proyecto integrador académico · CEUTEC · CCC504 Tecnologías Emergentes</p>
      </div>

      <div className="pFormCard">
        {estado === 'enviado' ? <div className="pFormSuccess" role="status">
          <span className="pFormSuccessIcon" aria-hidden="true">✓</span>
          <h3>¡Gracias{registro?.nombre ? `, ${registro.nombre}` : ''}!</h3>
          <p>Recibimos tu solicitud de información{registro?.id ? <> con el número de registro <b>#{registro.id}</b></> : null}.
            El equipo de TourIA la revisará para responderte por correo.</p>
          <div className="pFormSuccessActions">
            <a className="pBtn pBtn--forest" href="/#planificador">Mientras tanto, planear mi aventura <span aria-hidden="true">↗</span></a>
            <button type="button" className="pBtn pBtn--outline" onClick={() => setEstado('editando')}>Enviar otra solicitud</button>
          </div>
        </div> : <form ref={formRef} onSubmit={enviar} noValidate aria-describedby="contacto-ayuda">
          <h3>Solicitar información</h3>
          <p className="pFormHelp" id="contacto-ayuda">Todos los campos son obligatorios.</p>

          <div className="pFormRow">
            <label>Nombre
              <input name="nombre" autoComplete="name" value={datos.nombre} onChange={cambiar('nombre')}
                maxLength={limitesContacto.nombreMaximo} aria-invalid={invalido('nombre')} aria-describedby={describe('nombre')}
                placeholder="Tu nombre"/>
            </label>
            <label>Correo electrónico
              <input name="correo" type="email" autoComplete="email" inputMode="email" value={datos.correo} onChange={cambiar('correo')}
                maxLength={limitesContacto.correoMaximo} aria-invalid={invalido('correo')} aria-describedby={describe('correo')}
                placeholder="nombre@correo.com"/>
            </label>
          </div>
          <FieldError id="contacto-error-nombre">{error.campo === 'nombre' && error.mensaje}</FieldError>
          <FieldError id="contacto-error-correo">{error.campo === 'correo' && error.mensaje}</FieldError>

          <fieldset className="pChoices" aria-describedby={describe('perfil')}>
            <legend>Me interesa TourIA como</legend>
            <div>{Object.entries(perfilesContacto).map(([valor, etiqueta]) => <label key={valor}
              className={datos.perfil === valor ? 'is-on' : undefined}>
              <input type="radio" name="perfil" value={valor} checked={datos.perfil === valor} onChange={cambiar('perfil')}/>
              {etiqueta}
            </label>)}</div>
          </fieldset>
          <FieldError id="contacto-error-perfil">{error.campo === 'perfil' && error.mensaje}</FieldError>

          <label>Mensaje
            <textarea name="mensaje" rows="5" value={datos.mensaje} onChange={cambiar('mensaje')}
              maxLength={limitesContacto.mensajeMaximo} aria-invalid={invalido('mensaje')}
              aria-describedby={describe('mensaje', 'contacto-contador')}
              placeholder="Cuéntanos qué te gustaría saber o cómo te gustaría colaborar."/>
          </label>
          <p className="pCounter" id="contacto-contador">{datos.mensaje.length} / {limitesContacto.mensajeMaximo} caracteres</p>
          <FieldError id="contacto-error-mensaje">{error.campo === 'mensaje' && error.mensaje}</FieldError>

          <label className="pTrap" aria-hidden="true">Sitio web
            <input name="sitio_web" tabIndex={-1} autoComplete="off" value={datos.sitio_web} onChange={cambiar('sitio_web')}/>
          </label>

          <label className="pConsent">
            <input type="checkbox" name="consentimiento" checked={datos.consentimiento} onChange={cambiar('consentimiento')}
              aria-invalid={invalido('consentimiento')} aria-describedby={describe('consentimiento')}/>
            <span>Acepto que TourIA guarde mi nombre, correo y mensaje solo para responder esta solicitud académica.
              No se comparten ni se usan para publicidad.</span>
          </label>
          <FieldError id="contacto-error-consentimiento">{error.campo === 'consentimiento' && error.mensaje}</FieldError>

          {error.mensaje && !error.campo && <p className="pFormAlert" role="alert">{error.mensaje}</p>}
          {error.mensaje && error.campo && <p className="pSrOnly" role="alert">{error.mensaje}</p>}

          <button className="pBtn pBtn--gold pSubmit" type="submit" disabled={estado === 'enviando'}>
            {estado === 'enviando' ? 'Enviando solicitud…' : 'Enviar solicitud'} <span aria-hidden="true">↗</span>
          </button>
        </form>}
      </div>
    </div>
  </section>;
}
