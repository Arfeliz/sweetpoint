import type { Category } from '../types/index.ts';

interface HeroProps {
  categories: Category[];
  deliveryNote: string | null;
  onSelectCategory: (slug: string) => void;
}

export function Hero({ categories, deliveryNote, onSelectCategory }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <p className="hero__eyebrow">Desayunos y detalles dulces</p>
      <h1 id="hero-title" className="hero__title">
        Sweet <span>Point</span>
      </h1>
      <p className="hero__subtitle">
        Sorprende a quien quieres con una bandeja o cajita hecha con amor en Santo Domingo.
      </p>
      {deliveryNote !== null && <p className="hero__note">🚚 {deliveryNote}</p>}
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
    </section>
  );
}
