import { Spinner } from 'react-bootstrap';

export default function Cargando({ texto = 'Cargando...' }) {
  return (
    <div className="text-center py-5">
      <Spinner animation="border" aria-hidden="true" />
      <p className="mt-2 text-muted" role="status">{texto}</p>
    </div>
  );
}