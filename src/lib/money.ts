export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(cents / 100);
}

export function parsePriceToCents(input: string): number | null {
  const v = input.trim().replace(/^R\s*/i, "").replace(/\s/g, "").replace(",", ".");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(v)) return null;
  const cents = Math.round(parseFloat(v) * 100);
  return cents > 0 ? cents : null;
}
