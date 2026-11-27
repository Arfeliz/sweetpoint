import type { Category } from '../types/index.ts';
import { SweetPointLogo } from './SweetPointLogo.tsx';

interface HeroProps {
  categories: Category[];
  deliveryNote: string | null;
  onSelectCategory: (slug: string) => void;
}

export function Hero({ categories, deliveryNote, onSelectCategory }: HeroProps) {
  return (
    <header className="hero" aria-labelledby="hero-title">
      <div className="hero__inner">
        <SweetPointLogo size="lg" />
        <p className="hero__eyebrow">Desayunos, bandejas y cajitas artesanales</p>
        <h1 id="hero-title" className="hero__title">
          Catálogo de Bandejas
        </h1>
        <p className="hero__subtitle">
          Detalles dulces y desayunos hechos con amor para sorprender en cada ocasión especial en Santo Domingo.
        </p>

        <div className="hero__actions">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className="btn btn--soft"
              onClick={() => onSelectCategory(category.slug)}
            >
              {category.name}
            </button>
          ))}
        </div>

        {deliveryNote !== null && (
          <div className="hero__banner">
            <strong>Todas nuestras bandejas incluyen:</strong>
            <span>
              Caja de acetato, lazo, globo metálico, tarjeta dedicatoria · {deliveryNote}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
