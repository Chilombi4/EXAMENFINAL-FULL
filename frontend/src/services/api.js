import axios from 'axios';

export const CLAVE_TOKEN = 'pp_token';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = window.sessionStorage.getItem(CLAVE_TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function mensajeError(error, porDefecto = 'Ocurrió un error. Intenta nuevamente.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.request && !error.response) return 'No se pudo conectar con el servidor.';
  return porDefecto;
}

export default api;