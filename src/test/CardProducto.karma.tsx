import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CardProducto from '../components/molecules/CardProducto'
import { productosIniciales } from '../pages/catalogoProductos'

describe('CardProducto', () => {
  it('muestra los datos del producto y enlaza a su vista de detalle', () => {
    const producto = productosIniciales[0]

    render(
      <MemoryRouter>
        <CardProducto producto={producto} />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: producto.nombre }),
    ).not.toBeNull()
    expect(screen.getByText(producto.categoria)).not.toBeNull()
    expect(
      screen.getByRole('img', { name: producto.nombre }).getAttribute('src'),
    ).toBe(producto.imagen)
    expect(screen.getByText('$6.500')).not.toBeNull()
    expect(
      screen.getByRole('link', { name: 'Ver detalle' }).getAttribute('href'),
    ).toBe(`/productos/${producto.codigo}`)
  })
})
