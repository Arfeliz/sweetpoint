import type { Category, Product } from '../types/index.ts';
import { ProductCard } from './ProductCard.tsx';

interface OffersSectionProps {
  offerCategory: Category | undefined;
  offers: Product[];
  onOpenProduct: (product: Product) => void;
  onViewAllOffers: () => void;
}

export function OffersSection({
  offerCategory,
  offers,
  onOpenProduct,
  onViewAllOffers,
}: OffersSectionProps) {
  if (offers.length === 0) return null;

  return (
    <section className="section offers-section" id="ofertas" aria-labelledby="offers-title">
      <div className="offers-section__header">
        <div>
          <span className="offers-section__badge">🏷️ Promociones vigentes</span>
          <h2 id="offers-title" className="section__title offers-section__title">
            Ofertas Especiales
          </h2>
          {offerCategory?.defaultInclusions != null && (
            <p className="offers-section__subtitle">{offerCategory.defaultInclusions}</p>
          )}
        </div>
        <button type="button" className="btn btn--soft btn--sm" onClick={onViewAllOffers}>
          Ver todas las ofertas →
        </button>
      </div>

      <div className="product-grid">
        {offers.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            category={offerCategory}
            onOpen={onOpenProduct}
          />
        ))}
      </div>
    </section>
  );
}
