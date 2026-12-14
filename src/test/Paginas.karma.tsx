import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { guardarAccessToken } from '../data/apiClient'
import Contacto from '../pages/Contacto'
import DetalleProductos from '../pages/DetalleProductos'
import { productosIniciales } from '../pages/catalogoProductos'
import NovedadDetalle from '../pages/NovedadDetalle'
import Novedades from '../pages/Novedades'
import Productos from '../pages/Productos'
import Seleccion from '../pages/Seleccion'
import { setUsuarioActual } from '../pages/authDemo'
import { spyOnFetch } from './karmaHelpers'

afterEach(() => {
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
    ).not.toBeNull()
    expect(
      screen.getByRole('img', {
        name: 'Comercial de Gas El Volcán en una cocina familiar',
      }).getAttribute('src'),
    ).toBe('/images/previewComercialGEV.jpg')
    expect(
      screen.getAllByRole('link', { name: /Leer más/ })[3].getAttribute('href'),
    ).toBe('/novedades/4')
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
    expect(video.hasAttribute('controls')).toBe(true)
    expect(video.getAttribute('poster')).toBe('/images/previewComercialGEV.jpg')
    expect(video.querySelector('source')?.getAttribute('src')).toBe(
      '/video/comercial%20gas%20el%20volc%C3%A1n.mp4',
    )
    expect(
      screen.getByText(/Creamos este comercial para presentar Gas El Volcán/),
    ).not.toBeNull()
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
    ).not.toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(
      screen.getByRole('heading', { name: 'Cilindro GLP 5 kg' }),
    ).not.toBeNull()
    expect(screen.queryByRole('heading', { name: 'Cilindro GLP 11 kg' })).toBeNull()
    expect(screen.getByText('1 producto encontrado')).not.toBeNull()
  })

  it('agrega el producto correcto a la selección desde su detalle', () => {
    const agregarProducto = jasmine.createSpy('agregarProducto')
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

    expect(agregarProducto.calls.count()).toBe(1)
    expect(agregarProducto).toHaveBeenCalledWith(producto)
    expect(
      screen.getByText('Producto agregado a tu selección.'),
    ).not.toBeNull()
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
    ).not.toBeNull()
    expect(
      screen.queryByText(/Tu consulta fue enviada correctamente/),
    ).toBeNull()
  })

  it('envía una consulta válida a la API de contacto', async () => {
    const fetchMock = spyOnFetch()
    fetchMock.and.resolveTo(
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
    ).not.toBeNull()
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/contactos',
      jasmine.objectContaining({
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
    const fetchMock = spyOnFetch()
    fetchMock.and.returnValues(
      Promise.resolve(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
      Promise.resolve(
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
      ),
    )
    const limpiarSeleccion = jasmine.createSpy('limpiarSeleccion')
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
          quitarProducto={jasmine.createSpy('quitarProducto')}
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
    ).not.toBeNull()
    expect(limpiarSeleccion.calls.count()).toBe(1)
    expect(fetchMock.calls.argsFor(0)[0]).toBe('/api/seleccion')
    expect(fetchMock.calls.argsFor(0)[1]).toEqual(
      jasmine.objectContaining({ method: 'GET' }),
    )
    expect(fetchMock.calls.argsFor(1)[0]).toBe('/api/seleccion')
    expect(fetchMock.calls.argsFor(1)[1]).toEqual(
      jasmine.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          codigoProducto: 'CL001',
          cantidad: 1,
        }),
      }),
    )
    expect(
      new Headers(fetchMock.calls.first().args[1]?.headers).get('Authorization'),
    ).toBe('Bearer jwt-cliente')
  })

  it('no vuelve a agregar productos que ya están en la selección del backend', async () => {
    const fetchMock = spyOnFetch()
    fetchMock.and.resolveTo(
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
    const limpiarSeleccion = jasmine.createSpy('limpiarSeleccion')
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
          quitarProducto={jasmine.createSpy('quitarProducto')}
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
    ).not.toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(limpiarSeleccion.calls.count()).toBe(1)
  })

  it('explica cómo corregir una selección con un producto que ya no existe', async () => {
    const fetchMock = spyOnFetch()
    fetchMock.and.returnValues(
      Promise.resolve(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
      Promise.resolve(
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
      ),
    )
    guardarAccessToken('jwt-cliente', 900)
    setUsuarioActual({
      run: '123456785',
      nombre: 'Camila',
      apellidos: 'Soto',
      email: 'camila@ejemplo.cl',
      rol: 'Cliente',
      direccion: 'Av. Central 123',
    })
    const limpiarSeleccion = jasmine.createSpy('limpiarSeleccion')

    render(
      <MemoryRouter>
        <Seleccion
          seleccion={[productosIniciales[0]]}
          quitarProducto={jasmine.createSpy('quitarProducto')}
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
    ).not.toBeNull()
    expect(limpiarSeleccion).not.toHaveBeenCalled()
  })

  it('registra una solicitud con cantidades, dirección y preferencia de pago', async () => {
    const fetchMock = spyOnFetch()
    fetchMock.and.resolveTo(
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
    const limpiarSeleccion = jasmine.createSpy('limpiarSeleccion')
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
          quitarProducto={jasmine.createSpy('quitarProducto')}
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

    expect(await screen.findByText(/Número de solicitud:/)).not.toBeNull()
    expect(screen.getByText('#21')).not.toBeNull()
    expect(screen.getByText('Estado:')).not.toBeNull()
    expect(screen.getByText('PENDIENTE')).not.toBeNull()
    expect(screen.getByText(/No se realizó ningún cobro en línea/)).not.toBeNull()
    expect(limpiarSeleccion.calls.count()).toBe(1)
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/selecciones',
      jasmine.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          metodoPago: 'TRANSFERENCIA',
          direccionEntrega: 'Av. Central 123',
          items: [{ codigoProducto: 'CL001', cantidad: 2 }],
        }),
      }),
    )
    expect(
      new Headers(fetchMock.calls.first().args[1]?.headers).get('Authorization'),
    ).toBe('Bearer jwt-cliente')
  })

  it('mantiene la selección cuando el backend rechaza la solicitud', async () => {
    const fetchMock = spyOnFetch()
    fetchMock.and.resolveTo(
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
    const limpiarSeleccion = jasmine.createSpy('limpiarSeleccion')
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
          quitarProducto={jasmine.createSpy('quitarProducto')}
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
    ).not.toBeNull()
    expect(limpiarSeleccion).not.toHaveBeenCalled()
    expect(screen.getByText('Cilindro GLP 5 kg')).not.toBeNull()
  })
})
