import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import Filters from '../components/Filters';
import ProductCard from '../components/ProductCard';
import ProductGrid from '../components/ProductGrid';
import { PRODUCTO_MOCK } from './helpers';

const conRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

const LISTA = [
  PRODUCTO_MOCK,
  { id: 2, title: 'Playmat', price: 12990, category: 'Accesorios de escritorio' },
  { id: 3, title: 'Porta Lápices', price: 5990, category: 'Accesorios de escritorio' },
];

describe('ProductCard', () => {
  it('muestra título, categoría, descripción, precio e imagen recibidos por props', () => {
    conRouter(<ProductCard product={PRODUCTO_MOCK} />);
    expect(screen.getByText('Global Warning')).toBeInTheDocument();
    expect(screen.getByText('Juegos de mesa')).toBeInTheDocument();
    expect(screen.getByText(PRODUCTO_MOCK.description)).toBeInTheDocument();
    expect(screen.getByText('$15.990')).toBeInTheDocument();
    expect(screen.getByAltText('Imagen de Global Warning')).toHaveAttribute('src', PRODUCTO_MOCK.image);
  });

  it('enlaza al detalle del producto (ruta dinámica)', () => {
    conRouter(<ProductCard product={PRODUCTO_MOCK} />);
    expect(screen.getByText('Ver detalle').closest('a')).toHaveAttribute('href', '/producto/1');
  });

  it('llama a onAdd (mock) con el producto al hacer clic en Agregar', () => {
    const onAdd = jest.fn();
    conRouter(<ProductCard product={PRODUCTO_MOCK} onAdd={onAdd} />);
    fireEvent.click(screen.getByRole('button', { name: 'Agregar Global Warning al carrito' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith(PRODUCTO_MOCK);
  });
});

describe('ProductGrid', () => {
  it('renderiza una tarjeta por cada producto de la lista', () => {
    conRouter(<ProductGrid items={LISTA} onAdd={() => {}} />);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    expect(screen.getByText('Porta Lápices')).toBeInTheDocument();
  });

  it('muestra un aviso cuando la lista está vacía', () => {
    conRouter(<ProductGrid items={[]} onAdd={() => {}} />);
    expect(screen.getByText('No hay productos en esta categoría.')).toBeInTheDocument();
  });
});

describe('Filters', () => {
  const opciones = ['Juegos de mesa', 'Accesorios de escritorio'];

  it('marca como activa la categoría actual', () => {
    render(<Filters current="Juegos de mesa" onChange={() => {}} options={opciones} total={3} />);
    expect(screen.getByRole('button', { name: 'Juegos de mesa' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Todos/ })).toHaveAttribute('aria-pressed', 'false');
  });

  it('avisa la categoría elegida mediante onChange (mock)', () => {
    const onChange = jest.fn();
    render(<Filters current="todas" onChange={onChange} options={opciones} total={3} />);
    fireEvent.click(screen.getByRole('button', { name: 'Accesorios de escritorio' }));
    fireEvent.click(screen.getByRole('button', { name: /Todos/ }));
    expect(onChange.mock.calls).toEqual([['Accesorios de escritorio'], ['todas']]);
  });
});
