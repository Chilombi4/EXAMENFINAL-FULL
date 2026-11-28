import api from '../services/api';
import { crearPedido, pedidoACompra } from '../services/pedidoService';
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  listarProductos,
} from '../services/productoService';

// Se reemplaza el cliente Axios por funciones espía: no se hace ninguna petición real
jest.mock('../services/api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
  CLAVE_TOKEN: 'pp_token',
  mensajeError: jest.fn(),
}));

describe('Servicios con Axios mockeado', () => {
  beforeEach(() => jest.clearAllMocks());

  it('listarProductos hace GET /productos y devuelve los datos', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1, title: 'Playmat' }] });
    const resultado = await listarProductos();
    expect(api.get).toHaveBeenCalledWith('/productos');
    expect(resultado).toEqual([{ id: 1, title: 'Playmat' }]);
  });

  it('crearProducto hace POST /productos con el cuerpo', async () => {
    const nuevo = { title: 'Dados', price: 2990 };
    api.post.mockResolvedValue({ data: { id: 4, ...nuevo } });
    const creado = await crearProducto(nuevo);
    expect(api.post).toHaveBeenCalledWith('/productos', nuevo);
    expect(creado.id).toBe(4);
  });

  it('actualizarProducto hace PUT /productos/:id', async () => {
    api.put.mockResolvedValue({ data: { id: 3, price: 4990 } });
    await actualizarProducto(3, { price: 4990 });
    expect(api.put).toHaveBeenCalledWith('/productos/3', { price: 4990 });
  });

  it('eliminarProducto hace DELETE /productos/:id', async () => {
    api.delete.mockResolvedValue({});
    await eliminarProducto(3);
    expect(api.delete).toHaveBeenCalledWith('/productos/3');
  });

  it('crearPedido transforma el carrito al formato del backend', async () => {
    api.post.mockResolvedValue({ data: { id: 5 } });
    const pedido = await crearPedido([{ id: 1, title: 'X', price: 100, quantity: 2 }]);
    expect(api.post).toHaveBeenCalledWith('/pedidos', { items: [{ productoId: 1, cantidad: 2 }] });
    expect(pedido.id).toBe(5);
  });

  it('pedidoACompra arma la compra que usa la boleta', () => {
    const pedido = {
      id: 3,
      fecha: '2026-11-28T15:00:00',
      total: 37970,
      items: [
        { productoId: 1, title: 'Global Warning', cantidad: 2, precioUnitario: 15990 },
        { productoId: 3, title: 'Porta Lápices', cantidad: 1, precioUnitario: 5990 },
      ],
    };
    const compra = pedidoACompra(pedido, { nombre: 'Ana Pérez', email: 'ana@duoc.cl' });
    expect(compra.numero).toBe(3);
    expect(compra.unidades).toBe(3);
    expect(compra.items[0].subtotal).toBe(31980);
    expect(compra.cliente).toEqual({ nombre: 'Ana Pérez', email: 'ana@duoc.cl' });
  });
});