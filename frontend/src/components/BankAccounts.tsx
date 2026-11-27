import type { BankAccount } from '../types/index.ts';

interface BankAccountsProps {
  accounts: BankAccount[];
}

export function BankAccounts({ accounts }: BankAccountsProps) {
  if (accounts.length === 0) return null;

  return (
    <section className="section" aria-label="Transferencia o depósito">
      <details className="bank-details">
        <summary className="bank-details__summary">
          <span>💳 Transferencia o Depósito</span>
          <span className="bank-details__toggle">Ver cuentas</span>
        </summary>

        <div className="bank-arch">
          <p className="bank-arch__eyebrow">BANCOS DISPONIBLES</p>
          <ul className="bank-list">
            {accounts.map((account) => (
              <li key={`${account.bank}-${account.accountNumber}`} className="bank-list__item">
                <strong className="bank-list__bank">{account.bank}</strong>
                {account.accountType !== '' && (
                  <span className="bank-list__type">{account.accountType}</span>
                )}
                <span className="bank-list__number">{account.accountNumber}</span>
                {account.holder !== '' && (
                  <span className="bank-list__holder">A nombre de: {account.holder}</span>
                )}
              </li>
            ))}
          </ul>

          <p className="bank-arch__send">ENVÍA TU COMPROBANTE DE PAGO</p>
          <div className="bank-arch__heart" aria-hidden="true">
            <span />
            ♥
            <span />
          </div>
        </div>

        <p className="bank-details__policy">
          Recomendamos hacer depósito o transferencia del mismo banco. De ser de otro banco,
          realízala como <strong>pago rápido</strong> o espera a que se haga efectiva al día
          siguiente para confirmar tu orden (no se confirma orden sin confirmar el pago disponible).
        </p>
      </details>
    </section>
  );
}
