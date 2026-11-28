import api from './api';

export async function obtenerPerfil() {
  const { data } = await api.get('/usuarios/me');
  return data;
}

export async function actualizarPerfil({ nombre, telefono, direccion }) {
  const { data } = await api.put('/usuarios/me', { nombre, telefono, direccion });
  return data;
}