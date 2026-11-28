// Validaciones de formularios. Devuelven { campo: 'mensaje' }, vacío si todo está bien.

export const esEmailValido = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor ?? '');

export function validarLogin({ email, password }) {
  const errores = {};
  if (!email) errores.email = 'El correo es obligatorio.';
  else if (!esEmailValido(email)) errores.email = 'Ingresa un correo válido.';
  if (!password) errores.password = 'La contraseña es obligatoria.';
  return errores;
}

export function validarRegistro({ nombre, email, password, confirmacion }) {
  const errores = {};
  if (!nombre?.trim()) errores.nombre = 'El nombre es obligatorio.';
  if (!email) errores.email = 'El correo es obligatorio.';
  else if (!esEmailValido(email)) errores.email = 'Ingresa un correo válido.';
  if (!password) errores.password = 'La contraseña es obligatoria.';
  else if (password.length < 6) errores.password = 'La contraseña debe tener al menos 6 caracteres.';
  if (confirmacion !== password) errores.confirmacion = 'Las contraseñas no coinciden.';
  return errores;
}

export function validarContacto({ nombre, email, mensaje }) {
  const errores = {};
  if (!nombre?.trim()) errores.nombre = 'El nombre es obligatorio.';
  if (!esEmailValido(email)) errores.email = 'Ingresa un correo válido.';
  if (!mensaje || mensaje.trim().length < 10) errores.mensaje = 'El mensaje debe tener al menos 10 caracteres.';
  return errores;
}

export function validarProducto({ nombre, categoria, precio, stock, imagen }) {
  const errores = {};
  if (!nombre?.trim()) errores.nombre = 'El nombre es obligatorio.';
  if (!categoria) errores.categoria = 'Elige una categoría.';
  if (!(Number(precio) > 0)) errores.precio = 'El precio debe ser mayor a 0.';
  if (!(Number.isInteger(Number(stock)) && Number(stock) >= 0)) errores.stock = 'El stock debe ser un entero desde 0.';
  if (!imagen?.trim()) errores.imagen = 'La URL de la imagen es obligatoria.';
  return errores;
}
