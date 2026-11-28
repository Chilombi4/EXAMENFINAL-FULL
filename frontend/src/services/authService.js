import api from './api';

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data; // { token, id, nombre, email, rol }
}

export async function registrar({ nombre, email, password }) {
  const { data } = await api.post('/auth/register', { nombre, email, password });
  return data;
}