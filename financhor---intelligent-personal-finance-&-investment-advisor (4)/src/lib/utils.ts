export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatINR(
  amount: number,
  options: { compact?: boolean; sign?: boolean } = {}
): string {
  const sign = options.sign && amount > 0 ? '+' : '';
  if (options.compact) {
    const abs = Math.abs(amount);
    if (abs >= 10000000) {
      return `${sign}₹${(amount / 10000000).toFixed(2)} Cr`;
    }
    if (abs >= 100000) {
      return `${sign}₹${(amount / 100000).toFixed(2)} L`;
    }
    if (abs >= 1000) {
      return `${sign}₹${(amount / 1000).toFixed(1)}K`;
    }
  }
  return `${sign}₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatCompactINR(amount: number): string {
  return formatINR(amount, { compact: true });
}

export function formatPct(val: number, decimals = 1): string {
  return `${val.toFixed(decimals)}%`;
}
