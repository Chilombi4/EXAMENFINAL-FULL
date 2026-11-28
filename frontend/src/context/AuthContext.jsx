import { createContext, useContext, useState } from 'react';

import { borrar, guardar, leer } from '../data/almacenamiento';
import { CLAVE_TOKEN, mensajeError } from '../services/api';
import * as authService from '../services/authService';
import * as usuarioService from '../services/usuarioService';

export const AuthContext = createContext(null);

const CLAVE_SESION = 'usuarioActivo';

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => leer(CLAVE_SESION, null, window.sessionStorage));

  const registrar = async (datos) => {
    try {
      await authService.registrar(datos);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: mensajeError(e, 'No se pudo completar el registro.') };
    }
  };

  const login = async (email, password) => {
    try {
      const { token, ...datos } = await authService.login(email, password);
      window.sessionStorage.setItem(CLAVE_TOKEN, token);
      guardar(CLAVE_SESION, datos, window.sessionStorage); // { id, nombre, email, rol }
      setUsuario(datos);
      return { ok: true, usuario: datos };
    } catch (e) {
      return { ok: false, error: mensajeError(e, 'No se pudo iniciar sesión.') };
    }
  };

  const logout = () => {
    window.sessionStorage.removeItem(CLAVE_TOKEN);
    borrar(CLAVE_SESION, window.sessionStorage);
    setUsuario(null);
  };

  const actualizarPerfil = async (cambios) => {
    try {
      const actualizado = await usuarioService.actualizarPerfil(cambios);
      const nuevo = { ...usuario, nombre: actualizado.nombre };
      guardar(CLAVE_SESION, nuevo, window.sessionStorage);
      setUsuario(nuevo);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: mensajeError(e, 'No se pudo actualizar el perfil.') };
    }
  };

  return (
    <AuthContext.Provider value={{ usuario, registrar, login, logout, actualizarPerfil }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}