// Carrito. Cada línea es producto + talla (key = "id-talla"), no deja pasar el stock
// y se guarda en localStorage para que no se pierda al recargar.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartContext } from './CartContext';

const CLAVE = 'carrito';

function cargar() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? [];
  } catch {
    return [];
  }
}

export default function CartProvider({ children }) {
  const [cart, setCart] = useState(cargar);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(cart));
  }, [cart]);

  const addToCart = useCallback((producto, talla, cantidad = 1) => {
    setCart((actual) => {
      const key = `${producto.id}-${talla}`;
      const existente = actual.find((linea) => linea.key === key);
      if (existente) {
        return actual.map((linea) =>
          linea.key === key ? { ...linea, cantidad: Math.min(linea.cantidad + cantidad, producto.stock) } : linea,
        );
      }
      return [
        ...actual,
        {
          key,
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen: producto.imagen,
          talla,
          stock: producto.stock,
          cantidad: Math.min(cantidad, producto.stock),
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((actual) => actual.filter((linea) => linea.key !== key));
  }, []);

  const changeQuantity = useCallback((key, cantidad) => {
    setCart((actual) =>
      actual.map((linea) =>
        linea.key === key ? { ...linea, cantidad: Math.max(1, Math.min(cantidad, linea.stock)) } : linea,
      ),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const valor = useMemo(
    () => ({
      cart,
      addToCart,
      removeFromCart,
      changeQuantity,
      clearCart,
      totalItems: cart.reduce((suma, linea) => suma + linea.cantidad, 0),
      totalPrice: cart.reduce((suma, linea) => suma + linea.precio * linea.cantidad, 0),
    }),
    [cart, addToCart, removeFromCart, changeQuantity, clearCart],
  );

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}
