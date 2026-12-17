/**
 * Spend over the next 12 months if traffic grows in a straight line from
 * today's level to `growth` times today's level by month 12. Cost scales with
 * traffic, so month i costs monthly * (1 + (growth - 1) * i / 11).
 */
export function twelveMonthSpend(monthly: number, growth: number): number {
  let total = 0;
  for (let i = 0; i < 12; i += 1) total += monthly * (1 + ((growth - 1) * i) / 11);
  return total;
}
