// Formatea un número como pesos chilenos: 24990 -> $24.990
export function formatPrice(valor) {
  return `$${Number(valor ?? 0).toLocaleString('es-CL')}`;
}
