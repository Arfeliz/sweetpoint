import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { uploadProductImage, type ProductPayload } from '../../services/admin.service.ts';
import type { Category, Product, ProductOption } from '../../types/index.ts';
import { ProductImage } from '../ProductImage.tsx';

interface ProductFormModalProps {
  categories: Category[];
  product: Product | null;
  onClose: () => void;
  onSave: (payload: ProductPayload, existing: Product | null) => Promise<void>;
}

interface EditableOption {
  name: string;
  choicesText: string;
}

export function ProductFormModal({ categories, product, onClose, onSave }: ProductFormModalProps) {
  const defaultCategoryId = product?.categoryId ?? categories[0]?.id ?? '';

  const [name, setName] = useState(product?.name ?? '');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [price, setPrice] = useState(product !== null ? String(product.price) : '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [itemsIncluded, setItemsIncluded] = useState<string[]>(
    product !== null && product.itemsIncluded.length > 0 ? product.itemsIncluded : [''],
  );
  const [options, setOptions] = useState<EditableOption[]>(
    product !== null
      ? product.options.map((opt) => ({ name: opt.name, choicesText: opt.choices.join(', ') }))
      : [],
  );
  const [isAvailable, setIsAvailable] = useState(product?.isAvailable ?? true);
  const [imageUrl, setImageUrl] = useState<string | null>(product?.imageUrl ?? null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(product?.imageUrl ?? null);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, saving]);

  useEffect(() => {
    return () => {
      if (previewUrl !== null && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (file === null) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('La imagen supera el límite de 5 MB.');
      return;
    }
    setErrorMessage(null);
    if (previewUrl !== null && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl !== null && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setImageUrl(null);
  };

  const handleItemChange = (index: number, value: string) => {
    setItemsIncluded((current) => current.map((item, i) => (i === index ? value : item)));
  };

  const handleRemoveItem = (index: number) => {
    setItemsIncluded((current) => current.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index: number, field: keyof EditableOption, value: string) => {
    setOptions((current) =>
      current.map((opt, i) => (i === index ? { ...opt, [field]: value } : opt)),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErrorMessage('Ingresa un precio válido en RD$.');
      return;
    }
    if (categoryId === '') {
      setErrorMessage('Selecciona una categoría.');
      return;
    }

    const cleanedItems = itemsIncluded.map((item) => item.trim()).filter((item) => item.length > 0);
    const cleanedOptions: ProductOption[] = options
      .map((opt) => ({
        name: opt.name.trim(),
        choices: opt.choicesText
          .split(',')
          .map((c) => c.trim())
          .filter((c) => c.length > 0),
      }))
      .filter((opt) => opt.name.length > 0 && opt.choices.length > 0);

    setSaving(true);
    try {
      let finalImageUrl = imageUrl;
      if (selectedFile !== null) {
        finalImageUrl = await uploadProductImage(selectedFile);
      }

      await onSave(
        {
          categoryId,
          name: name.trim(),
          description: description.trim().length > 0 ? description.trim() : null,
          itemsIncluded: cleanedItems,
          options: cleanedOptions,
          price: parsedPrice,
          imageUrl: finalImageUrl,
          isAvailable,
        },
        product,
      );
      onClose();
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal" role="presentation" onClick={() => !saving && onClose()}>
      <div
        className="modal__panel modal__panel--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <h2 id="product-form-title" className="admin-modal-header__title">
            {product === null ? 'Nuevo producto' : `Editar: ${product.name}`}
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

            <div className="admin-image-upload">
              <div className="admin-image-upload__preview">
                <ProductImage src={previewUrl} alt={name || 'Vista previa'} />
              </div>
              <div className="admin-image-upload__controls">
                <label className="btn btn--soft">
                  📷 {previewUrl !== null ? 'Cambiar foto' : 'Subir foto'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleFileChange}
                    disabled={saving}
                  />
                </label>
                {previewUrl !== null && (
                  <button
                    type="button"
                    className="btn btn--danger-soft"
                    onClick={handleRemoveImage}
                    disabled={saving}
                  >
                    Quitar foto
                  </button>
                )}
                <small className="admin-muted">
                  Se guarda en Supabase Storage (<code>product-images</code>, máx. 5 MB).
                </small>
              </div>
            </div>

            <div className="admin-grid-2">
              <label className="field">
                <span className="field__label">Nombre *</span>
                <input
                  type="text"
                  className="field__input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ej. Cumpleaños especial"
                  required
                  disabled={saving}
                />
              </label>

              <label className="field">
                <span className="field__label">Categoría *</span>
                <select
                  className="field__input"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  required
                  disabled={saving}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="admin-grid-2">
              <label className="field">
                <span className="field__label">Precio (RD$) *</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className="field__input"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="4450"
                  required
                  disabled={saving}
                />
              </label>

              <label className="field field--switch">
                <span className="field__label">Disponibilidad</span>
                <span className="switch-row">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(event) => setIsAvailable(event.target.checked)}
                    disabled={saving}
                  />
                  <span>{isAvailable ? 'Visible en el catálogo' : 'Oculto en el catálogo'}</span>
                </span>
              </label>
            </div>

            <label className="field">
              <span className="field__label">Descripción breve</span>
              <textarea
                className="field__input field__textarea"
                rows={2}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Descripción corta que aparecerá en el detalle del producto"
                disabled={saving}
              />
            </label>

            <div className="dynamic-list">
              <div className="dynamic-list__header">
                <span className="field__label">Ítems incluidos</span>
                <button
                  type="button"
                  className="btn btn--soft btn--sm"
                  onClick={() => setItemsIncluded((current) => [...current, ''])}
                  disabled={saving}
                >
                  + Agregar línea
                </button>
              </div>
              {itemsIncluded.map((item, index) => (
                <div key={index} className="dynamic-list__row">
                  <input
                    type="text"
                    className="field__input"
                    value={item}
                    onChange={(event) => handleItemChange(index, event.target.value)}
                    placeholder="Ej. Jugo de naranja 100% natural"
                    disabled={saving}
                  />
                  <button
                    type="button"
                    className="btn btn--danger-soft btn--icon"
                    aria-label="Quitar ítem"
                    onClick={() => handleRemoveItem(index)}
                    disabled={saving}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="dynamic-list">
              <div className="dynamic-list__header">
                <span className="field__label">Opciones elegibles (opcional)</span>
                <button
                  type="button"
                  className="btn btn--soft btn--sm"
                  onClick={() =>
                    setOptions((current) => [...current, { name: '', choicesText: '' }])
                  }
                  disabled={saving}
                >
                  + Agregar opción
                </button>
              </div>
              {options.map((opt, index) => (
                <div key={index} className="dynamic-list__row dynamic-list__row--wrap">
                  <input
                    type="text"
                    className="field__input"
                    value={opt.name}
                    onChange={(event) => handleOptionChange(index, 'name', event.target.value)}
                    placeholder="Ej. Bizcocho"
                    disabled={saving}
                  />
                  <input
                    type="text"
                    className="field__input"
                    value={opt.choicesText}
                    onChange={(event) =>
                      handleOptionChange(index, 'choicesText', event.target.value)
                    }
                    placeholder="Tradicional, Beso de ángel"
                    disabled={saving}
                  />
                  <button
                    type="button"
                    className="btn btn--danger-soft btn--icon"
                    aria-label="Quitar opción"
                    onClick={() => setOptions((current) => current.filter((_, i) => i !== index))}
                    disabled={saving}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="modal__footer admin-modal-footer">
            <button type="button" className="btn btn--soft" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
