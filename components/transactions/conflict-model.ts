export function spendConflict(balance: number, amounts: number[]) {
  const total = amounts.reduce((sum, amount) => sum + amount, 0);

  return {
    total,
    shortfall: Math.max(0, total - balance),
    oneFits: amounts.length > 0 && amounts.every((amount) => amount <= balance),
    bothFit: total <= balance,
  };
}
