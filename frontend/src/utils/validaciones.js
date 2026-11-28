const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{3,100}$/;
const REGEX_EMAIL = /^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/;
const REGEX_PASSWORD = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

export function validarNombre(valor = '') {
    if (!valor.trim()) return 'El nombre es obligatorio.';
    if (!REGEX_NOMBRE.test(valor.trim())) return 'Ingresa un nombre válido (solo letras, mínimo 3 caracteres).';
    return '';
}

export function validarEmail(valor = '') {
    if (!valor.trim()) return 'El correo electrónico es obligatorio.';
    if (!REGEX_EMAIL.test(valor.trim())) return 'Ingresa un correo electrónico con formato válido.';
    return '';
}

export function validarPassword(valor = '') {
    if (!valor) return 'La contraseña es obligatoria.';
    if (!REGEX_PASSWORD.test(valor)) return 'Debe tener 8+ caracteres, una mayúscula y un número.';
    return '';
}

export function validarConfirmPassword(valor = '', password = '') {
    if (!valor) return 'Debes confirmar la contraseña.';
    if (valor !== password) return 'Las contraseñas no coinciden.';
    return '';
}

export function validarPasswordLogin(valor = '') {
    if (!valor) return 'La contraseña es obligatoria.';
    if (valor.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
    return '';
}

export function validarMensaje(valor = '') {
    if (!valor.trim()) return 'El mensaje es obligatorio.';
    return '';
}

export function hayErrores(errores) {
    return Object.values(errores).some(Boolean);
}


export function validarTitulo(valor = '') {
    if (!valor.trim()) return 'El título es obligatorio.';
    if (valor.trim().length < 3) return 'El título debe tener al menos 3 caracteres.';
    return '';
}

export function validarPrecio(valor) {
    if (valor === '' || valor === null || valor === undefined) return 'El precio es obligatorio.';
    const n = Number(valor);
    if (Number.isNaN(n) || n <= 0) return 'El precio debe ser un número mayor a 0.';
    if (!Number.isInteger(n)) return 'El precio debe ser un número entero (pesos).';
    return '';
}

export function validarStock(valor) {
    if (valor === '' || valor === null || valor === undefined) return 'El stock es obligatorio.';
    const n = Number(valor);
    if (!Number.isInteger(n) || n < 0) return 'El stock debe ser un entero mayor o igual a 0.';
    return '';
}

export function validarCategoria(valor = '') {
    return valor ? '' : 'Selecciona una categoría.';
}

export function validarImagen(valor = '') {
    if (!valor.trim()) return 'La ruta de la imagen es obligatoria.';
    if (!/^(\/|https?:\/\/)/.test(valor.trim())) return 'Debe comenzar con "/" o "http".';
    return '';
}

export function validarTelefono(valor = '') {
    if (!valor.trim()) return ''; // es opcional
    if (!/^\+?\d{8,12}$/.test(valor.trim())) return 'Ingresa un teléfono válido (8 a 12 dígitos).';
    return '';
}
