import { Link } from 'react-router-dom';
import type { Category } from '../types/index.ts';

interface CategoryTabsProps {
  categories: Category[];
  activeSlug: string | null;
  onChange: (slug: string | null) => void;
}

export function CategoryTabs({ categories, activeSlug, onChange }: CategoryTabsProps) {
  return (
    <nav className="category-tabs" aria-label="Categorías">
      <Link
        to="/"
        className={`chip ${activeSlug === null ? 'chip--active' : ''}`}
        aria-current={activeSlug === null ? 'page' : undefined}
        onClick={(event) => {
          event.preventDefault();
          onChange(null);
        }}
      >
        Todos
      </Link>
      {categories.map((category) => {
        const isOffer = category.slug === 'ofertas';
        const target = isOffer ? '/ofertas' : `/categoria/${category.slug}`;
        const isActive = activeSlug === category.slug;

        return (
          <Link
            key={category.id}
            to={target}
            className={`chip ${isOffer ? 'chip--offer' : ''} ${isActive ? 'chip--active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={(event) => {
              event.preventDefault();
              onChange(category.slug);
            }}
          >
            {isOffer ? `🏷️ ${category.name}` : category.name}
          </Link>
        );
      })}
    </nav>
  );
}
