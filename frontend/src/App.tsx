import { useCallback, useMemo, useState } from 'react';
import {
  BankAccounts,
  CartBar,
  CategoryTabs,
  Hero,
  HowToOrder,
  ProductCard,
  ProductCardSkeleton,
  ProductDetailModal,
  SweetPointLogo,
} from './components/index.ts';
import { useCart, useCatalog } from './hooks/index.ts';
import type { Category, Product } from './types/index.ts';

const SKELETON_COUNT = 4;

export function App() {
  const { state, reload } = useCatalog();
  const { addItem, totalItems, subtotal } = useCart();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const data = state.status === 'success' ? state.data : null;
  const categories = useMemo(() => data?.categories ?? [], [data]);
  const products = useMemo(() => data?.products ?? [], [data]);

  const categoriesById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) map.set(category.id, category);
    return map;
  }, [categories]);

  const activeCategory = useMemo(
    () => (activeSlug === null ? null : (categories.find((c) => c.slug === activeSlug) ?? null)),
    [activeSlug, categories],
  );

  const visibleProducts = useMemo(() => {
    if (activeSlug === null) return products;
    return activeCategory === null
      ? []
      : products.filter((p) => p.categoryId === activeCategory.id);
  }, [activeSlug, activeCategory, products]);

  const handleSelectCategory = useCallback((slug: string | null) => {
    setActiveSlug(slug);
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const closeModal = useCallback(() => setSelectedProduct(null), []);

  return (
    <>
      <main className="app-shell">
        {data?.source === 'demo' && (
          <p className="demo-notice">
            Modo demo: Supabase no está configurado en <code>frontend/.env</code>; se muestran datos de ejemplo.
          </p>
        )}

        <Hero
          categories={categories}
          deliveryNote={data?.settings?.deliveryZoneNote ?? null}
          onSelectCategory={handleSelectCategory}
        />

        <section className="section" id="catalogo" aria-labelledby="catalog-title">
          <h2 id="catalog-title" className="section__title section__title--center">
            {activeCategory !== null ? activeCategory.name : 'Nuestro Catálogo'}
          </h2>

          {categories.length > 0 && (
            <CategoryTabs categories={categories} activeSlug={activeSlug} onChange={handleSelectCategory} />
          )}

          {activeCategory?.defaultInclusions != null && (
            <p className="category-banner">{activeCategory.defaultInclusions}</p>
          )}

          {state.status === 'error' && (
            <div className="error-box" role="alert">
              <p>{state.message}</p>
              <button type="button" className="btn btn--primary" onClick={reload}>
                Reintentar
              </button>
            </div>
          )}

          <div className="product-grid" aria-busy={state.status === 'loading'}>
            {state.status === 'loading' &&
              Array.from({ length: SKELETON_COUNT }, (_, index) => <ProductCardSkeleton key={index} />)}
            {state.status === 'success' &&
              visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={categoriesById.get(product.categoryId)}
                  onOpen={setSelectedProduct}
                />
              ))}
          </div>

          {state.status === 'success' && visibleProducts.length === 0 && (
            <p className="empty-state">No hay productos disponibles en esta categoría por ahora.</p>
          )}
        </section>

        <HowToOrder minAdvanceDays={data?.settings?.minAdvanceDays ?? 3} />
        <BankAccounts accounts={data?.settings?.bankAccounts ?? []} />

        <footer className="footer">
          <SweetPointLogo size="sm" />
          <p>© {new Date().getFullYear()} Sweet Point · Santo Domingo, República Dominicana</p>
        </footer>
      </main>

      <CartBar totalItems={totalItems} subtotal={subtotal} />

      {selectedProduct !== null && (
        <ProductDetailModal
          product={selectedProduct}
          category={categoriesById.get(selectedProduct.categoryId)}
          onClose={closeModal}
          onAddToCart={addItem}
        />
      )}
    </>
  );
}

export default App;
