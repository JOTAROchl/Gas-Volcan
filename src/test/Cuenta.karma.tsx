import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { guardarSesion } from '../data/authService'
import type {
  ItemSeleccionGuardada,
  SolicitudHistorial,
} from '../data/seleccionesService'
import Cuenta from '../pages/Cuenta'
import { spyOnFetch } from './karmaHelpers'

const productosGuardados: ItemSeleccionGuardada[] = [
  {
    codigoProducto: 'CL001',
    nombreProducto: 'Cilindro GLP 5 kg',
    categoria: 'Cilindros',
    unidad: 'Unidad',
    cantidad: 2,
    precioResidencial: 6500,
    precioComercial: 6000,
  },
  {
    codigoProducto: 'RG001',
    nombreProducto: 'Regulador de presión',
    categoria: 'Accesorios',
    unidad: 'Unidad',
    cantidad: 1,
    precioResidencial: 8500,
    precioComercial: 8000,
  },
]

const solicitudHistorial: SolicitudHistorial = {
  id: 21,
  emailUsuario: 'camila@ejemplo.cl',
  metodoPago: 'TRANSFERENCIA',
  estado: 'PENDIENTE',
  direccionEntrega: 'Av. Central 123',
  total: 13000,
  creadoEn: '2026-12-14T20:00:00Z',
  actualizadoEn: '2026-12-14T20:00:00Z',
  items: [
    {
      codigoProducto: 'CL001',
      nombreProducto: 'Cilindro GLP 5 kg',
      cantidad: 2,
      precioUnitario: 6500,
      subtotal: 13000,
    },
  ],
}

function respuestaJson(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function iniciarSesion(rol: 'CLIENTE' | 'ADMINISTRADOR' = 'CLIENTE') {
  guardarSesion({
    accessToken: 'jwt-cuenta',
    tokenType: 'Bearer',
    expiresIn: 900,
    usuario: {
      id: 1,
      run: '123456785',
      nombre: 'Camila',
      apellidos: 'Soto',
      email: 'camila@ejemplo.cl',
      rol,
      region: 'Región Metropolitana',
      comuna: 'Santiago',
      direccion: 'Av. Central 123',
    },
  })
}

function renderCuenta() {
  return render(
    <MemoryRouter>
      <Cuenta />
    </MemoryRouter>,
  )
}

afterEach(() => {
  sessionStorage.clear()
})

describe('página de cuenta', () => {
  it('ofrece iniciar sesión y no consulta datos privados a visitantes', () => {
    const fetchMock = spyOnFetch()

    renderCuenta()

    expect(
      screen.getByText(
        'Inicia sesión para consultar los productos guardados en tu cuenta y el historial de solicitudes.',
      ),
    ).not.toBeNull()
    expect(
      screen.getByRole('link', { name: 'Iniciar sesión' }).getAttribute('href'),
    ).toBe('/login')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('carga y muestra selección e historial usando la sesión autenticada', async () => {
    const fetchMock = spyOnFetch()
    fetchMock.and.callFake((input) =>
      Promise.resolve(
        String(input) === '/api/seleccion'
          ? respuestaJson(productosGuardados)
          : respuestaJson([solicitudHistorial]),
      ),
    )
    iniciarSesion('ADMINISTRADOR')

    renderCuenta()

    expect(screen.getByText('Cargando selección guardada…')).not.toBeNull()
    expect(
      screen.getByText('Cargando historial de solicitudes…'),
    ).not.toBeNull()
    expect((await screen.findAllByText('Cilindro GLP 5 kg')).length).toBe(2)
    expect(screen.getByText('Regulador de presión')).not.toBeNull()
    expect(screen.getByText('Solicitud #21')).not.toBeNull()
    expect(screen.getByText('camila@ejemplo.cl')).not.toBeNull()
    expect(screen.getByText('Transferencia bancaria')).not.toBeNull()
    expect(screen.getByText('Av. Central 123')).not.toBeNull()
    expect((await screen.findAllByText(/Cantidad: 2/)).length).toBe(2)
    expect(screen.getByText(/Total:.*13\.000/)).not.toBeNull()

    const opciones = fetchMock.calls.allArgs()
    expect(opciones.map(([url]) => String(url))).toContain('/api/seleccion')
    expect(opciones.map(([url]) => String(url))).toContain('/api/selecciones')
    const llamadaSeleccion = opciones.find(
      ([url]) => String(url) === '/api/seleccion',
    )
    expect(
      new Headers(llamadaSeleccion?.[1]?.headers).get('Authorization'),
    ).toBe('Bearer jwt-cuenta')
  })

  it('muestra errores independientes y permite reintentar cada sección', async () => {
    let intentosSeleccion = 0
    let intentosHistorial = 0
    const fetchMock = spyOnFetch()
    fetchMock.and.callFake((input) => {
      if (String(input) === '/api/seleccion') {
        intentosSeleccion += 1
        return Promise.resolve(
          intentosSeleccion === 1
            ? respuestaJson(
                { detail: 'No se pudo cargar la selección.' },
                500,
              )
            : respuestaJson(productosGuardados),
        )
      }

      intentosHistorial += 1
      return Promise.resolve(
        intentosHistorial === 1
          ? respuestaJson(
              { detail: 'No se pudo cargar el historial.' },
              503,
            )
          : respuestaJson([solicitudHistorial]),
      )
    })
    iniciarSesion()

    renderCuenta()

    expect(
      await screen.findByText('No se pudo cargar la selección.'),
    ).not.toBeNull()
    expect(
      await screen.findByText('No se pudo cargar el historial.'),
    ).not.toBeNull()
    fireEvent.click(
      screen.getByRole('button', { name: 'Reintentar selección guardada' }),
    )
    expect(
      await screen.findByText('Cilindro GLP 5 kg'),
    ).not.toBeNull()
    expect(screen.getByText('No se pudo cargar el historial.')).not.toBeNull()

    fireEvent.click(
      screen.getByRole('button', { name: 'Reintentar historial' }),
    )
    expect(await screen.findByText('Solicitud #21')).not.toBeNull()
    expect(intentosSeleccion).toBe(2)
    expect(intentosHistorial).toBe(2)
  })

  it('permite quitar un producto y vaciar la selección guardada', async () => {
    const fetchMock = spyOnFetch()
    fetchMock.and.callFake((input, init) => {
      const url = String(input)
      if (
        (url === '/api/seleccion' || url === '/api/seleccion/CL001') &&
        init?.method === 'DELETE'
      ) {
        return Promise.resolve(new Response(null, { status: 204 }))
      }
      if (url === '/api/seleccion') {
        return Promise.resolve(respuestaJson(productosGuardados))
      }
      return Promise.resolve(respuestaJson([]))
    })
    iniciarSesion()

    renderCuenta()

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Quitar Cilindro GLP 5 kg de la selección guardada',
      }),
    )
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/seleccion/CL001',
        jasmine.objectContaining({ method: 'DELETE' }),
      )
    })
    expect(
      screen.queryByText('Cilindro GLP 5 kg', { selector: 'strong' }),
    ).toBeNull()
    expect(screen.getByText('Regulador de presión')).not.toBeNull()

    fireEvent.click(
      screen.getByRole('button', { name: 'Vaciar selección guardada' }),
    )
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/seleccion',
        jasmine.objectContaining({ method: 'DELETE' }),
      )
    })
    expect(
      await screen.findByText(
        'Aún no tienes productos guardados. Tu carrito temporal es independiente de esta selección.',
      ),
    ).not.toBeNull()
  })
})
