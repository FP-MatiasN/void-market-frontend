import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartContext } from './CartContext';

const CLAVE = 'ctrlchaos_carrito';

function cargar() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE));
        return Array.isArray(datos) ? datos : [];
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
        const stock = Number(producto.stockPorTalla?.[talla] ?? 0);

        if (stock <= 0 || !Number.isInteger(cantidad) || cantidad <= 0) {
            return;
        }

        setCart((actual) => {
            const key = `${producto.id}-${talla}`;
            const existente = actual.find((linea) => linea.key === key);

            const nuevaLinea = {
                key,
                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.imagen,
                talla,
                stock,
                cantidad: Math.min(
                    (existente?.cantidad ?? 0) + cantidad,
                    stock
                )
            };

            if (existente) {
                return actual.map((linea) =>
                    linea.key === key ? nuevaLinea : linea
                );
            }

            return [...actual, nuevaLinea];
        });
    }, []);

    const removeFromCart = useCallback((key) => {
        setCart((actual) =>
            actual.filter((linea) => linea.key !== key)
        );
    }, []);

    const changeQuantity = useCallback((key, cantidad) => {
        if (!Number.isFinite(cantidad)) return;

        setCart((actual) =>
            actual.map((linea) =>
                linea.key === key
                    ? {
                        ...linea,
                        cantidad: Math.max(
                            1,
                            Math.min(Math.trunc(cantidad), linea.stock)
                        )
                    }
                    : linea
            )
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
            totalItems: cart.reduce(
                (suma, linea) => suma + linea.cantidad, 0
            ),
            totalPrice: cart.reduce(
                (suma, linea) => suma + linea.precio * linea.cantidad, 0
            )
        }),
        [
            cart,
            addToCart,
            removeFromCart,
            changeQuantity,
            clearCart
        ]
    );

    return (
        <CartContext.Provider value={valor}>
            {children}
        </CartContext.Provider>
    );
}