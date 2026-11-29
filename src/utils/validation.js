export const esEmailValido = (valor) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor ?? '');

export function validarLogin({ email, password }) {
    const errores = {};

    if (!email) {
        errores.email = 'El correo es obligatorio.';
    } else if (!esEmailValido(email) || email.length > 50) {
        errores.email = 'Ingresa un correo válido.';
    }

    if (!password) {
        errores.password = 'La contraseña es obligatoria.';
    } else if (new TextEncoder().encode(password).length > 72) {
        errores.password = 'La contraseña es demasiado larga.';
    }

    return errores;
}

export function validarRegistro({
    nombre,
    apellido,
    email,
    password,
    confirmacion
}) {
    const errores = validarLogin({ email, password });

    if (!nombre?.trim()) {
        errores.nombre = 'El nombre es obligatorio.';
    } else if (nombre.trim().length > 20) {
        errores.nombre = 'Máximo 20 caracteres.';
    }

    if (!apellido?.trim()) {
        errores.apellido = 'El apellido es obligatorio.';
    } else if (apellido.trim().length > 20) {
        errores.apellido = 'Máximo 20 caracteres.';
    }

    if (password && password.length < 8) {
        errores.password = 'La contraseña debe tener al menos 8 caracteres.';
    }

    if (!confirmacion) {
        errores.confirmacion = 'Confirma tu contraseña.';
    } else if (confirmacion !== password) {
        errores.confirmacion = 'Las contraseñas no coinciden.';
    }

    return errores;
}

export function validarContacto({ nombre, email, mensaje }) {
    const errores = {};

    if (!nombre?.trim()) {
        errores.nombre = 'El nombre es obligatorio.';
    }

    if (!esEmailValido(email)) {
        errores.email = 'Ingresa un correo válido.';
    }

    if (!mensaje || mensaje.trim().length < 10) {
        errores.mensaje = 'El mensaje debe tener al menos 10 caracteres.';
    }

    return errores;
}

export function validarProducto({
    nombre,
    categoria,
    precio,
    stock,
    imagen
}) {
    const errores = {};

    if (!nombre?.trim()) {
        errores.nombre = 'El nombre es obligatorio.';
    }

    if (!categoria) {
        errores.categoria = 'Elige una categoría.';
    }

    if (!(Number(precio) > 0)) {
        errores.precio = 'El precio debe ser mayor a 0.';
    }

    if (!(Number.isInteger(Number(stock)) && Number(stock) >= 0)) {
        errores.stock = 'El stock debe ser un entero desde 0.';
    }

    if (!imagen?.trim()) {
        errores.imagen = 'La URL de la imagen es obligatoria.';
    }

    return errores;
}