import api, { CLAVE_TOKEN, mensajeError } from '../services/api';

describe('Cliente Axios: interceptor y mensajes de error', () => {
  beforeEach(() => window.sessionStorage.clear());

  // Ejecuta directamente el interceptor de petición registrado en api.js
  const interceptor = (config) => api.interceptors.request.handlers[0].fulfilled(config);

  it('adjunta Authorization: Bearer <token> cuando hay sesión', () => {
    window.sessionStorage.setItem(CLAVE_TOKEN, 'abc123');
    expect(interceptor({ headers: {} }).headers.Authorization).toBe('Bearer abc123');
  });

  it('no adjunta Authorization si no hay sesión', () => {
    expect(interceptor({ headers: {} }).headers.Authorization).toBeUndefined();
  });

  it('mensajeError usa el mensaje JSON que envía el backend', () => {
    const error = { response: { data: { message: 'Credenciales inválidas' } } };
    expect(mensajeError(error)).toBe('Credenciales inválidas');
  });

  it('mensajeError avisa cuando no hay conexión con el servidor', () => {
    expect(mensajeError({ request: {} })).toBe('No se pudo conectar con el servidor.');
  });

  it('mensajeError usa el texto por defecto en otros casos', () => {
    expect(mensajeError({}, 'Fallo')).toBe('Fallo');
  });
});