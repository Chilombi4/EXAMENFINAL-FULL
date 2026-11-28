import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';

import { AuthProvider, useAuth } from '../context/AuthContext';
import * as authService from '../services/authService';

jest.mock('../services/authService');

// Componente de apoyo que usa el contexto real
const Panel = () => {
  const { usuario, login, logout } = useAuth();
  const [error, setError] = useState('');
  return (
    <div>
      <span data-testid="usuario">{usuario ? usuario.nombre : 'sin sesión'}</span>
      <span data-testid="error">{error}</span>
      <button
        onClick={async () => {
          const r = await login('ana@duoc.cl', 'Secreta123');
          if (!r.ok) setError(r.error);
        }}
      >
        entrar
      </button>
      <button onClick={logout}>salir</button>
    </div>
  );
};

const montar = () =>
  render(
    <AuthProvider>
      <Panel />
    </AuthProvider>,
  );

describe('AuthProvider', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    jest.resetAllMocks();
  });

  it('login correcto guarda el token y el usuario en sessionStorage', async () => {
    authService.login.mockResolvedValue({
      token: 'jwt-falso', id: 1, nombre: 'Ana', email: 'ana@duoc.cl', rol: 'CLIENTE',
    });
    montar();
    fireEvent.click(screen.getByText('entrar'));
    await waitFor(() => expect(screen.getByTestId('usuario')).toHaveTextContent('Ana'));
    expect(window.sessionStorage.getItem('pp_token')).toBe('jwt-falso');
    expect(JSON.parse(window.sessionStorage.getItem('usuarioActivo')).rol).toBe('CLIENTE');
  });

  it('login con error muestra el mensaje del backend y no guarda sesión', async () => {
    authService.login.mockRejectedValue({ response: { data: { message: 'Credenciales inválidas' } } });
    montar();
    fireEvent.click(screen.getByText('entrar'));
    await waitFor(() => expect(screen.getByTestId('error')).toHaveTextContent('Credenciales inválidas'));
    expect(screen.getByTestId('usuario')).toHaveTextContent('sin sesión');
    expect(window.sessionStorage.getItem('pp_token')).toBeNull();
  });

  it('logout borra el token y la sesión', async () => {
    authService.login.mockResolvedValue({
      token: 'jwt-falso', id: 1, nombre: 'Ana', email: 'ana@duoc.cl', rol: 'CLIENTE',
    });
    montar();
    fireEvent.click(screen.getByText('entrar'));
    await waitFor(() => expect(screen.getByTestId('usuario')).toHaveTextContent('Ana'));
    fireEvent.click(screen.getByText('salir'));
    expect(screen.getByTestId('usuario')).toHaveTextContent('sin sesión');
    expect(window.sessionStorage.getItem('pp_token')).toBeNull();
  });
});