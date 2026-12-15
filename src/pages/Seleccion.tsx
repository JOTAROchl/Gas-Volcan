import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getUsuarioActual, type UsuarioActual } from './authDemo'
import {
  guardarSeleccion,
  registrarSolicitud,
  type MetodoPagoPreferido,
  type SolicitudRegistrada,
} from '../data/seleccionesService'
import type { Producto } from './catalogoProductos'

interface SeleccionProps {
  seleccion: Producto[]
  quitarProducto: (codigo: string) => void
  limpiarSeleccion: () => void
}

const metodosPago: { value: MetodoPagoPreferido; label: string }[] = [
  { value: 'EFECTIVO', label: 'Efectivo' },
  { value: 'TRANSFERENCIA', label: 'Transferencia bancaria' },
  { value: 'TARJETA', label: 'Tarjeta al coordinar la entrega' },
]

function Seleccion({
  seleccion,
  quitarProducto,
  limpiarSeleccion,
}: SeleccionProps) {
  const usuarioActual: UsuarioActual | null = getUsuarioActual()
  const [direccion, setDireccion] = useState(usuarioActual?.direccion ?? '')
  const [metodoPago, setMetodoPago] = useState<MetodoPagoPreferido | ''>('')
  const [cantidades, setCantidades] = useState<Record<string, number>>(() =>
    Object.fromEntries(seleccion.map((producto) => [producto.codigo, 1])),
  )
  const [mensajePedido, setMensajePedido] = useState('')
  const [mensajeGuardado, setMensajeGuardado] = useState('')
  const [pedido, setPedido] = useState<SolicitudRegistrada | null>(null)
  const [pedidoCorrecto, setPedidoCorrecto] = useState(false)
  const [guardadoCorrecto, setGuardadoCorrecto] = useState(false)
  const [enviandoPedido, setEnviandoPedido] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const navigate = useNavigate()

  const total = seleccion.reduce(
    (suma, producto) =>
      suma +
      producto.precioResidencial * (cantidades[producto.codigo] ?? 1),
    0,
  )
  const hayProductosSinStock = seleccion.some(
    (producto) =>
      producto.stock < 1 ||
      (cantidades[producto.codigo] ?? 1) > producto.stock,
  )

  function iniciarSesion() {
    navigate('/login', { state: { from: '/seleccion' } })
  }

  async function enviarSolicitud(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (seleccion.length === 0 || enviandoPedido || guardando) return

    if (!usuarioActual) {
      iniciarSesion()
      return
    }

    if (!metodoPago) {
      setMensajePedido('Selecciona una preferencia de pago para continuar.')
      setPedidoCorrecto(false)
      return
    }

    setEnviandoPedido(true)
    setPedidoCorrecto(false)
    setMensajePedido('')
    try {
      const resultado = await registrarSolicitud({
        metodoPago,
        direccionEntrega: direccion,
        items: seleccion.map((producto) => ({
          codigoProducto: producto.codigo,
          cantidad: cantidades[producto.codigo] ?? 1,
        })),
      })
      setPedido(resultado)
      limpiarSeleccion()
      setPedidoCorrecto(true)
    } catch (error) {
      setMensajePedido(
        error instanceof Error
          ? error.message
          : 'No se pudo registrar la solicitud. Intenta nuevamente.',
      )
    } finally {
      setEnviandoPedido(false)
    }
  }

  async function guardarEnCuenta() {
    if (
      seleccion.length === 0 ||
      !usuarioActual ||
      enviandoPedido ||
      guardando
    ) {
      return
    }

    setGuardando(true)
    setGuardadoCorrecto(false)
    setMensajeGuardado('')
    try {
      const resultado = await guardarSeleccion(seleccion)
      limpiarSeleccion()
      setGuardadoCorrecto(true)
      if (resultado.agregados === 0) {
        setMensajeGuardado(
          'Los productos seleccionados ya estaban guardados en tu cuenta.',
        )
      } else {
        const mensajeAgregados =
          resultado.agregados === 1
            ? 'Se agregó 1 producto nuevo.'
            : `Se agregaron ${resultado.agregados} productos nuevos.`
        const mensajeExistentes =
          resultado.existentes > 0
            ? ` ${resultado.existentes} ya estaban guardados en tu cuenta.`
            : ''
        setMensajeGuardado(
          `Selección guardada en tu cuenta. ${mensajeAgregados}${mensajeExistentes}`,
        )
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la selección. Intenta nuevamente.'
      const productoNoEncontrado = errorMessage.match(
        /^No se encontró el producto (.+)\.$/,
      )
      setMensajeGuardado(
        productoNoEncontrado
          ? `El producto ${productoNoEncontrado[1]} ya no está disponible en el catálogo. Quítalo de tu selección y agrégalo nuevamente desde el catálogo.`
          : errorMessage,
      )
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">Mi selección</p>
        <h1>Revisa lo que necesitas.</h1>
        <p className="text-secondary">
          Este es tu carrito temporal, guardado en este navegador. Es distinto
          de los productos guardados en tu cuenta; puedes administrarlos desde{' '}
          <Link to="/cuenta">Mi cuenta</Link>.
        </p>
      </section>
      {seleccion.length === 0 || (pedidoCorrecto && pedido) ? (
        <section className="form-card empty-state">
          {pedidoCorrecto && pedido ? (
            <>
              <p className="eyebrow">Solicitud recibida</p>
              <h2>Gracias. Registramos tu solicitud.</h2>
              <p>
                Número de solicitud: <strong>#{pedido.id}</strong>
              </p>
              <p>
                Estado: <strong>{pedido.estado}</strong>
              </p>
              <ul className="selection-list">
                {pedido.items.map((item) => (
                  <li key={item.codigoProducto}>
                    <span>
                      <strong>{item.nombreProducto}</strong>
                      <small>
                        {item.cantidad} × $
                        {item.precioUnitario.toLocaleString('es-CL')}
                      </small>
                    </span>
                    <strong>${item.subtotal.toLocaleString('es-CL')}</strong>
                  </li>
                ))}
              </ul>
              <p className="price">
                Total registrado: ${pedido.total.toLocaleString('es-CL')}
              </p>
              <p className="text-secondary">
                Nuestro equipo confirmará disponibilidad, despacho y pago. No
                se realizó ningún cobro en línea.
              </p>
            </>
          ) : (
            <p>Tu selección está vacía.</p>
          )}
          {guardadoCorrecto && (
            <p className="form-message success" role="status">
              {mensajeGuardado}
            </p>
          )}
          <Link className="button button-primary" to="/catalogo">
            Explorar catálogo
          </Link>
        </section>
      ) : (
        <section className="content-grid selection-page">
          <div className="panel">
            <ul className="selection-list">
              {seleccion.map((producto) => (
                <li key={producto.codigo}>
                  <span>
                    <strong>{producto.nombre}</strong>
                    <small>${producto.precioResidencial.toLocaleString('es-CL')}</small>
                  </span>
                  <div className="selection-item-actions">
                    <div className="quantity-control">
                      <button
                        aria-label={`Disminuir cantidad de ${producto.nombre}`}
                        className="button button-secondary"
                        disabled={(cantidades[producto.codigo] ?? 1) <= 1}
                        onClick={() =>
                          setCantidades((actuales) => ({
                            ...actuales,
                            [producto.codigo]:
                              (actuales[producto.codigo] ?? 1) - 1,
                          }))
                        }
                        type="button"
                      >
                        −
                      </button>
                      <span aria-live="polite">
                        {cantidades[producto.codigo] ?? 1}
                      </span>
                      <button
                        aria-label={`Aumentar cantidad de ${producto.nombre}`}
                        className="button button-secondary"
                        disabled={
                          (cantidades[producto.codigo] ?? 1) >= producto.stock
                        }
                        onClick={() =>
                          setCantidades((actuales) => ({
                            ...actuales,
                            [producto.codigo]:
                              (actuales[producto.codigo] ?? 1) + 1,
                          }))
                        }
                        type="button"
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="button button-danger"
                      onClick={() => {
                        setCantidades((actuales) => ({
                          ...actuales,
                          [producto.codigo]: 1,
                        }))
                        quitarProducto(producto.codigo)
                      }}
                      type="button"
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="price">
              Total estimado: ${total.toLocaleString('es-CL')}
            </p>
            <p className="text-secondary small">
              Precio residencial. La disponibilidad y el valor final deben
              confirmarse con el equipo de atención.
            </p>
            {hayProductosSinStock && (
              <p className="form-message error" role="alert">
                Hay productos sin stock suficiente. Quítalos o ajusta la
                cantidad antes de continuar.
              </p>
            )}
          </div>
          <section className="form-card">
            <p className="eyebrow">Finalizar solicitud</p>
            <h2>Datos de entrega y pago.</h2>
            {usuarioActual ? (
              <form onSubmit={(event) => void enviarSolicitud(event)}>
                <label htmlFor="direccion-entrega">Dirección de entrega *</label>
                <textarea
                  autoComplete="street-address"
                  id="direccion-entrega"
                  maxLength={300}
                  onChange={(event) => setDireccion(event.target.value)}
                  required
                  value={direccion}
                />
                <label htmlFor="metodo-pago">Preferencia de pago *</label>
                <select
                  id="metodo-pago"
                  onChange={(event) =>
                    setMetodoPago(event.target.value as MetodoPagoPreferido | '')
                  }
                  required
                  value={metodoPago}
                >
                  <option value="">Selecciona una opción</option>
                  {metodosPago.map((metodo) => (
                    <option key={metodo.value} value={metodo.value}>
                      {metodo.label}
                    </option>
                  ))}
                </select>
                <p className="text-secondary small">
                  El equipo confirmará disponibilidad, despacho y pago. Este
                  paso no procesa cobros en línea.
                </p>
                <button
                  className="button button-primary"
                  disabled={
                    enviandoPedido || guardando || hayProductosSinStock
                  }
                  type="submit"
                >
                  {enviandoPedido ? 'Enviando solicitud…' : 'Solicitar pedido'}
                </button>
                <p
                  className={`form-message ${pedidoCorrecto ? 'success' : 'error'}`}
                  aria-live="polite"
                  role={pedidoCorrecto ? 'status' : 'alert'}
                >
                  {mensajePedido}
                </p>
              </form>
            ) : (
              <>
                <p role="status">
                  Inicia sesión para ingresar la dirección y enviar tu
                  solicitud.
                </p>
                <button
                  className="button button-primary"
                  onClick={iniciarSesion}
                  type="button"
                >
                  Iniciar sesión
                </button>
              </>
            )}
            {usuarioActual && (
              <div className="save-selection">
                <p className="text-secondary small">
                  También puedes guardar estos productos en tu cuenta para
                  revisarlos más tarde.
                </p>
                <button
                  className="button button-secondary"
                  disabled={guardando || enviandoPedido}
                  onClick={() => void guardarEnCuenta()}
                  type="button"
                >
                  {guardando ? 'Guardando…' : 'Guardar selección en mi cuenta'}
                </button>
                <p
                  className={`form-message ${guardadoCorrecto ? 'success' : 'error'}`}
                  aria-live="polite"
                  role={guardadoCorrecto ? 'status' : 'alert'}
                >
                  {mensajeGuardado}
                </p>
              </div>
            )}
          </section>
        </section>
      )}
    </>
  )
}

export default Seleccion
