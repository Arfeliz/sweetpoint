import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast, type AdminAuthState } from '../../hooks/index.ts';
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  fetchAdminCatalog,
  reorderCategories,
  saveStoreSettings,
  toggleProductAvailability,
  updateCategory,
  updateProduct,
  type CategoryPayload,
  type ProductPayload,
} from '../../services/admin.service.ts';
import type { Category, Product, StoreSettings } from '../../types/index.ts';
import { formatPrice } from '../../utils/format.ts';
import { ProductImage } from '../ProductImage.tsx';
import { SweetPointLogo } from '../SweetPointLogo.tsx';
import { CategoriesManager } from './CategoriesManager.tsx';
import { ProductFormModal } from './ProductFormModal.tsx';
import { StoreSettingsForm } from './StoreSettingsForm.tsx';
import { ToastContainer } from './ToastContainer.tsx';

interface AdminDashboardProps {
  auth: AdminAuthState;
}

type AdminTab = 'products' | 'categories' | 'settings';

function sortCategories(list: Category[]): Category[] {
  return [...list].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
  );
}

export function AdminDashboard({ auth }: AdminDashboardProps) {
  const navigate = useNavigate();
  const { toasts, showToast, dismissToast } = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminCatalog();
      setCategories(sortCategories(data.categories));
      setProducts(data.products);
      setSettings(data.settings);
    } catch (error: unknown) {
      showToast(
        'error',
        error instanceof Error ? error.message : 'No se pudieron cargar los datos del panel.',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const categoriesById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const cat of categories) map.set(cat.id, cat);
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (categoryFilter !== 'all' && product.categoryId !== categoryFilter) return false;
      if (query.length === 0) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        (product.description?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [products, categoryFilter, searchQuery]);

  const handleSaveProduct = async (payload: ProductPayload, existing: Product | null) => {
    if (existing === null) {
      const created = await createProduct(payload);
      setProducts((current) => [created, ...current]);
      showToast('success', `Producto "${created.name}" creado correctamente.`);
    } else {
      const updated = await updateProduct(existing.id, payload, existing.imageUrl);
      setProducts((current) => current.map((p) => (p.id === updated.id ? updated : p)));
      showToast('success', `Producto "${updated.name}" actualizado.`);
    }
  };

  const handleToggleAvailable = async (product: Product) => {
    const nextValue = !product.isAvailable;
    setProducts((current) =>
      current.map((p) => (p.id === product.id ? { ...p, isAvailable: nextValue } : p)),
    );
    try {
      const updated = await toggleProductAvailability(product.id, nextValue);
      setProducts((current) => current.map((p) => (p.id === updated.id ? updated : p)));
      showToast(
        'success',
        `"${updated.name}" ahora está ${updated.isAvailable ? 'visible' : 'oculto'}.`,
      );
    } catch (error: unknown) {
      setProducts((current) =>
        current.map((p) => (p.id === product.id ? { ...p, isAvailable: product.isAvailable } : p)),
      );
      showToast(
        'error',
        error instanceof Error ? error.message : 'No se pudo cambiar la disponibilidad.',
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (productToDelete === null) return;
    setDeleting(true);
    try {
      await deleteProduct(productToDelete);
      setProducts((current) => current.filter((p) => p.id !== productToDelete.id));
      showToast('success', `Producto "${productToDelete.name}" eliminado.`);
      setProductToDelete(null);
    } catch (error: unknown) {
      showToast(
        'error',
        error instanceof Error ? error.message : 'No se pudo eliminar el producto.',
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveCategory = async (payload: CategoryPayload, existing: Category | null) => {
    if (existing === null) {
      const created = await createCategory(payload);
      setCategories((current) => sortCategories([...current, created]));
      showToast('success', `Categoría "${created.name}" creada correctamente.`);
    } else {
      const updated = await updateCategory(existing.id, payload);
      setCategories((current) =>
        sortCategories(current.map((cat) => (cat.id === updated.id ? updated : cat))),
      );
      showToast('success', `Categoría "${updated.name}" actualizada.`);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    try {
      await deleteCategory(category.id);
      setCategories((current) => current.filter((cat) => cat.id !== category.id));
      showToast('success', `Categoría "${category.name}" eliminada.`);
    } catch (error: unknown) {
      showToast(
        'error',
        error instanceof Error ? error.message : 'No se pudo eliminar la categoría.',
      );
      throw error;
    }
  };

  const handleReorderCategories = async (orderedIds: string[]) => {
    try {
      const updated = await reorderCategories(orderedIds);
      setCategories(sortCategories(updated));
      showToast('success', 'Orden de categorías actualizado.');
    } catch (error: unknown) {
      showToast(
        'error',
        error instanceof Error ? error.message : 'No se pudo reordenar las categorías.',
      );
    }
  };

  const handleSaveSettings = async (
    nextSettings: StoreSettings,
    previousProfileImageUrl: string | null,
  ) => {
    try {
      const saved = await saveStoreSettings(nextSettings, previousProfileImageUrl);
      setSettings(saved);
      showToast('success', 'Configuración de la tienda guardada correctamente.');
    } catch (error: unknown) {
      showToast(
        'error',
        error instanceof Error ? error.message : 'No se pudo guardar la configuración.',
      );
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate('/admin/login', { replace: true });
    } catch (error: unknown) {
      showToast('error', error instanceof Error ? error.message : 'Error al cerrar sesión.');
    }
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar__brand">
          <SweetPointLogo size="sm" />
          <span className="admin-badge">Admin</span>
        </div>

        <div className="admin-topbar__actions">
          <button type="button" className="btn btn--soft btn--sm" onClick={() => navigate('/')}>
            Ver catálogo
          </button>
          <button
            type="button"
            className="btn btn--danger-soft btn--sm"
            onClick={() => void handleLogout()}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {!auth.isAdmin && (
        <div className="admin-alert admin-alert--warning" role="alert">
          Tu cuenta (<code>{auth.session?.user.email ?? 'sin correo'}</code>) inició sesión, pero aún
          no tiene <code>app_metadata.role = &quot;admin&quot;</code> en Supabase. Las políticas RLS
          bloquearán los cambios hasta que le asignes el rol admin (ver <code>GUIA_SUPABASE.md</code>
          ).
        </div>
      )}

      <nav className="admin-tabs" aria-label="Secciones del panel">
        <button
          type="button"
          className={`chip ${activeTab === 'products' ? 'chip--active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          📦 Productos ({products.length})
        </button>
        <button
          type="button"
          className={`chip ${activeTab === 'categories' ? 'chip--active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          🗂️ Categorías ({categories.length})
        </button>
        <button
          type="button"
          className={`chip ${activeTab === 'settings' ? 'chip--active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          ⚙️ Configuración de Tienda
        </button>
      </nav>

      {loading ? (
        <div className="admin-card admin-card--centered">
          <p className="admin-muted">Cargando datos de Supabase...</p>
        </div>
      ) : activeTab === 'products' ? (
        <section className="admin-section" aria-label="Gestión de productos">
          <div className="admin-toolbar">
            <input
              type="search"
              className="field__input admin-toolbar__search"
              placeholder="Buscar producto..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <select
              className="field__input admin-toolbar__filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filtrar por categoría"
            >
              <option value="all">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setEditingProduct(null);
                setIsFormOpen(true);
              }}
            >
              + Nuevo producto
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="empty-state">No se encontraron productos con ese filtro.</div>
          ) : (
            <div className="admin-product-list">
              {filteredProducts.map((product) => {
                const category = categoriesById.get(product.categoryId);
                return (
                  <article key={product.id} className="admin-product-row">
                    <div className="admin-product-row__thumb">
                      <ProductImage src={product.imageUrl} alt={product.name} />
                    </div>

                    <div className="admin-product-row__info">
                      <div className="admin-product-row__meta">
                        {category !== undefined && (
                          <span className="product-card__category">{category.name}</span>
                        )}
                        <span
                          className={`badge ${product.isAvailable ? 'badge--delivery' : 'badge--pickup'}`}
                        >
                          {product.isAvailable ? 'Disponible' : 'Oculto'}
                        </span>
                      </div>
                      <h3 className="admin-product-row__title">{product.name}</h3>
                      <p className="admin-product-row__price">{formatPrice(product.price)}</p>
                    </div>

                    <div className="admin-product-row__actions">
                      <label className="switch-inline">
                        <input
                          type="checkbox"
                          checked={product.isAvailable}
                          onChange={() => void handleToggleAvailable(product)}
                        />
                        <span>Activo</span>
                      </label>
                      <button
                        type="button"
                        className="btn btn--soft btn--sm"
                        onClick={() => {
                          setEditingProduct(product);
                          setIsFormOpen(true);
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger-soft btn--sm"
                        onClick={() => setProductToDelete(product)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : activeTab === 'categories' ? (
        <CategoriesManager
          categories={categories}
          products={products}
          onSaveCategory={handleSaveCategory}
          onDeleteCategory={handleDeleteCategory}
          onReorderCategories={handleReorderCategories}
        />
      ) : (
        <StoreSettingsForm
          initialSettings={settings}
          onSave={handleSaveSettings}
          onError={(message) => showToast('error', message)}
        />
      )}

      {isFormOpen && (
        <ProductFormModal
          categories={categories}
          product={editingProduct}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveProduct}
        />
      )}

      {productToDelete !== null && (
        <div className="modal" role="presentation" onClick={() => !deleting && setProductToDelete(null)}>
          <div
            className="modal__panel modal__panel--confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-body">
              <h2 id="delete-confirm-title" className="admin-section-title">
                ¿Eliminar producto?
              </h2>
              <p className="admin-muted">
                Vas a eliminar <strong>{productToDelete.name}</strong>. Esta acción no se puede
                deshacer y también borrará su imagen en Storage.
              </p>
            </div>
            <div className="modal__footer admin-modal-footer">
              <button
                type="button"
                className="btn btn--soft"
                disabled={deleting}
                onClick={() => setProductToDelete(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn--danger"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
              >
                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
