import { useState } from 'react';
import { Alert } from 'react-bootstrap';

import Cargando from '../components/Cargando';
import Filters from '../components/Filters';
import ProductGrid from '../components/ProductGrid';
import { useCart } from '../context/CartContext';
import { CATEGORIAS, filtrarPorCategoria } from '../data/productos';
import useProductos from '../hooks/useProductos';

const Products = () => {
  const { addToCart } = useCart();
  const [categoria, setCategoria] = useState('todas');
  const { productos, cargando, error } = useProductos();
  const visibles = filtrarPorCategoria(productos, categoria);

  return (
    <div>
      <h2 className="mb-2">Catálogo Pixel &amp; Play</h2>
      <p className="text-muted mb-3">Juegos de mesa y accesorios de escritorio</p>

      {cargando && <Cargando texto="Cargando productos..." />}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && (
        <>
          <Filters current={categoria} onChange={setCategoria} options={CATEGORIAS} total={productos.length} />
          <ProductGrid items={visibles} onAdd={addToCart} />
        </>
      )}
    </div>
  );
};

export default Products;