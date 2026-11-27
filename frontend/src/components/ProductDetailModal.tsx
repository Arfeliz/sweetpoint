import { useEffect, useState } from 'react';
import type { Category, Product, SelectedOptions } from '../types/index.ts';
import { formatPrice } from '../utils/format.ts';
import { DeliveryBadge } from './DeliveryBadge.tsx';
import { ProductImage } from './ProductImage.tsx';

interface ProductDetailModalProps {
  product: Product;
  category: Category | undefined;
  onClose: () => void;
  onAddToCart: (product: Product, selectedOptions: SelectedOptions) => void;
}

function initialSelections(product: Product): SelectedOptions {
  const selections: SelectedOptions = {};
  for (const option of product.options) {
    const first = option.choices[0];
    if (first !== undefined) selections[option.name] = first;
  }
  return selections;
}

export function ProductDetailModal({ product, category, onClose, onAddToCart }: ProductDetailModalProps) {
  const [selections, setSelections] = useState<SelectedOptions>(() => initialSelections(product));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleAdd = () => {
    onAddToCart(product, selections);
    onClose();
  };

  return (
    <div className="modal" role="presentation" onClick={onClose}>
      <div
        className="modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal__close" aria-label="Cerrar" onClick={onClose}>
          ✕
        </button>
        <ProductImage src={product.imageUrl} alt={product.name} className="modal__image" />
        <div className="modal__content">
          {category !== undefined && <DeliveryBadge includesDelivery={category.includesDelivery} />}
          <h2 id="product-detail-title" className="modal__title">
            {product.name}
          </h2>
          <p className="modal__price">{formatPrice(product.price)}</p>
          {product.description !== null && <p className="modal__description">{product.description}</p>}

          {product.itemsIncluded.length > 0 && (
            <section>
              <h3 className="modal__subtitle">Incluye</h3>
              <ul className="check-list">
                {product.itemsIncluded.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {category?.defaultInclusions != null && (
            <p className="modal__inclusions">🎀 {category.defaultInclusions}</p>
          )}

          {product.options.map((option) => (
            <fieldset key={option.name} className="option-group">
              <legend>{option.name}</legend>
              <div className="option-group__choices">
                {option.choices.map((choice) => (
                  <label
                    key={choice}
                    className={`option-pill ${selections[option.name] === choice ? 'option-pill--active' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`${product.id}-${option.name}`}
                      value={choice}
                      checked={selections[option.name] === choice}
                      onChange={() => setSelections((current) => ({ ...current, [option.name]: choice }))}
                    />
                    {choice}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="modal__footer">
          <button type="button" className="btn btn--primary btn--block btn--lg" onClick={handleAdd}>
            Agregar al carrito · {formatPrice(product.price)}
          </button>
        </div>
      </div>
    </div>
  );
}
