import { useState, type FormEvent } from 'react';
import type { BankAccount, StoreSettings } from '../../types/index.ts';

interface StoreSettingsFormProps {
  initialSettings: StoreSettings | null;
  onSave: (settings: StoreSettings) => Promise<void>;
}

const EMPTY_ACCOUNT: BankAccount = {
  bank: '',
  accountType: '',
  accountNumber: '',
  holder: '',
};

export function StoreSettingsForm({ initialSettings, onSave }: StoreSettingsFormProps) {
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
      await onSave({
        whatsappNumber: whatsappNumber.replace(/[^\d]/g, ''),
        minAdvanceDays: parsedDays,
        deliveryZoneNote: deliveryZoneNote.trim().length > 0 ? deliveryZoneNote.trim() : null,
        bankAccounts: cleanedAccounts,
      });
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
