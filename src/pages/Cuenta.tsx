import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AUTH_SESSION_CHANGED_EVENT } from '../data/apiClient'
import {
  eliminarProductoDeSeleccionGuardada,
  obtenerHistorialSolicitudes,
  obtenerSeleccionGuardada,
  vaciarSeleccionGuardada,
  type EstadoSolicitud,
  type ItemSeleccionGuardada,
  type SolicitudHistorial,
} from '../data/seleccionesService'
import { getUsuarioActual, type UsuarioActual } from './authDemo'

const etiquetasEstado: Record<EstadoSolicitud, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADA: 'Confirmada',
  CANCELADA: 'Cancelada',
  COMPLETADA: 'Completada',
}

const etiquetasMetodoPago = {
  EFECTIVO: 'Efectivo',
  TRANSFERENCIA: 'Transferencia bancaria',
  TARJETA: 'Tarjeta al coordinar la entrega',
}

function formatearPrecio(precio: number) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(precio)
}

function formatearFecha(fecha: string) {
  const valor = new Date(fecha)
  if (Number.isNaN(valor.getTime())) return fecha

  return new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(valor)
}

function mensajeDeError(error: unknown, predeterminado: string) {
  return error instanceof Error ? error.message : predeterminado
}

interface EstadoSeleccionCuenta {
  emailUsuario: string
  productos: ItemSeleccionGuardada[]
  cargando: boolean
  error: string
  mensaje: string
}

interface EstadoHistorialCuenta {
  emailUsuario: string
  solicitudes: SolicitudHistorial[]
  cargando: boolean
  error: string
}

