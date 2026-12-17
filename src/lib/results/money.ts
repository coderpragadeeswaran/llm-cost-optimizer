const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

/** USD, because every provider bills in USD. Cents only where they matter (under $100). */
export function usd(amount: number): string {
  return Math.abs(amount) < 100 ? cents.format(amount) : whole.format(amount);
}
