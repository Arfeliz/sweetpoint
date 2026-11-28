import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { uploadProductImage } from '../../services/admin.service.ts';
import type { BankAccount, StoreSettings } from '../../types/index.ts';

interface StoreSettingsFormProps {
  initialSettings: StoreSettings | null;
  onSave: (settings: StoreSettings, previousProfileImageUrl: string | null) => Promise<void>;
  onError: (message: string) => void;
}

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const EMPTY_ACCOUNT: BankAccount = {
  bank: '',
  accountType: '',
  accountNumber: '',
  holder: '',
};

export function StoreSettingsForm({ initialSettings, onSave, onError }: StoreSettingsFormProps) {
  const [savedProfileUrl, setSavedProfileUrl] = useState<string | null>(
    initialSettings?.profileImageUrl ?? null,
  );
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(
    initialSettings?.profileImageUrl ?? null,
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    initialSettings?.profileImageUrl ?? null,
  );
  const [tagline, setTagline] = useState(initialSettings?.tagline ?? '');
  const [whatsappNumber, setWhatsappNumber] = useState(initialSettings?.whatsappNumber ?? '');
  const [minAdvanceDays, setMinAdvanceDays] = useState(
    String(initialSettings?.minAdvanceDays ?? 3),
  );
  const [deliveryZoneNote, setDeliveryZoneNote] = useState(
    initialSettings?.deliveryZoneNote ?? '',
  );
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(
    initialSettings !== null && initialSettings.bankAccounts.length > 0
      ? initialSettings.bankAccounts
      : [{ ...EMPTY_ACCOUNT }],
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (photoPreview !== null && photoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (file === null) return;
    if (!file.type.startsWith('image/')) {
      onError('El archivo seleccionado no es una imagen.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      onError('La foto supera el límite de 5 MB.');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setProfileImageUrl(null);
  };

  const handleAccountChange = (index: number, field: keyof BankAccount, value: string) => {
    setBankAccounts((current) =>
      current.map((account, i) => (i === index ? { ...account, [field]: value } : account)),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedDays = Math.max(0, Math.floor(Number(minAdvanceDays) || 3));
    const cleanedAccounts = bankAccounts
      .map((acc) => ({
        bank: acc.bank.trim(),
        accountType: acc.accountType.trim(),
        accountNumber: acc.accountNumber.trim(),
        holder: acc.holder.trim(),
      }))
      .filter((acc) => acc.bank.length > 0 && acc.accountNumber.length > 0);

    setSaving(true);
    try {
      let finalProfileUrl = profileImageUrl;
      if (photoFile !== null) {
        finalProfileUrl = await uploadProductImage(photoFile, 'branding');
      }

      await onSave(
        {
          whatsappNumber: whatsappNumber.replace(/[^\d]/g, ''),
          minAdvanceDays: parsedDays,
          deliveryZoneNote: deliveryZoneNote.trim().length > 0 ? deliveryZoneNote.trim() : null,
          bankAccounts: cleanedAccounts,
          profileImageUrl: finalProfileUrl,
          tagline: tagline.trim().length > 0 ? tagline.trim() : null,
        },
        savedProfileUrl,
      );

      setSavedProfileUrl(finalProfileUrl);
      setProfileImageUrl(finalProfileUrl);
      setPhotoFile(null);
      setPhotoPreview(finalProfileUrl);
    } catch (error: unknown) {
      if (error instanceof Error && error.message.startsWith('Error al subir')) {
        onError(error.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="admin-card admin-form" onSubmit={(event) => void handleSubmit(event)}>
      <h2 className="admin-section-title">Configuración del Negocio</h2>
      <p className="admin-muted">
        Estos datos se muestran automáticamente en el catálogo público y en los pedidos por WhatsApp.
      </p>

      <div className="field">
        <span className="field__label">Foto de perfil (primera vista del catálogo)</span>
        <div className="admin-profile-photo">
          {photoPreview !== null ? (
            <img className="admin-profile-photo__preview" src={photoPreview} alt="Vista previa de la foto de perfil" />
          ) : (
            <div className="admin-profile-photo__preview admin-profile-photo__preview--empty" aria-hidden="true">
              SP
            </div>
          )}
          <div className="admin-profile-photo__controls">
            <div className="admin-profile-photo__buttons">
              <label className="btn btn--soft btn--sm">
                📷 {photoPreview !== null ? 'Cambiar foto' : 'Subir foto'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handlePhotoChange}
                  disabled={saving}
                />
              </label>
              {photoPreview !== null && (
                <button
                  type="button"
                  className="btn btn--danger-soft btn--sm"
                  onClick={handleRemovePhoto}
                  disabled={saving}
                >
                  Quitar foto
                </button>
              )}
            </div>
            <small className="admin-muted">
              Imagen cuadrada recomendada (mín. 400×400 px, máx. 5 MB). Se aplica al pulsar{' '}
              <strong>Guardar configuración</strong>.
            </small>
          </div>
        </div>
      </div>

      <label className="field">
        <span className="field__label">Lema bajo el nombre</span>
        <input
          type="text"
          className="field__input"
          value={tagline}
          onChange={(event) => setTagline(event.target.value)}
          placeholder="Desayunos, bandejas y cajitas hechas con amor en Santo Domingo"
          maxLength={120}
          disabled={saving}
        />
      </label>

      <div className="admin-grid-2">
        <label className="field">
          <span className="field__label">Número de WhatsApp (solo dígitos, con código de país) *</span>
          <input
            type="text"
            className="field__input"
            value={whatsappNumber}
            onChange={(event) => setWhatsappNumber(event.target.value)}
            placeholder="18095551234"
            required
            disabled={saving}
          />
        </label>

        <label className="field">
          <span className="field__label">Días mínimos de anticipación *</span>
          <input
            type="number"
            min="0"
            max="30"
            className="field__input"
            value={minAdvanceDays}
            onChange={(event) => setMinAdvanceDays(event.target.value)}
            required
            disabled={saving}
          />
        </label>
      </div>

      <label className="field">
        <span className="field__label">Nota de zona de delivery</span>
        <input
          type="text"
          className="field__input"
          value={deliveryZoneNote}
          onChange={(event) => setDeliveryZoneNote(event.target.value)}
          placeholder="delivery en zonas cercanas al Millón en Santo Domingo"
          disabled={saving}
        />
      </label>

      <div className="dynamic-list">
        <div className="dynamic-list__header">
          <span className="field__label">Cuentas bancarias para transferencia</span>
          <button
            type="button"
            className="btn btn--soft btn--sm"
            onClick={() => setBankAccounts((current) => [...current, { ...EMPTY_ACCOUNT }])}
            disabled={saving}
          >
            + Agregar banco
          </button>
        </div>

        {bankAccounts.map((account, index) => (
          <div key={index} className="bank-editor-card">
            <div className="admin-grid-2">
              <label className="field">
                <span className="field__label">Banco</span>
                <input
                  type="text"
                  className="field__input"
                  value={account.bank}
                  onChange={(event) => handleAccountChange(index, 'bank', event.target.value)}
                  placeholder="Popular / BHD / Banreservas"
                  disabled={saving}
                />
              </label>

              <label className="field">
                <span className="field__label">Tipo de cuenta</span>
                <input
                  type="text"
                  className="field__input"
                  value={account.accountType}
                  onChange={(event) =>
                    handleAccountChange(index, 'accountType', event.target.value)
                  }
                  placeholder="Cuenta de Ahorros / Corriente"
                  disabled={saving}
                />
              </label>

              <label className="field">
                <span className="field__label">Número de cuenta</span>
                <input
                  type="text"
                  className="field__input"
                  value={account.accountNumber}
                  onChange={(event) =>
                    handleAccountChange(index, 'accountNumber', event.target.value)
                  }
                  placeholder="000-000000-0"
                  disabled={saving}
                />
              </label>

              <label className="field">
                <span className="field__label">Titular</span>
                <input
                  type="text"
                  className="field__input"
                  value={account.holder}
                  onChange={(event) => handleAccountChange(index, 'holder', event.target.value)}
                  placeholder="Nombre del titular"
                  disabled={saving}
                />
              </label>
            </div>

            <div className="bank-editor-card__actions">
              <button
                type="button"
                className="btn btn--danger-soft btn--sm"
                onClick={() => setBankAccounts((current) => current.filter((_, i) => i !== index))}
                disabled={saving}
              >
                Quitar cuenta
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary btn--lg" disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar configuración'}
        </button>
      </div>
    </form>
  );
}
