import { useState, type FormEvent } from 'react'
import { enviarContacto } from '../data/contactosService'

function Contacto() {
  const [mensaje, setMensaje] = useState('')
  const [correcto, setCorrecto] = useState(false)
  const [enviando, setEnviando] = useState(false)

  async function enviarConsulta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const nombre = String(formData.get('name') ?? '').trim()
    const correo = String(formData.get('email') ?? '').trim()
    const telefono = String(formData.get('phone') ?? '').trim()
    const comentario = String(formData.get('comment') ?? '').trim()

    setCorrecto(false)
    if (nombre.length < 3 || nombre.length > 100) {
      setMensaje('El nombre debe tener entre 3 y 100 caracteres.')
      return
    }
    if (correo.length > 100) {
      setMensaje('El correo no puede superar los 100 caracteres.')
      return
    }
    if (telefono.length > 30 || (telefono && !/^[+0-9\s()-]{8,30}$/.test(telefono))) {
      setMensaje('Ingresa un teléfono válido de hasta 30 caracteres.')
      return
    }
    if (!comentario || comentario.length > 2000) {
      setMensaje('El mensaje es obligatorio y debe tener máximo 2000 caracteres.')
      return
    }

    setMensaje('')
    setEnviando(true)
    try {
      await enviarContacto({
        nombre,
        email: correo,
        telefono,
        mensaje: comentario,
      })
      form.reset()
      setCorrecto(true)
      setMensaje('Tu consulta fue enviada correctamente. Nuestro equipo te responderá.')
    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo enviar la consulta. Intenta nuevamente.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">Contacto</p>
        <h1>Estamos para ayudarte.</h1>
        <p>
          Déjanos tu consulta y te responderemos con información sobre formatos,
          despacho y cobertura.
        </p>
      </section>
      <section className="content-grid">
        <form className="form-card" onSubmit={(event) => void enviarConsulta(event)}>
          <label htmlFor="contact-name">Nombre *</label>
          <input
            autoComplete="name"
            id="contact-name"
            name="name"
            maxLength={100}
            minLength={3}
            required
          />
          <label htmlFor="contact-email">Correo electrónico *</label>
          <input
            autoComplete="email"
            id="contact-email"
            name="email"
            type="email"
            maxLength={100}
            required
          />
          <label htmlFor="contact-phone">Teléfono</label>
          <input
            autoComplete="tel"
            id="contact-phone"
            maxLength={30}
            name="phone"
            type="tel"
            placeholder="+56912345678"
          />
          <label htmlFor="contact-comment">Comentario o mensaje *</label>
          <textarea
            id="contact-comment"
            name="comment"
            maxLength={2000}
            minLength={1}
            required
          />
          <button className="button button-primary" disabled={enviando} type="submit">
            {enviando ? 'Enviando…' : 'Enviar consulta'}
          </button>
          <p
            className={`form-message ${correcto ? 'success' : 'error'}`}
            aria-live="polite"
            role={correcto ? 'status' : 'alert'}
          >
            {mensaje}
          </p>
        </form>
        <aside className="form-card">
          <p className="eyebrow">Atención</p>
          <h2>Una respuesta clara, sin vueltas.</h2>
          <p>
            Cuéntanos qué necesitas y nuestro equipo te orientará sobre el
            producto más adecuado.
          </p>
          <p>
            <strong>Retiro en local:</strong> lunes a sábado, 09:00 a 19:00.
          </p>
          <p>
            <strong>Entrega a domicilio:</strong> lunes a sábado, 09:00 a 19:00;
            domingos y festivos, 10:00 a 16:00.
          </p>
          <p>
            <strong>Teléfono:</strong>{' '}
            <a href="tel:+56912345678">+56912345678</a>
          </p>
          <p className="text-secondary small mt-3">
            Tu consulta se registra para que nuestro equipo pueda responderte.
          </p>
        </aside>
      </section>
    </>
  )
}

export default Contacto
