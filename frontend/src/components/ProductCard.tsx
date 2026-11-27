import type { Category, Product } from '../types/index.ts';
import { formatPrice } from '../utils/format.ts';
import { DeliveryBadge } from './DeliveryBadge.tsx';
import { ProductImage } from './ProductImage.tsx';

interface ProductCardProps {
  product: Product;
  category: Category | undefined;
  onOpen: (product: Product) => void;
}

const MAX_SUMMARY_ITEMS = 3;

export function ProductCard({ product, category, onOpen }: ProductCardProps) {
  const summary = product.itemsIncluded.slice(0, MAX_SUMMARY_ITEMS);
  const remaining = product.itemsIncluded.length - summary.length;

  return (
    <article className="product-card">
      <button type="button" className="product-card__media" onClick={() => onOpen(product)}>
        <ProductImage src={product.imageUrl} alt={product.name} />
      </button>
      <div className="product-card__body">
        {category !== undefined && <DeliveryBadge includesDelivery={category.includesDelivery} />}
        <h3 className="product-card__title">{product.name}</h3>
        <p className="product-card__price">{formatPrice(product.price)}</p>
        {summary.length > 0 && (
          <ul className="product-card__items">
            {summary.map((item) => (
              <li key={item}>{item}</li>
            ))}
            {remaining > 0 && <li className="product-card__more">+ {remaining} más</li>}
          </ul>
        )}
        <button type="button" className="btn btn--primary btn--block" onClick={() => onOpen(product)}>
          Ver detalle
        </button>
      </div>
    </article>
  );
}
