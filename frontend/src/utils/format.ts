const priceFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Formatea un monto en Pesos Dominicanos: `RD$ 4,450`. */
export function formatPrice(amount: number): string {
  return `RD$ ${priceFormatter.format(amount)}`;
}
