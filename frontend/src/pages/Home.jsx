import { Alert, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

import Cargando from '../components/Cargando';
import ProductGrid from '../components/ProductGrid';
import { useCart } from '../context/CartContext';
import useProductos from '../hooks/useProductos';

const Home = () => {
  const { addToCart } = useCart();
  const { productos, cargando, error } = useProductos();
  const destacados = productos.filter((p) => p.featured);

  return (
    <div>
      <section className="hero-pp text-center mb-5 shadow">
        <h1 className="display-5 fw-bold">Pixel &amp; Play</h1>
        <p className="lead">Juegos de mesa y accesorios para tu escritorio.</p>
        <Button as={Link} to="/productos" variant="info">Ver catálogo</Button>
      </section>

      <h2 className="mb-4 text-center">Productos Destacados</h2>
      {cargando && <Cargando texto="Cargando productos..." />}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && <ProductGrid items={destacados} onAdd={addToCart} />}
    </div>
  );
};

export default Home;