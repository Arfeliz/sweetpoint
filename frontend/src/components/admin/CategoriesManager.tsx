import { useMemo, useState } from 'react';
import type { CategoryPayload } from '../../services/admin.service.ts';
import type { Category, Product } from '../../types/index.ts';
import { CategoryFormModal } from './CategoryFormModal.tsx';

interface CategoriesManagerProps {
  categories: Category[];
  products: Product[];
  onSaveCategory: (payload: CategoryPayload, existing: Category | null) => Promise<void>;
  onDeleteCategory: (category: Category) => Promise<void>;
  onReorderCategories: (orderedIds: string[]) => Promise<void>;
}

export function CategoriesManager({
  categories,
  products,
  onSaveCategory,
  onDeleteCategory,
  onReorderCategories,
}: CategoriesManagerProps) {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [reordering, setReordering] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const productCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.categoryId, (counts.get(product.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length || reordering) return;

    const nextIds = categories.map((cat) => cat.id);
    const currentId = nextIds[index];
    const targetId = nextIds[targetIndex];
    if (currentId === undefined || targetId === undefined) return;

    nextIds[index] = targetId;
    nextIds[targetIndex] = currentId;

    setReordering(true);
    try {
      await onReorderCategories(nextIds);
    } finally {
      setReordering(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (categoryToDelete === null) return;
    setDeleting(true);
    try {
      await onDeleteCategory(categoryToDelete);
      setCategoryToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const nextOrder =
    categories.reduce((max, cat) => Math.max(max, cat.displayOrder), 0) + 1;

  const deleteCount =
    categoryToDelete === null ? 0 : (productCountByCategory.get(categoryToDelete.id) ?? 0);

  return (
    <section className="admin-section" aria-label="Gestión de categorías">
      <div className="admin-card admin-categories-intro">
        <div>
          <h2 className="admin-section-title">Orden y Categorías del Catálogo</h2>
          <p className="admin-muted">
            Ordena y edita las categorías como quieres que aparezcan en la primera vista y en el
            catálogo. Los botones <strong>«¿Cómo ordenar?»</strong> y{' '}
            <strong>«Escríbenos por WhatsApp»</strong> siempre quedan fijos.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            setEditingCategory(null);
            setIsFormOpen(true);
          }}
        >
          + Nueva categoría
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="empty-state">No hay categorías registradas todavía.</div>
      ) : (
        <div className="admin-product-list">
          {categories.map((category, index) => {
            const count = productCountByCategory.get(category.id) ?? 0;
            const isOffer = category.slug === 'ofertas';

            return (
              <article key={category.id} className="admin-category-row">
                <div className="admin-order-controls" aria-label={`Orden de ${category.name}`}>
                  <span className="admin-order-badge">#{index + 1}</span>
                  <div className="admin-order-buttons">
                    <button
                      type="button"
                      className="btn btn--soft btn--icon btn--xs"
                      aria-label={`Subir ${category.name}`}
                      disabled={index === 0 || reordering}
                      onClick={() => void handleMove(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn--soft btn--icon btn--xs"
                      aria-label={`Bajar ${category.name}`}
                      disabled={index === categories.length - 1 || reordering}
                      onClick={() => void handleMove(index, 1)}
                    >
                      ↓
                    </button>
                  </div>
                </div>

                <div className="admin-category-row__info">
                  <div className="admin-product-row__meta">
                    {isOffer && <span className="badge badge--offer">🏷️ Ofertas</span>}
                    <span
                      className={`badge ${category.includesDelivery ? 'badge--delivery' : 'badge--pickup'}`}
                    >
                      {category.includesDelivery ? 'Incluye delivery' : 'Sin delivery'}
                    </span>
                    <span className="admin-muted">
                      {count} {count === 1 ? 'producto' : 'productos'}
                    </span>
                  </div>
                  <h3 className="admin-product-row__title">{category.name}</h3>
                  <p className="admin-muted">
                    URL:{' '}
                    <code>{isOffer ? '/ofertas' : `/categoria/${category.slug}`}</code> · Orden:{' '}
                    {category.displayOrder}
                  </p>
                  {category.defaultInclusions !== null && (
                    <p className="admin-category-row__desc">{category.defaultInclusions}</p>
                  )}
                </div>

                <div className="admin-product-row__actions">
                  <button
                    type="button"
                    className="btn btn--soft btn--sm"
                    onClick={() => {
                      setEditingCategory(category);
                      setIsFormOpen(true);
                    }}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-soft btn--sm"
                    onClick={() => setCategoryToDelete(category)}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {isFormOpen && (
        <CategoryFormModal
          category={editingCategory}
          defaultOrder={nextOrder}
          onClose={() => setIsFormOpen(false)}
          onSave={onSaveCategory}
        />
      )}

      {categoryToDelete !== null && (
        <div
          className="modal"
          role="presentation"
          onClick={() => !deleting && setCategoryToDelete(null)}
        >
          <div
            className="modal__panel modal__panel--confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-body">
              <h2 id="delete-category-title" className="admin-section-title">
                ¿Eliminar categoría?
              </h2>
              {deleteCount > 0 ? (
                <p className="admin-alert admin-alert--warning">
                  <strong>{categoryToDelete.name}</strong> tiene{' '}
                  <strong>
                    {deleteCount} {deleteCount === 1 ? 'producto' : 'productos'}
                  </strong>{' '}
                  asociados. Reasigna o elimina esos productos antes de eliminar la categoría.
                </p>
              ) : (
                <p className="admin-muted">
                  Vas a eliminar la categoría <strong>{categoryToDelete.name}</strong>. Esta acción
                  no se puede deshacer.
                </p>
              )}
            </div>
            <div className="modal__footer admin-modal-footer">
              <button
                type="button"
                className="btn btn--soft"
                disabled={deleting}
                onClick={() => setCategoryToDelete(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn--danger"
                disabled={deleting || deleteCount > 0}
                onClick={() => void handleConfirmDelete()}
              >
                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
