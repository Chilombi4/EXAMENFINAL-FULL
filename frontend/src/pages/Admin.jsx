import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Form, Modal, Table } from 'react-bootstrap';

import Cargando from '../components/Cargando';
import { CATEGORIAS } from '../data/productos';
import { mensajeError } from '../services/api';
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  listarProductos,
} from '../services/productoService';
import { formatearPrecio } from '../utils/carrito';
import {
  hayErrores,
  validarCategoria,
  validarImagen,
  validarPrecio,
  validarStock,
  validarTitulo,
} from '../utils/validaciones';

const VACIO = { title: '', description: '', price: '', stock: '', category: '', image: '', featured: false };

const VALIDADORES = {
  title: validarTitulo,
  price: validarPrecio,
  stock: validarStock,
  category: validarCategoria,
  image: validarImagen,
};

const validarTodo = (v) => ({
  title: validarTitulo(v.title),
  price: validarPrecio(v.price),
  stock: validarStock(v.stock),
  category: validarCategoria(v.category),
  image: validarImagen(v.image),
});

const Admin = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null); // producto en edición (null = crear)
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [errorForm, setErrorForm] = useState('');
  const [aEliminar, setAEliminar] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setProductos(await listarProductos()); // READ
      setError('');
    } catch (e) {
      setError(mensajeError(e, 'No se pudieron cargar los productos.'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const abrirNuevo = () => {
    setEditando(null);
    setValores(VACIO);
    setErrores({});
    setErrorForm('');
    setModal(true);
  };

  const abrirEditar = (p) => {
    setEditando(p);
    setValores({
      title: p.title,
      description: p.description ?? '',
      price: String(p.price),
      stock: String(p.stock),
      category: p.category,
      image: p.image ?? '',
      featured: !!p.featured,
    });
    setErrores({});
    setErrorForm('');
    setModal(true);
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nuevo = type === 'checkbox' ? checked : value;
    setValores((v) => ({ ...v, [name]: nuevo }));
    if (VALIDADORES[name]) setErrores((err) => ({ ...err, [name]: VALIDADORES[name](nuevo) }));
  };

  const guardar = async (e) => {
    e.preventDefault();
    const errs = validarTodo(valores);
    setErrores(errs);
    if (hayErrores(errs)) return;

    const datos = {
      title: valores.title.trim(),
      description: valores.description.trim(),
      price: Number(valores.price),
      stock: Number(valores.stock),
      category: valores.category,
      image: valores.image.trim(),
      featured: valores.featured,
    };
    try {
      if (editando) {
        await actualizarProducto(editando.id, { ...editando, ...datos });
        setMensaje('Producto actualizado.');
      } else {
        // CREATE
        await crearProducto({ ...datos, images: [datos.image] });
        setMensaje('Producto creado.');
      }
      setModal(false);
      await cargar();
    } catch (err) {
      setErrorForm(mensajeError(err, 'No se pudo guardar el producto.'));
    }
  };

  const eliminar = async () => {
    try {
      await eliminarProducto(aEliminar.id); // DELETE
      setMensaje(`Producto "${aEliminar.title}" eliminado.`);
      setAEliminar(null);
      await cargar();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo eliminar el producto.'));
      setAEliminar(null);
    }
  };

  const campo = (name, label, extra = {}) => (
    <Form.Group className="mb-3" controlId={`admin-${name}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        name={name}
        value={valores[name]}
        onChange={onChange}
        isInvalid={!!errores[name]}
        autoComplete="off"
        {...extra}
      />
      <Form.Control.Feedback type="invalid">{errores[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h2 className="mb-0">Administración de productos</h2>
        <Button variant="dark" onClick={abrirNuevo}>Nuevo producto</Button>
      </div>

      {mensaje && <Alert variant="success" dismissible onClose={() => setMensaje('')}>{mensaje}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      {cargando && <Cargando texto="Cargando productos..." />}

      {!cargando && (
        <Table responsive striped hover className="align-middle">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Título</th>
              <th>Categoría</th>
              <th className="text-end">Precio</th>
              <th className="text-end">Stock</th>
              <th><span className="visually-hidden">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.title}</td>
                <td>{p.category}</td>
                <td className="text-end">{formatearPrecio(p.price)}</td>
                <td className="text-end">{p.stock}</td>
                <td className="text-end text-nowrap">
                  <Button size="sm" variant="outline-dark" className="me-2" onClick={() => abrirEditar(p)} aria-label={`Editar ${p.title}`}>
                    Editar
                  </Button>
                  <Button size="sm" variant="outline-danger" onClick={() => setAEliminar(p)} aria-label={`Eliminar ${p.title}`}>
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* Formulario de crear / editar */}
      <Modal show={modal} onHide={() => setModal(false)} centered>
        <Form onSubmit={guardar} noValidate>
          <Modal.Header closeButton>
            <Modal.Title>{editando ? 'Editar producto' : 'Nuevo producto'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {errorForm && <Alert variant="danger">{errorForm}</Alert>}
            {campo('title', 'Título', { placeholder: 'Ej: Playmat' })}
            {campo('description', 'Descripción', { as: 'textarea', rows: 3, placeholder: 'Describe el producto' })}
            {campo('price', 'Precio (CLP)', { type: 'number', min: 1, placeholder: '12990' })}
            {campo('stock', 'Stock', { type: 'number', min: 0, placeholder: '10' })}
            <Form.Group className="mb-3" controlId="admin-category">
              <Form.Label>Categoría</Form.Label>
              <Form.Select name="category" value={valores.category} onChange={onChange} isInvalid={!!errores.category}>
                <option value="">Selecciona una categoría</option>
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{errores.category}</Form.Control.Feedback>
            </Form.Group>
            {campo('image', 'Imagen principal (ruta)', { placeholder: '/assets/img/Playmat1.png' })}
            <Form.Check
              type="checkbox"
              id="admin-featured"
              name="featured"
              label="Mostrar en productos destacados"
              checked={valores.featured}
              onChange={onChange}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setModal(false)}>Cancelar</Button>
            <Button type="submit" variant="dark">Guardar</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Confirmación de eliminación */}
      <Modal show={!!aEliminar} onHide={() => setAEliminar(null)} centered>
        <Modal.Header closeButton><Modal.Title>Eliminar producto</Modal.Title></Modal.Header>
        <Modal.Body>¿Seguro que quieres eliminar <strong>{aEliminar?.title}</strong>?</Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setAEliminar(null)}>Cancelar</Button>
          <Button variant="danger" onClick={eliminar}>Eliminar</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Admin;