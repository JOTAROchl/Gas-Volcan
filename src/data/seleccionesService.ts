import { apiRequest } from './apiClient'
import type { Producto } from '../pages/catalogoProductos'

interface ItemSeleccionApi {
  codigoProducto: string
  cantidad: number
}

export interface ItemSeleccionGuardada {
  codigoProducto: string
  nombreProducto: string
  categoria: string
  unidad: string
  cantidad: number
  precioResidencial: number
  precioComercial: number
}

export type MetodoPagoPreferido = 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA'
export type EstadoSolicitud =
  | 'PENDIENTE'
  | 'CONFIRMADA'
  | 'CANCELADA'
  | 'COMPLETADA'

export interface ItemSolicitudRegistrada {
  codigoProducto: string
  nombreProducto: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface SolicitudRegistrada {
  id: number
  metodoPago: MetodoPagoPreferido
  estado: EstadoSolicitud
  direccionEntrega: string
  total: number
  creadoEn: string
  items: ItemSolicitudRegistrada[]
}

export interface SolicitudHistorial extends SolicitudRegistrada {
  emailUsuario: string
  actualizadoEn: string
}

export interface ResultadoGuardarSeleccion {
  agregados: number
  existentes: number
}

function esObjeto(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function esItemSeleccion(value: unknown): value is ItemSeleccionApi {
  return (
    esObjeto(value) &&
    typeof value.codigoProducto === 'string' &&
    typeof value.cantidad === 'number' &&
    Number.isInteger(value.cantidad) &&
    value.cantidad > 0
  )
}

function leerSeleccion(value: unknown): ItemSeleccionApi[] {
  if (!Array.isArray(value) || !value.every(esItemSeleccion)) {
    throw new Error('La API devolvió una selección con formato inválido.')
  }
  return value
}

function esItemSeleccionGuardada(
  value: unknown,
): value is ItemSeleccionGuardada {
  return (
    esObjeto(value) &&
    typeof value.codigoProducto === 'string' &&
    typeof value.cantidad === 'number' &&
    Number.isInteger(value.cantidad) &&
    value.cantidad > 0 &&
    typeof value.nombreProducto === 'string' &&
    typeof value.categoria === 'string' &&
    typeof value.unidad === 'string' &&
    typeof value.precioResidencial === 'number' &&
    Number.isFinite(value.precioResidencial) &&
    typeof value.precioComercial === 'number' &&
    Number.isFinite(value.precioComercial)
  )
}

function leerSeleccionGuardada(value: unknown): ItemSeleccionGuardada[] {
  if (!Array.isArray(value) || !value.every(esItemSeleccionGuardada)) {
    throw new Error('La API devolvió una selección con formato inválido.')
  }
  return value
}

function esMetodoPago(value: unknown): value is MetodoPagoPreferido {
  return (
    value === 'EFECTIVO' ||
    value === 'TRANSFERENCIA' ||
    value === 'TARJETA'
  )
}

function esEstadoSolicitud(value: unknown): value is EstadoSolicitud {
  return (
    value === 'PENDIENTE' ||
    value === 'CONFIRMADA' ||
    value === 'CANCELADA' ||
    value === 'COMPLETADA'
  )
}

function esItemSolicitudRegistrada(
  value: unknown,
): value is ItemSolicitudRegistrada {
  return (
    esObjeto(value) &&
    typeof value.codigoProducto === 'string' &&
    typeof value.nombreProducto === 'string' &&
    typeof value.cantidad === 'number' &&
    Number.isInteger(value.cantidad) &&
    value.cantidad > 0 &&
    typeof value.precioUnitario === 'number' &&
    Number.isFinite(value.precioUnitario) &&
    typeof value.subtotal === 'number' &&
    Number.isFinite(value.subtotal)
  )
}

function esSolicitudRegistrada(value: unknown): value is SolicitudRegistrada {
  if (
    !esObjeto(value) ||
    typeof value.id !== 'number' ||
    !Number.isInteger(value.id) ||
    value.id < 1 ||
    !esMetodoPago(value.metodoPago) ||
    !esEstadoSolicitud(value.estado) ||
    typeof value.direccionEntrega !== 'string' ||
    typeof value.total !== 'number' ||
    !Number.isFinite(value.total) ||
    typeof value.creadoEn !== 'string' ||
    !Array.isArray(value.items) ||
    !value.items.every(esItemSolicitudRegistrada)
  ) {
    return false
  }
  return true
}

function leerSolicitudRegistrada(value: unknown): SolicitudRegistrada {
  if (!esSolicitudRegistrada(value)) {
    throw new Error('La API devolvió una respuesta de solicitud inválida.')
  }
  return {
    id: value.id,
    metodoPago: value.metodoPago,
    estado: value.estado,
    direccionEntrega: value.direccionEntrega,
    total: value.total,
    creadoEn: value.creadoEn,
    items: value.items,
  }
}

function esSolicitudHistorial(value: unknown): value is SolicitudHistorial {
  return (
    esObjeto(value) &&
    esSolicitudRegistrada(value) &&
    typeof value.emailUsuario === 'string' &&
    typeof value.actualizadoEn === 'string'
  )
}

function leerHistorialSolicitudes(value: unknown): SolicitudHistorial[] {
  if (!Array.isArray(value) || !value.every(esSolicitudHistorial)) {
    throw new Error('La API devolvió un historial de solicitudes inválido.')
  }
  return value.map((solicitud) => ({
    ...leerSolicitudRegistrada(solicitud),
    emailUsuario: solicitud.emailUsuario,
    actualizadoEn: solicitud.actualizadoEn,
  }))
}

function validarProductoAgregado(value: unknown, codigoProducto: string) {
  if (
    !esObjeto(value) ||
    value.codigoProducto !== codigoProducto ||
    typeof value.cantidad !== 'number' ||
    !Number.isInteger(value.cantidad) ||
    value.cantidad < 1
  ) {
    throw new Error('La API devolvió una respuesta de selección inválida.')
  }
}

export async function obtenerSeleccionGuardada(): Promise<
  ItemSeleccionGuardada[]
> {
  return leerSeleccionGuardada(
    await apiRequest('/seleccion', { authenticated: true }),
  )
}

export async function eliminarProductoDeSeleccionGuardada(
  codigoProducto: string,
): Promise<void> {
  if (codigoProducto.trim().length === 0) {
    throw new Error('Indica el código del producto que quieres quitar.')
  }
  await apiRequest(`/seleccion/${encodeURIComponent(codigoProducto)}`, {
    method: 'DELETE',
    authenticated: true,
  })
}

export async function vaciarSeleccionGuardada(): Promise<void> {
  await apiRequest('/seleccion', {
    method: 'DELETE',
    authenticated: true,
  })
}

export async function obtenerHistorialSolicitudes(): Promise<
  SolicitudHistorial[]
> {
  return leerHistorialSolicitudes(
    await apiRequest('/selecciones', { authenticated: true }),
  )
}

export async function registrarSolicitud(
  solicitud: {
    metodoPago: MetodoPagoPreferido
    direccionEntrega: string
    items: ItemSeleccionApi[]
  },
): Promise<SolicitudRegistrada> {
  const direccionEntrega = solicitud.direccionEntrega.trim()
  if (direccionEntrega.length === 0 || direccionEntrega.length > 300) {
    throw new Error('La dirección debe tener entre 1 y 300 caracteres.')
  }
  if (
    solicitud.items.length === 0 ||
    !solicitud.items.every(esItemSeleccion) ||
    new Set(solicitud.items.map((item) => item.codigoProducto)).size !==
      solicitud.items.length
  ) {
    throw new Error('Revisa los productos y cantidades de tu solicitud.')
  }

  const response = await apiRequest('/selecciones', {
    method: 'POST',
    body: { ...solicitud, direccionEntrega },
    authenticated: true,
  })
  return leerSolicitudRegistrada(response)
}

export async function guardarSeleccion(
  productos: Producto[],
): Promise<ResultadoGuardarSeleccion> {
  if (productos.length === 0) {
    throw new Error('Agrega al menos un producto antes de continuar.')
  }

  const seleccionActual = leerSeleccion(
    await apiRequest('/seleccion', { authenticated: true }),
  )
  const codigosExistentes = new Set(
    seleccionActual.map((item) => item.codigoProducto),
  )
  let agregados = 0
  let existentes = 0

  for (const producto of productos) {
    if (codigosExistentes.has(producto.codigo)) {
      existentes += 1
      continue
    }

    const response = await apiRequest('/seleccion', {
      method: 'POST',
      body: { codigoProducto: producto.codigo, cantidad: 1 },
      authenticated: true,
    })
    validarProductoAgregado(response, producto.codigo)
    codigosExistentes.add(producto.codigo)
    agregados += 1
  }

  return { agregados, existentes }
}
