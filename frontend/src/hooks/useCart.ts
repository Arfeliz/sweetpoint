import { useCallback, useMemo, useState } from 'react';
import type { CartItem, Product, SelectedOptions } from '../types/index.ts';

function buildKey(productId: string, options: SelectedOptions): string {
  const parts = Object.keys(options)
    .sort()
    .map((name) => `${name}=${options[name] ?? ''}`);
  return [productId, ...parts].join('|');
}

/**
 * Estado mínimo del carrito para el catálogo (agregar y totales).
 * La gestión completa (cantidades, persistencia, formulario y envío por
 * WhatsApp) corresponde al entregable del especialista-carrito-whatsapp.
 */
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback((product: Product, selectedOptions: SelectedOptions) => {
    const key = buildKey(product.id, selectedOptions);
    setItems((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing !== undefined) {
        return current.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, { key, product, selectedOptions, quantity: 1 }];
    });
  }, []);

  const totals = useMemo(
    () =>
      items.reduce(
        (acc, item) => ({
          count: acc.count + item.quantity,
          subtotal: acc.subtotal + item.product.price * item.quantity,
        }),
        { count: 0, subtotal: 0 },
      ),
    [items],
  );

  return { items, addItem, totalItems: totals.count, subtotal: totals.subtotal };
}
