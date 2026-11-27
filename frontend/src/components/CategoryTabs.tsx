import type { Category } from '../types/index.ts';

interface CategoryTabsProps {
  categories: Category[];
  activeSlug: string | null;
  onChange: (slug: string | null) => void;
}

export function CategoryTabs({ categories, activeSlug, onChange }: CategoryTabsProps) {
  return (
    <nav className="category-tabs" aria-label="Categorías">
      <button
        type="button"
        className={`chip ${activeSlug === null ? 'chip--active' : ''}`}
        aria-pressed={activeSlug === null}
        onClick={() => onChange(null)}
      >
        Todos
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={`chip ${activeSlug === category.slug ? 'chip--active' : ''}`}
          aria-pressed={activeSlug === category.slug}
          onClick={() => onChange(category.slug)}
        >
          {category.name}
        </button>
      ))}
    </nav>
  );
}
