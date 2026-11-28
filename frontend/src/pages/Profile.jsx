import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';

import Cargando from '../components/Cargando';
import UserIcon from '../components/UserIcon';
import { useAuth } from '../context/AuthContext';
import { mensajeError } from '../services/api';
import { listarMisPedidos, pedidoACompra } from '../services/pedidoService';
import { obtenerPerfil } from '../services/usuarioService';
import { formatearNumeroBoleta, generarBoletaTexto } from '../utils/boleta';
import { hayErrores, validarNombre, validarTelefono } from '../utils/validaciones';

const VALIDADORES = { nombre: validarNombre, telefono: validarTelefono };

const Profile = () => {
  const { usuario, actualizarPerfil } = useAuth();
  const location = useLocation();
  const compraNumero = location.state?.compraNumero;

  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [valores, setValores] = useState({ nombre: usuario.nombre, telefono: '', direccion: '' });
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');
  const [errorForm, setErrorForm] = useState('');

  useEffect(() => {
    let activo = true;
    Promise.all([listarMisPedidos(), obtenerPerfil()])
      .then(([pedidos, perfil]) => {
        if (!activo) return;
        // El backend entrega los pedidos del más reciente al más antiguo
        setHistorial(pedidos.map((p) => pedidoACompra(p, usuario)));
        setValores({ nombre: perfil.nombre ?? '', telefono: perfil.telefono ?? '', direccion: perfil.direccion ?? '' });
      })
      .catch((e) => activo && setError(mensajeError(e, 'No se pudo cargar tu perfil.')))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [usuario.email]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValores((v) => ({ ...v, [name]: value }));
    if (VALIDADORES[name]) setErrores((err) => ({ ...err, [name]: VALIDADORES[name](value) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = { nombre: validarNombre(valores.nombre), telefono: validarTelefono(valores.telefono) };
    setErrores(errs);
    if (hayErrores(errs)) return;
    const r = await actualizarPerfil({
      nombre: valores.nombre.trim(),
      telefono: valores.telefono.trim(),
      direccion: valores.direccion.trim(),
    });
    setMensaje(r.ok ? 'Perfil actualizado.' : '');
    setErrorForm(r.ok ? '' : r.error);
  };

  return (
    <div className="perfil-pp mx-auto">
      <h2>Mi perfil</h2>

      <div className="d-flex align-items-center gap-3 mb-4">
        <span className="perfil-icono"><UserIcon size={48} /></span>
        <div>
          <div className="fw-semibold">{usuario.nombre}</div>
          <div className="text-muted">{usuario.email}</div>
        </div>
      </div>

      <Card className="mb-4 shadow-sm">
        <Card.Body>
          <Card.Title as="h3" className="h5">Mis datos</Card.Title>
          {mensaje && <Alert variant="success">{mensaje}</Alert>}
          {errorForm && <Alert variant="danger">{errorForm}</Alert>}
          <Form onSubmit={onSubmit} noValidate>
            <Form.Group className="mb-3" controlId="perfilNombre">
              <Form.Label>Nombre Completo</Form.Label>
              <Form.Control name="nombre" autoComplete="name" placeholder="Ej: Ana Pérez" value={valores.nombre} onChange={onChange} isInvalid={!!errores.nombre} />
              <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="perfilTelefono">
              <Form.Label>Teléfono (opcional)</Form.Label>
              <Form.Control name="telefono" type="tel" autoComplete="tel" placeholder="+56912345678" value={valores.telefono} onChange={onChange} isInvalid={!!errores.telefono} />
              <Form.Control.Feedback type="invalid">{errores.telefono}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="perfilDireccion">
              <Form.Label>Dirección (opcional)</Form.Label>
              <Form.Control name="direccion" autoComplete="street-address" placeholder="Calle 123, Comuna" value={valores.direccion} onChange={onChange} />
            </Form.Group>
            <Button type="submit" variant="dark">Guardar cambios</Button>
          </Form>
        </Card.Body>
      </Card>

      {compraNumero && (
        <Alert variant="success">
          Compra realizada. Boleta N° {formatearNumeroBoleta(compraNumero)}.
        </Alert>
      )}

      <h3 className="h5 mb-3">Historial de compras</h3>
      {cargando && <Cargando texto="Cargando historial..." />}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && historial.length === 0 && <p className="text-muted">Aún no tienes compras.</p>}
      {historial.map((compra) => (
        <Card key={compra.numero} className="mb-3 shadow-sm">
          <Card.Body>
            <pre className="boleta mb-0" aria-label={`Boleta N° ${formatearNumeroBoleta(compra.numero)}`}>
              {generarBoletaTexto(compra)}
            </pre>
          </Card.Body>
        </Card>
      ))}
    </div>
  );
};

export default Profile;