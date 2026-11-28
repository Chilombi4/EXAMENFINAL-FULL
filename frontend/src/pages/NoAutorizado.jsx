import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const NoAutorizado = () => (
  <div className="text-center py-5">
    <h2>Acceso no autorizado</h2>
    <p className="text-muted">No tienes permisos para ver esta página.</p>
    <Button as={Link} to="/" variant="dark">Volver al inicio</Button>
  </div>
);

export default NoAutorizado;