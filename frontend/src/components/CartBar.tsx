import { formatPrice } from '../utils/format.ts';

interface CartBarProps {
  totalItems: number;
  subtotal: number;
}

export function CartBar({ totalItems, subtotal }: CartBarProps) {
  if (totalItems === 0) return null;

  return (
    <div className="cart-bar" role="status" aria-live="polite">
      <div className="cart-bar__info">
        <span className="cart-bar__count">
          🛒 {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
        </span>
        <span className="cart-bar__total">{formatPrice(subtotal)}</span>
      </div>
      <span className="cart-bar__hint">Tu pedido</span>
    </div>
  );
}
