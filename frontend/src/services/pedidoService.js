import api from './api';

export async function crearPedido(items) {
  const { data } = await api.post('/pedidos', {
    items: items.map((i) => ({ productoId: i.id, cantidad: i.quantity })),
  });
  return data;
}

export async function listarMisPedidos() {
  const { data } = await api.get('/pedidos/mios');
  return data;
}

export function pedidoACompra(pedido, usuario) {
  const items = pedido.items.map((i) => ({
    id: i.productoId,
    title: i.title,
    price: i.precioUnitario,
    quantity: i.cantidad,
    subtotal: i.precioUnitario * i.cantidad,
  }));
  return {
    numero: pedido.id,
    fecha: pedido.fecha,
    cliente: { nombre: usuario.nombre, email: usuario.email },
    items,
    unidades: items.reduce((t, i) => t + i.quantity, 0),
    total: pedido.total,
  };
}