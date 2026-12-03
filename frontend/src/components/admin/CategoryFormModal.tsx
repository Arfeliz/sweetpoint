import { useEffect, useState, type FormEvent } from 'react';
import { slugifyCategory, type CategoryPayload } from '../../services/admin.service.ts';
import type { Category } from '../../types/index.ts';

interface CategoryFormModalProps {
  category: Category | null;
  defaultOrder: number;
  onClose: () => void;
  onSave: (payload: CategoryPayload, existing: Category | null) => Promise<void>;
}

export function CategoryFormModal({
  category,
  defaultOrder,
  onClose,
  onSave,
}: CategoryFormModalProps) {
  const [name, setName] = useState(category?.name ?? '');
  const [slug, setSlug] = useState(category?.slug ?? '');
  const [slugEditedManually, setSlugEditedManually] = useState(category !== null);
  const [displayOrder, setDisplayOrder] = useState(String(category?.displayOrder ?? defaultOrder));
  const [includesDelivery, setIncludesDelivery] = useState(category?.includesDelivery ?? false);
  const [defaultInclusions, setDefaultInclusions] = useState(category?.defaultInclusions ?? '');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, saving]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugEditedManually) {
      setSlug(slugifyCategory(value));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const cleanedName = name.trim();
    const cleanedSlug = slugifyCategory(slug);
    const parsedOrder = Math.floor(Number(displayOrder));

    if (cleanedName.length === 0) {
      setErrorMessage('Ingresa un nombre para la categoría.');
      return;
    }
    if (cleanedSlug.length === 0) {
      setErrorMessage('Ingresa un slug válido (letras, números y guiones).');
      return;
    }
    if (!Number.isFinite(parsedOrder) || parsedOrder < 1) {
      setErrorMessage('El orden de presentación debe ser un número mayor o igual a 1.');
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          name: cleanedName,
          slug: cleanedSlug,
          includesDelivery,
          defaultInclusions:
            defaultInclusions.trim().length > 0 ? defaultInclusions.trim() : null,
          displayOrder: parsedOrder,
        },
        category,
      );
      onClose();
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'No se pudo guardar la categoría.',
      );
    } finally {
      setSaving(false);
    }
  };

  const previewSlug = slugifyCategory(slug) || 'categoria';

  return (
    <div className="modal" role="presentation" onClick={() => !saving && onClose()}>
      <div
        className="modal__panel modal__panel--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <h2 id="category-form-title" className="admin-modal-header__title">
            {category === null ? 'Nueva categoría' : `Editar categoría: ${category.name}`}
          </h2>
          <button
            type="button"
            className="modal__close modal__close--inline"
            aria-label="Cerrar"
            disabled={saving}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <form className="admin-modal-form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="admin-modal-body">
            {errorMessage !== null && (
              <p className="admin-alert admin-alert--error" role="alert">
                {errorMessage}
              </p>
            )}

            <div className="admin-grid-2">
              <label className="field">
                <span className="field__label">Nombre *</span>
                <input
                  type="text"
                  className="field__input"
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="Ej. Ofertas"
                  required
                  disabled={saving}
                />
              </label>

              <label className="field">
                <span className="field__label">Orden de presentación *</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  className="field__input"
                  value={displayOrder}
                  onChange={(event) => setDisplayOrder(event.target.value)}
                  required
                  disabled={saving}
                />
              </label>
            </div>

            <label className="field">
              <span className="field__label">Slug (URL) *</span>
              <input
                type="text"
                className="field__input"
                value={slug}
                onChange={(event) => {
                  setSlugEditedManually(true);
                  setSlug(event.target.value);
                }}
                placeholder="ofertas"
                required
                disabled={saving}
              />
              <small className="admin-muted">
                Ruta pública:{' '}
                <code>{previewSlug === 'ofertas' ? '/ofertas' : `/categoria/${previewSlug}`}</code>
              </small>
            </label>

            <label className="field">
              <span className="field__label">¿Incluye delivery?</span>
              <span className="switch-row">
                <input
                  type="checkbox"
                  checked={includesDelivery}
                  onChange={(event) => setIncludesDelivery(event.target.checked)}
                  disabled={saving}
                />
                <span>Incluye delivery en esta categoría</span>
              </span>
            </label>

            <label className="field">
              <span className="field__label">Inclusiones por defecto / descripción</span>
              <textarea
                className="field__input field__textarea"
                rows={3}
                value={defaultInclusions}
                onChange={(event) => setDefaultInclusions(event.target.value)}
                placeholder="Ej. Promociones y descuentos por tiempo limitado."
                disabled={saving}
              />
            </label>
          </div>

          <div className="modal__footer admin-modal-footer">
            <button type="button" className="btn btn--soft" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar categoría'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
