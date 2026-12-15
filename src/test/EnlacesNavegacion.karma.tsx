import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import EnlacesNavegacion from '../components/molecules/EnlacesNavegacion'
import { guardarSesion, type AuthResponse } from '../data/authService'

function respuestaSesion(rol: AuthResponse['usuario']['rol']): AuthResponse {
  return {
    accessToken: 'jwt-de-prueba',
    tokenType: 'Bearer',
    expiresIn: 900,
    usuario: {
      id: 1,
      run: '111111111',
      nombre: 'Juan',
      apellidos: 'Perez',
      email: 'admin@gasvolcan.cl',
      rol,
      region: 'Región Metropolitana',
      comuna: 'Santiago',
      direccion: 'Dirección de prueba 123',
    },
  }
}

afterEach(() => {
  sessionStorage.clear()
})

describe('enlace del panel administrador', () => {
  it('ofrece acceso a la página de cuenta', () => {
    render(
      <MemoryRouter>
        <EnlacesNavegacion />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('link', { name: 'Mi cuenta' }).getAttribute('href'),
    ).toBe('/cuenta')
  })

  it('permite volver al panel y lo oculta al cerrar sesión', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <EnlacesNavegacion />
        <Routes>
          <Route path="/" element={<p>Portada del sitio</p>} />
          <Route path="/admin" element={<p>Panel de gestión</p>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(
      screen.queryByRole('link', { name: 'Panel administrador' }),
    ).toBeNull()

    act(() => guardarSesion(respuestaSesion('ADMINISTRADOR')))
    const enlaceAdmin = await screen.findByRole('link', {
      name: 'Panel administrador',
    })
    fireEvent.click(enlaceAdmin)
    expect(await screen.findByText('Panel de gestión')).not.toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    await waitFor(() => {
      expect(
        screen.queryByRole('link', { name: 'Panel administrador' }),
      ).toBeNull()
    })
    expect(await screen.findByText('Portada del sitio')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'Acceso' })).not.toBeNull()
  })

  it('no muestra el enlace del panel a una cuenta cliente', async () => {
    render(
      <MemoryRouter>
        <EnlacesNavegacion />
      </MemoryRouter>,
    )

    act(() => guardarSesion(respuestaSesion('CLIENTE')))

    await waitFor(() => {
      expect(
        screen.queryByRole('link', { name: 'Panel administrador' }),
      ).toBeNull()
    })
    expect(
      screen.getByRole('button', { name: 'Cerrar sesión' }),
    ).not.toBeNull()
    expect(screen.queryByRole('link', { name: 'Acceso' })).toBeNull()
  })
})
