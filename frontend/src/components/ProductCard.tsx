import type { Category, Product } from '../types/index.ts';
import { formatPrice } from '../utils/format.ts';
import { DeliveryBadge } from './DeliveryBadge.tsx';
import { ProductImage } from './ProductImage.tsx';

interface ProductCardProps {
  product: Product;
  category: Category | undefined;
  onOpen: (product: Product) => void;
}

const MAX_SUMMARY_ITEMS = 4;

export function ProductCard({ product, category, onOpen }: ProductCardProps) {
  const summary = product.itemsIncluded.slice(0, MAX_SUMMARY_ITEMS);
  const remaining = product.itemsIncluded.length - summary.length;

  return (
    <article className="product-card">
      <button type="button" className="product-card__media" onClick={() => onOpen(product)}>
        <ProductImage src={product.imageUrl} alt={product.name} />
        <span className="price-tag" aria-label={`Precio ${formatPrice(product.price)}`}>
          <span className="price-tag__currency">RD$</span>
          <span className="price-tag__amount">{formatPrice(product.price).replace('RD$ ', '')}</span>
        </span>
      </button>

      <div className="product-card__body">
        <div className="product-card__meta">
          {category !== undefined && <span className="product-card__category">{category.name}</span>}
          {category !== undefined && <DeliveryBadge includesDelivery={category.includesDelivery} />}
        </div>

        <h3 className="product-card__title">{product.name}</h3>

        {summary.length > 0 && (
          <div className="cocoa-box">
            <ul className="product-card__items">
              {summary.map((item) => (
                <li key={item}>{item}</li>
              ))}
              {remaining > 0 && <li className="product-card__more">+ {remaining} detalles más</li>}
            </ul>
          </div>
        )}

        <button type="button" className="btn btn--primary btn--block" onClick={() => onOpen(product)}>
          Ver detalle y pedir
        </button>
      </div>
    </article>
  );
}
