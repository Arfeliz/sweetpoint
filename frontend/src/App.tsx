import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import {
  BankAccounts,
  CartBar,
  CategoryTabs,
  Footer,
  Hero,
  HowToOrder,
  OffersSection,
  ProductCard,
  ProductCardSkeleton,
  ProductDetailModal,
} from './components/index.ts';
import { AdminDashboard, AdminLogin, ProtectedRoute } from './components/admin/index.ts';
import { useAdminAuth, useCart, useCatalog } from './hooks/index.ts';
import type { Category, Product } from './types/index.ts';

const SKELETON_COUNT = 4;

interface PublicCatalogProps {
  forcedCategorySlug?: string;
}

function PublicCatalog({ forcedCategorySlug }: PublicCatalogProps) {
  const { slug: routeSlug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { state, reload } = useCatalog();
  const { addItem, totalItems, subtotal } = useCart();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const activeSlug = forcedCategorySlug ?? routeSlug ?? null;

  const data = state.status === 'success' ? state.data : null;
  const categories = useMemo(
    () =>
      [...(data?.categories ?? [])].sort(
        (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
      ),
    [data],
  );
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

  const offerCategory = useMemo(
    () => categories.find((c) => c.slug === 'ofertas'),
    [categories],
  );

  const offerProducts = useMemo(
    () =>
      offerCategory === undefined
        ? []
        : products.filter((p) => p.categoryId === offerCategory.id),
    [offerCategory, products],
  );

  useEffect(() => {
    if (activeSlug !== null && state.status === 'success') {
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeSlug, state.status]);

  const handleSelectCategory = useCallback(
    (slug: string | null) => {
      if (slug === null) {
        navigate('/');
      } else if (slug === 'ofertas') {
        navigate('/ofertas');
      } else if (categories.some((c) => c.slug === slug)) {
        navigate(`/categoria/${slug}`);
      } else {
        navigate('/');
      }
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [categories, navigate],
  );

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
          settings={data?.settings ?? null}
          loading={state.status === 'loading'}
          onSelectCategory={handleSelectCategory}
        />

        {activeSlug === null && state.status === 'success' && (
          <OffersSection
            offerCategory={offerCategory}
            offers={offerProducts}
            onOpenProduct={setSelectedProduct}
            onViewAllOffers={() => handleSelectCategory('ofertas')}
          />
        )}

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

        <Footer
          whatsappNumber={data?.settings?.whatsappNumber ?? null}
          onSelectCategory={handleSelectCategory}
        />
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

function AdminLoginRoute() {
  const auth = useAdminAuth();
  return <AdminLogin auth={auth} />;
}

function AdminDashboardRoute() {
  const auth = useAdminAuth();
  return (
    <ProtectedRoute auth={auth}>
      <AdminDashboard auth={auth} />
    </ProtectedRoute>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicCatalog />} />
      <Route path="/categoria/:slug" element={<PublicCatalog />} />
      <Route path="/ofertas" element={<PublicCatalog forcedCategorySlug="ofertas" />} />
      <Route path="/admin/login" element={<AdminLoginRoute />} />
      <Route path="/admin/*" element={<AdminDashboardRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
