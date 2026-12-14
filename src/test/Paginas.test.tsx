import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { guardarAccessToken } from '../data/apiClient'
import Contacto from '../pages/Contacto'
import DetalleProductos from '../pages/DetalleProductos'
import { productosIniciales } from '../pages/catalogoProductos'
import NovedadDetalle from '../pages/NovedadDetalle'
import Novedades from '../pages/Novedades'
import Productos from '../pages/Productos'
import Seleccion from '../pages/Seleccion'
import { setUsuarioActual } from '../pages/authDemo'

afterEach(() => {
  vi.unstubAllGlobals()
  sessionStorage.clear()
})

describe('Páginas del catálogo y contacto', () => {
  it('muestra el comercial nuevo con su imagen en la lista de novedades', () => {
    render(
      <MemoryRouter>
        <Novedades />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        name: 'Creamos un comercial para presentar Gas El Volcán',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Comercial de Gas El Volcán en una cocina familiar',
      }),
    ).toHaveAttribute('src', '/images/previewComercialGEV.jpg')
    expect(
      screen.getAllByRole('link', { name: /Leer más/ })[3],
    ).toHaveAttribute('href', '/novedades/4')
  })

  it('muestra el motivo del comercial y permite reproducir el video', () => {
    render(
      <MemoryRouter initialEntries={['/novedades/4']}>
        <Routes>
          <Route path="/novedades/:id" element={<NovedadDetalle />} />
        </Routes>
      </MemoryRouter>,
    )

    const video = screen.getByLabelText(
      'Comercial: Creamos un comercial para presentar Gas El Volcán',
    )
    expect(video).toHaveAttribute('controls')
    expect(video).toHaveAttribute(
      'poster',
      '/images/previewComercialGEV.jpg',
    )
    expect(video.querySelector('source')).toHaveAttribute(
      'src',
      '/video/comercial%20gas%20el%20volc%C3%A1n.mp4',
    )
    expect(
      screen.getByText(/Creamos este comercial para presentar Gas El Volcán/),
    ).toBeInTheDocument()
  })

  it('filtra las tarjetas del catálogo por búsqueda', () => {
    render(
      <MemoryRouter>
        <Productos productos={productosIniciales} />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'GLP 5 kg' },
    })

    expect(
      screen.getByRole('heading', { name: 'Cilindro GLP 11 kg' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(
      screen.getByRole('heading', { name: 'Cilindro GLP 5 kg' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Cilindro GLP 11 kg' })).toBeNull()
    expect(screen.getByText('1 producto encontrado')).toBeInTheDocument()
  })

  it('agrega el producto correcto a la selección desde su detalle', () => {
    const agregarProducto = vi.fn()
    const producto = productosIniciales[0]

    render(
      <MemoryRouter initialEntries={['/productos/CL001']}>
        <Routes>
          <Route
            path="/productos/:id"
            element={
              <DetalleProductos
                productos={productosIniciales}
                agregarProducto={agregarProducto}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Agregar a mi selección' }),
    )

    expect(agregarProducto).toHaveBeenCalledOnce()
    expect(agregarProducto).toHaveBeenCalledWith(producto)
    expect(
      screen.getByText('Producto agregado a tu selección.'),
    ).toBeInTheDocument()
  })

  it('muestra un error específico si el nombre de contacto es demasiado corto', () => {
    render(
      <MemoryRouter>
        <Contacto />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Nombre *'), {
      target: { value: 'Al' },
    })
    fireEvent.change(screen.getByLabelText('Correo electrónico *'), {
      target: { value: 'cliente@ejemplo.cl' },
    })
    fireEvent.change(screen.getByLabelText('Comentario o mensaje *'), {
      target: { value: 'Necesito información sobre los cilindros.' },
    })
    fireEvent.submit(screen.getByRole('button', { name: 'Enviar consulta' }).closest('form')!)

    expect(
      screen.getByText('El nombre debe tener entre 3 y 100 caracteres.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/Tu consulta fue enviada correctamente/),
    ).toBeNull()
  })

  it('envía una consulta válida a la API de contacto', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 8,
          nombre: 'Camila Soto',
          email: 'camila@ejemplo.cl',
          telefono: '+56912345678',
          mensaje: 'Necesito información sobre cilindros.',
          creadoEn: '2026-12-13T21:00:00Z',
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    render(
      <MemoryRouter>
        <Contacto />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Nombre *'), {
      target: { value: 'Camila Soto' },
    })
    fireEvent.change(screen.getByLabelText('Correo electrónico *'), {
      target: { value: 'camila@ejemplo.cl' },
    })
    fireEvent.change(screen.getByLabelText('Teléfono'), {
      target: { value: '+56912345678' },
    })
    fireEvent.change(screen.getByLabelText('Comentario o mensaje *'), {
      target: { value: 'Necesito información sobre cilindros.' },
    })
    fireEvent.submit(screen.getByRole('button', { name: 'Enviar consulta' }).closest('form')!)

    expect(
      await screen.findByText(
        'Tu consulta fue enviada correctamente. Nuestro equipo te responderá.',
      ),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/contactos',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          nombre: 'Camila Soto',
          email: 'camila@ejemplo.cl',
          telefono: '+56912345678',
          mensaje: 'Necesito información sobre cilindros.',
        }),
      }),
    )
  })

  it('guarda los productos en la selección autenticada del backend', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            codigoProducto: 'CL001',
            nombreProducto: 'Cilindro GLP 5 kg',
            categoria: 'Cilindros de Gas',
            unidad: 'Unidad',
            cantidad: 1,
            precioResidencial: 6500,
            precioComercial: 6000,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
    const limpiarSeleccion = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    guardarAccessToken('jwt-cliente', 900)
    setUsuarioActual({
      run: '123456785',
      nombre: 'Camila',
      apellidos: 'Soto',
      email: 'camila@ejemplo.cl',
      rol: 'Cliente',
      direccion: 'Av. Central 123',
    })

    render(
      <MemoryRouter>
        <Seleccion
          seleccion={[productosIniciales[0]]}
          quitarProducto={vi.fn()}
          limpiarSeleccion={limpiarSeleccion}
        />
      </MemoryRouter>,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Guardar selección en mi cuenta' }),
    )

    expect(
      await screen.findByText(
        'Selección guardada en tu cuenta. Se agregó 1 producto nuevo.',
      ),
    ).toBeInTheDocument()
    expect(limpiarSeleccion).toHaveBeenCalledOnce()
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/seleccion',
      expect.objectContaining({ method: 'GET' }),
    )
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/seleccion',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          codigoProducto: 'CL001',
          cantidad: 1,
        }),
      }),
    )
    expect(
      new Headers(fetchMock.mock.calls[0]?.[1]?.headers).get('Authorization'),
    ).toBe('Bearer jwt-cliente')
  })

  it('no vuelve a agregar productos que ya están en la selección del backend', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            codigoProducto: 'CL001',
            cantidad: 1,
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    const limpiarSeleccion = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    guardarAccessToken('jwt-cliente', 900)
    setUsuarioActual({
      run: '123456785',
      nombre: 'Camila',
      apellidos: 'Soto',
      email: 'camila@ejemplo.cl',
      rol: 'Cliente',
      direccion: 'Av. Central 123',
    })

    render(
      <MemoryRouter>
        <Seleccion
          seleccion={[productosIniciales[0]]}
          quitarProducto={vi.fn()}
          limpiarSeleccion={limpiarSeleccion}
        />
      </MemoryRouter>,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Guardar selección en mi cuenta' }),
    )

    expect(
      await screen.findByText(
        'Los productos seleccionados ya estaban guardados en tu cuenta.',
      ),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(limpiarSeleccion).toHaveBeenCalledOnce()
  })

  it('explica cómo corregir una selección con un producto que ya no existe', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            detail: 'No se encontró el producto CL001.',
            status: 404,
            title: 'Not Found',
          }),
          {
            status: 404,
            headers: { 'Content-Type': 'application/problem+json' },
          },
        ),
      )
    vi.stubGlobal('fetch', fetchMock)
    guardarAccessToken('jwt-cliente', 900)
    setUsuarioActual({
      run: '123456785',
      nombre: 'Camila',
      apellidos: 'Soto',
      email: 'camila@ejemplo.cl',
      rol: 'Cliente',
      direccion: 'Av. Central 123',
    })
    const limpiarSeleccion = vi.fn()

    render(
      <MemoryRouter>
        <Seleccion
          seleccion={[productosIniciales[0]]}
          quitarProducto={vi.fn()}
          limpiarSeleccion={limpiarSeleccion}
        />
      </MemoryRouter>,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Guardar selección en mi cuenta' }),
    )

    expect(
      await screen.findByText(
        'El producto CL001 ya no está disponible en el catálogo. Quítalo de tu selección y agrégalo nuevamente desde el catálogo.',
      ),
    ).toBeInTheDocument()
    expect(limpiarSeleccion).not.toHaveBeenCalled()
  })

  it('registra una solicitud con cantidades, dirección y preferencia de pago', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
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
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    const limpiarSeleccion = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    guardarAccessToken('jwt-cliente', 900)
    setUsuarioActual({
      run: '123456785',
      nombre: 'Camila',
      apellidos: 'Soto',
      email: 'camila@ejemplo.cl',
      rol: 'Cliente',
      direccion: 'Av. Central 123',
    })

    render(
      <MemoryRouter>
        <Seleccion
          seleccion={[productosIniciales[0]]}
          quitarProducto={vi.fn()}
          limpiarSeleccion={limpiarSeleccion}
        />
      </MemoryRouter>,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Aumentar cantidad de Cilindro GLP 5 kg' }),
    )
    fireEvent.change(screen.getByLabelText('Preferencia de pago *'), {
      target: { value: 'TRANSFERENCIA' },
    })
    fireEvent.submit(
      screen.getByRole('button', { name: 'Solicitar pedido' }).closest('form')!,
    )

    expect(await screen.findByText(/Número de solicitud:/)).toBeInTheDocument()
    expect(screen.getByText('#21')).toBeInTheDocument()
    expect(screen.getByText('Estado:')).toBeInTheDocument()
    expect(screen.getByText('PENDIENTE')).toBeInTheDocument()
    expect(screen.getByText(/No se realizó ningún cobro en línea/)).toBeInTheDocument()
    expect(limpiarSeleccion).toHaveBeenCalledOnce()
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/selecciones',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          metodoPago: 'TRANSFERENCIA',
          direccionEntrega: 'Av. Central 123',
          items: [{ codigoProducto: 'CL001', cantidad: 2 }],
        }),
      }),
    )
    expect(
      new Headers(fetchMock.mock.calls[0]?.[1]?.headers).get('Authorization'),
    ).toBe('Bearer jwt-cliente')
  })

  it('mantiene la selección cuando el backend rechaza la solicitud', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          detail: 'La cantidad seleccionada supera el stock disponible.',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/problem+json' },
        },
      ),
    )
    const limpiarSeleccion = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    guardarAccessToken('jwt-cliente', 900)
    setUsuarioActual({
      run: '123456785',
      nombre: 'Camila',
      apellidos: 'Soto',
      email: 'camila@ejemplo.cl',
      rol: 'Cliente',
      direccion: 'Av. Central 123',
    })

    render(
      <MemoryRouter>
        <Seleccion
          seleccion={[productosIniciales[0]]}
          quitarProducto={vi.fn()}
          limpiarSeleccion={limpiarSeleccion}
        />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Preferencia de pago *'), {
      target: { value: 'EFECTIVO' },
    })
    fireEvent.submit(
      screen.getByRole('button', { name: 'Solicitar pedido' }).closest('form')!,
    )

    expect(
      await screen.findByText(
        'La cantidad seleccionada supera el stock disponible.',
      ),
    ).toBeInTheDocument()
    expect(limpiarSeleccion).not.toHaveBeenCalled()
    expect(screen.getByText('Cilindro GLP 5 kg')).toBeInTheDocument()
  })
})