function Cuenta() {
  const [usuarioActual, setUsuarioActual] = useState<UsuarioActual | null>(
    getUsuarioActual,
  )
  const [estadoSeleccion, setEstadoSeleccion] = useState<EstadoSeleccionCuenta>({
    emailUsuario: '',
    productos: [],
    cargando: true,
    error: '',
    mensaje: '',
  })
  const [estadoHistorial, setEstadoHistorial] =
    useState<EstadoHistorialCuenta>({
      emailUsuario: '',
      solicitudes: [],
      cargando: true,
      error: '',
    })
  const [codigoEliminando, setCodigoEliminando] = useState<string | null>(null)
  const [vaciandoSeleccion, setVaciandoSeleccion] = useState(false)
  const [reintentoSeleccion, setReintentoSeleccion] = useState(0)
  const [reintentoHistorial, setReintentoHistorial] = useState(0)

  const emailUsuario = usuarioActual?.email ?? ''

  useEffect(() => {
    function actualizarUsuario() {
      setUsuarioActual(getUsuarioActual())
    }

    window.addEventListener(AUTH_SESSION_CHANGED_EVENT, actualizarUsuario)
    return () =>
      window.removeEventListener(
        AUTH_SESSION_CHANGED_EVENT,
        actualizarUsuario,
      )
  }, [])

  useEffect(() => {
    let activo = true
    if (!emailUsuario) return
    void obtenerSeleccionGuardada()
      .then((productos) => {
        if (activo) {
          setEstadoSeleccion({
            emailUsuario,
            productos,
            cargando: false,
            error: '',
            mensaje: '',
          })
        }
      })
      .catch((error: unknown) => {
        if (activo) {
          setEstadoSeleccion({
            emailUsuario,
            productos: [],
            cargando: false,
            error: mensajeDeError(
              error,
              'No se pudo cargar la selección guardada.',
            ),
            mensaje: '',
          })
        }
      })

    return () => {
      activo = false
    }
  }, [emailUsuario, reintentoSeleccion])

  useEffect(() => {
    let activo = true
    if (!emailUsuario) return
    void obtenerHistorialSolicitudes()
      .then((solicitudes) => {
        if (activo) {
          setEstadoHistorial({
            emailUsuario,
            solicitudes,
            cargando: false,
            error: '',
          })
        }
      })
      .catch((error: unknown) => {
        if (activo) {
          setEstadoHistorial({
            emailUsuario,
            solicitudes: [],
            cargando: false,
            error: mensajeDeError(
              error,
              'No se pudo cargar el historial de solicitudes.',
            ),
          })
        }
      })

    return () => {
      activo = false
    }
  }, [emailUsuario, reintentoHistorial])

  const seleccionCoincide = estadoSeleccion.emailUsuario === emailUsuario
  const seleccion = seleccionCoincide ? estadoSeleccion.productos : []
  const cargandoSeleccion =
    Boolean(emailUsuario) &&
    (!seleccionCoincide || estadoSeleccion.cargando)
  const errorSeleccion = seleccionCoincide ? estadoSeleccion.error : ''
  const mensajeSeleccion = seleccionCoincide ? estadoSeleccion.mensaje : ''
  const historialCoincide = estadoHistorial.emailUsuario === emailUsuario
  const historial = historialCoincide ? estadoHistorial.solicitudes : []
  const cargandoHistorial =
    Boolean(emailUsuario) &&
    (!historialCoincide || estadoHistorial.cargando)
  const errorHistorial = historialCoincide ? estadoHistorial.error : ''

  function reintentarSeleccion() {
    setEstadoSeleccion({
      emailUsuario,
      productos: [],
      cargando: true,
      error: '',
      mensaje: '',
    })
    setReintentoSeleccion((actual) => actual + 1)
  }

  function reintentarHistorial() {
    setEstadoHistorial({
      emailUsuario,
      solicitudes: [],
      cargando: true,
      error: '',
    })
    setReintentoHistorial((actual) => actual + 1)
  }

  async function quitarProducto(producto: ItemSeleccionGuardada) {
    const emailDeOperacion = emailUsuario
    setEstadoSeleccion((actual) =>
      actual.emailUsuario === emailDeOperacion
        ? { ...actual, error: '', mensaje: '' }
        : actual,
    )
    setCodigoEliminando(producto.codigoProducto)
    try {
      await eliminarProductoDeSeleccionGuardada(producto.codigoProducto)
      setEstadoSeleccion((actual) =>
        actual.emailUsuario === emailDeOperacion
          ? {
              ...actual,
              productos: actual.productos.filter(
                (item) => item.codigoProducto !== producto.codigoProducto,
              ),
              mensaje: `${producto.nombreProducto} se quitó de tu selección guardada.`,
            }
          : actual,
      )
    } catch (error) {
      setEstadoSeleccion((actual) =>
        actual.emailUsuario === emailDeOperacion
          ? {
              ...actual,
              error: mensajeDeError(
                error,
                'No se pudo quitar el producto guardado.',
              ),
            }
          : actual,
      )
    } finally {
      setCodigoEliminando(null)
    }
  }

  async function vaciarSeleccion() {
    const emailDeOperacion = emailUsuario
    setEstadoSeleccion((actual) =>
      actual.emailUsuario === emailDeOperacion
        ? { ...actual, error: '', mensaje: '' }
        : actual,
    )
    setVaciandoSeleccion(true)
    try {
      await vaciarSeleccionGuardada()
      setEstadoSeleccion((actual) =>
        actual.emailUsuario === emailDeOperacion
          ? {
              ...actual,
              productos: [],
              mensaje: 'Se vació tu selección guardada.',
            }
          : actual,
      )
    } catch (error) {
      setEstadoSeleccion((actual) =>
        actual.emailUsuario === emailDeOperacion
          ? {
              ...actual,
              error: mensajeDeError(
                error,
                'No se pudo vaciar la selección guardada.',
              ),
            }
          : actual,
      )
    } finally {
      setVaciandoSeleccion(false)
    }
  }

  if (!usuarioActual) {
    return (
      <section className="account-page">
        <div className="page-heading">
          <p className="eyebrow">Mi cuenta</p>
          <h1>Tu selección guardada y tus solicitudes.</h1>
        </div>
        <section className="form-card empty-state">
          <p role="status">
            Inicia sesión para consultar los productos guardados en tu cuenta y
            el historial de solicitudes.
          </p>
          <Link className="button button-primary" to="/login">
            Iniciar sesión
          </Link>
        </section>
      </section>
    )
  }

  const esAdministrador = usuarioActual.rol === 'Administrador'
  const hayAccionPendiente = codigoEliminando !== null || vaciandoSeleccion

  return (
    <section className="account-page">
      <div className="page-heading">
        <p className="eyebrow">Mi cuenta</p>
        <h1>Tu selección guardada y tus solicitudes.</h1>
        <p className="text-secondary">
          Aquí encuentras los productos guardados en tu cuenta y las solicitudes
          registradas. El carrito temporal del navegador se administra por
          separado.
        </p>
      </div>

      <section aria-labelledby="seleccion-guardada-titulo" className="form-card account-section">
        <div className="account-section-heading">
          <div>
            <p className="eyebrow">Productos guardados</p>
            <h2 id="seleccion-guardada-titulo">Selección guardada en tu cuenta</h2>
          </div>
          {seleccion.length > 0 && (
            <button
              className="button button-danger"
              disabled={hayAccionPendiente}
              onClick={() => void vaciarSeleccion()}
              type="button"
            >
              {vaciandoSeleccion ? 'Vaciando…' : 'Vaciar selección guardada'}
            </button>
          )}
        </div>

        {cargandoSeleccion && (
          <p className="form-message" role="status">
            Cargando selección guardada…
          </p>
        )}
        {errorSeleccion && (
          <div className="form-message error" role="alert">
            <p>{errorSeleccion}</p>
            <button
              className="button button-secondary"
              onClick={reintentarSeleccion}
              type="button"
            >
              Reintentar selección guardada
            </button>
          </div>
        )}
        {mensajeSeleccion && (
          <p className="form-message success" role="status">
            {mensajeSeleccion}
          </p>
        )}
        {!cargandoSeleccion && !errorSeleccion && seleccion.length === 0 && (
          <p className="empty-state">
            Aún no tienes productos guardados. Tu carrito temporal es
            independiente de esta selección.
          </p>
        )}
        {seleccion.length > 0 && (
          <ul className="selection-list account-selection-list">
            {seleccion.map((producto) => (
              <li key={producto.codigoProducto}>
                <span className="account-product-details">
                  <strong>{producto.nombreProducto}</strong>
                  <small>
                    {producto.codigoProducto} · {producto.categoria} ·{' '}
                    {producto.unidad} · Cantidad: {producto.cantidad}
                  </small>
                  <small>
                    Residencial: {formatearPrecio(producto.precioResidencial)} ·
                    Comercial: {formatearPrecio(producto.precioComercial)}
                  </small>
                </span>
                <button
                  aria-label={`Quitar ${producto.nombreProducto} de la selección guardada`}
                  className="button button-secondary"
                  disabled={hayAccionPendiente}
                  onClick={() => void quitarProducto(producto)}
                  type="button"
                >
                  {codigoEliminando === producto.codigoProducto
                    ? 'Quitando…'
                    : 'Quitar'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="historial-titulo" className="form-card account-section">
        <div className="account-section-heading">
          <div>
            <p className="eyebrow">Seguimiento</p>
            <h2 id="historial-titulo">Historial de solicitudes</h2>
          </div>
        </div>

        {cargandoHistorial && (
          <p className="form-message" role="status">
            Cargando historial de solicitudes…
          </p>
        )}
        {errorHistorial && (
          <div className="form-message error" role="alert">
            <p>{errorHistorial}</p>
            <button
              className="button button-secondary"
              onClick={reintentarHistorial}
              type="button"
            >
              Reintentar historial
            </button>
          </div>
        )}
        {!cargandoHistorial && !errorHistorial && historial.length === 0 && (
          <p className="empty-state">
            Aún no hay solicitudes registradas en tu historial.
          </p>
        )}
        {historial.map((solicitud) => (
          <article className="account-request" key={solicitud.id}>
            <div className="account-request-heading">
              <h3>Solicitud #{solicitud.id}</h3>
              <span className="tag">{etiquetasEstado[solicitud.estado]}</span>
            </div>
            <dl className="account-request-details">
              {esAdministrador && (
                <>
                  <dt>Cuenta</dt>
                  <dd>{solicitud.emailUsuario}</dd>
                </>
              )}
              <dt>Fecha</dt>
              <dd>{formatearFecha(solicitud.creadoEn)}</dd>
              <dt>Estado</dt>
              <dd>{etiquetasEstado[solicitud.estado]}</dd>
              <dt>Método de pago</dt>
              <dd>{etiquetasMetodoPago[solicitud.metodoPago]}</dd>
              <dt>Dirección de entrega</dt>
              <dd>{solicitud.direccionEntrega}</dd>
            </dl>
            <h4>Productos</h4>
            <ul className="account-request-items">
              {solicitud.items.map((item) => (
                <li key={item.codigoProducto}>
                  <span>
                    <strong>{item.nombreProducto}</strong>
                    <small>
                      {item.codigoProducto} · Cantidad: {item.cantidad} ·{' '}
                      {formatearPrecio(item.precioUnitario)} c/u
                    </small>
                  </span>
                  <strong>{formatearPrecio(item.subtotal)}</strong>
                </li>
              ))}
            </ul>
            <p className="price">
              Total: {formatearPrecio(solicitud.total)}
            </p>
          </article>
        ))}
      </section>
    </section>
  )
}

export default Cuenta
