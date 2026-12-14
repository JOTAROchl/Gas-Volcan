import { apiRequest } from './apiClient'

export interface NuevoContacto {
  nombre: string
  email: string
  telefono?: string
  mensaje: string
}

export interface ContactoCreado extends NuevoContacto {
  id: number
  creadoEn: string
}

function esObjeto(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function leerContacto(value: unknown): ContactoCreado {
  if (
    !esObjeto(value) ||
    typeof value.id !== 'number' ||
    typeof value.nombre !== 'string' ||
    typeof value.email !== 'string' ||
    (value.telefono !== null && typeof value.telefono !== 'string') ||
    typeof value.mensaje !== 'string' ||
    typeof value.creadoEn !== 'string'
  ) {
    throw new Error('La API devolvió una respuesta de contacto inválida.')
  }

  return {
    id: value.id,
    nombre: value.nombre,
    email: value.email,
    telefono: value.telefono ?? '',
    mensaje: value.mensaje,
    creadoEn: value.creadoEn,
  }
}

export async function enviarContacto(
  contacto: NuevoContacto,
): Promise<ContactoCreado> {
  const response = await apiRequest('/contactos', {
    method: 'POST',
    body: contacto,
  })
  return leerContacto(response)
}
