export const CATEGORIAS = ['Juegos de mesa', 'Accesorios de escritorio'];

export function filtrarPorCategoria(productos, categoria) {
  if (categoria === 'todas') return productos;
  return productos.filter((p) => p.category === categoria);
}