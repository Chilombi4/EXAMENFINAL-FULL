import { useEffect, useState } from 'react';

import { mensajeError } from '../services/api';
import { listarProductos } from '../services/productoService';

export default function useProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    listarProductos()
      .then((datos) => activo && setProductos(datos))
      .catch((e) => activo && setError(mensajeError(e, 'No se pudieron cargar los productos.')))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  return { productos, cargando, error };
}