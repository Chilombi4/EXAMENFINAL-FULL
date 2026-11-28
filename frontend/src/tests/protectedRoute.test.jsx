import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import ProtectedRoute from '../components/ProtectedRoute';
import { AuthContext } from '../context/AuthContext';
import { ADMIN_MOCK, USUARIO_MOCK, crearAuthMock } from './helpers';

const montar = (usuario, roles) =>
  render(
    <AuthContext.Provider value={crearAuthMock({ usuario })}>
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={<ProtectedRoute roles={roles}><p>Panel privado</p></ProtectedRoute>}
          />
          <Route path="/login" element={<p>Pantalla de login</p>} />
          <Route path="/no-autorizado" element={<p>Sin permisos</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );

describe('ProtectedRoute', () => {
  it('sin sesión redirige a /login', () => {
    montar(null, ['ADMIN']);
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
    expect(screen.queryByText('Panel privado')).not.toBeInTheDocument();
  });

  it('con un rol incorrecto redirige a /no-autorizado', () => {
    montar(USUARIO_MOCK, ['ADMIN']);
    expect(screen.getByText('Sin permisos')).toBeInTheDocument();
    expect(screen.queryByText('Panel privado')).not.toBeInTheDocument();
  });

  it('con el rol correcto muestra el contenido privado', () => {
    montar(ADMIN_MOCK, ['ADMIN']);
    expect(screen.getByText('Panel privado')).toBeInTheDocument();
  });

  it('si no se exige un rol, basta con tener sesión', () => {
    montar(USUARIO_MOCK, undefined);
    expect(screen.getByText('Panel privado')).toBeInTheDocument();
  });
});
