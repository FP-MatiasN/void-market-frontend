// Fecha y hora en formato chileno: 20-11-2026, 15:30:00
export const formatFecha = (fecha) => (fecha ? new Date(fecha).toLocaleString('es-CL') : '—');
