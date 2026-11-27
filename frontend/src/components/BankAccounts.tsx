import type { BankAccount } from '../types/index.ts';

interface BankAccountsProps {
  accounts: BankAccount[];
}

export function BankAccounts({ accounts }: BankAccountsProps) {
  if (accounts.length === 0) return null;

  return (
    <section className="section" aria-label="Datos bancarios">
      <details className="bank-details">
        <summary>💳 Datos para transferencia o depósito</summary>
        <p className="bank-details__hint">
          Realiza el pago y envía el comprobante por WhatsApp para confirmar tu pedido.
        </p>
        <ul className="bank-list">
          {accounts.map((account) => (
            <li key={`${account.bank}-${account.accountNumber}`} className="bank-list__item">
              <strong>{account.bank}</strong>
              {account.accountType !== '' && <span>{account.accountType}</span>}
              <span className="bank-list__number">{account.accountNumber}</span>
              {account.holder !== '' && <span>A nombre de: {account.holder}</span>}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
