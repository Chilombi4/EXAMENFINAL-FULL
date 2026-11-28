import { fireEvent, screen, waitFor } from '@testing-library/react';

import Login from '../pages/Login';
import { crearAuthMock, renderizar } from './helpers';

const escribir = (etiqueta, valor) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

describe('Login', () => {
  it('no llama a login (mock) si el correo no es válido y muestra el error', () => {
    const { auth } = renderizar(<Login />, { ruta: '/login', path: '/login' });
    escribir('Correo Electrónico', 'ana@hotmail.com');
    escribir('Contraseña', '12345678');
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(auth.login).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresa un correo electrónico con formato válido.')).toBeInTheDocument();
  });

  it('llama a login con los datos y redirige al inicio si es correcto', async () => {
    const { auth } = renderizar(<Login />, { ruta: '/login', path: '/login' });
    escribir('Correo Electrónico', ' ana@duoc.cl ');
    escribir('Contraseña', 'Secreta123');
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    await waitFor(() => expect(screen.getByTestId('ubicacion')).toHaveTextContent('/'));
    expect(auth.login).toHaveBeenCalledWith('ana@duoc.cl', 'Secreta123');
  });

  it('muestra el error que devuelve login cuando las credenciales no existen', async () => {
    const auth = crearAuthMock({
      login: jest.fn().mockResolvedValue({ ok: false, error: 'Credenciales inválidas' }),
    });
    renderizar(<Login />, { auth, ruta: '/login', path: '/login' });
    escribir('Correo Electrónico', 'ana@duoc.cl');
    escribir('Contraseña', 'Secreta123');
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Credenciales inválidas')).toBeInTheDocument();
  });
});