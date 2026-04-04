/**
 * Deposit = 20% of quoted full service price (Stripe uses integer pence for GBP).
 */

export const DEPOSIT_RATE = 0.2;

/** Integer pence for Stripe `unit_amount`. */
export function depositPence(fullPriceGbp: number): number {
  return Math.round(fullPriceGbp * 100 * DEPOSIT_RATE);
}

export function formatGbpFromPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function formatGbp(amountGbp: number): string {
  return `£${amountGbp.toFixed(0)}`;
}
