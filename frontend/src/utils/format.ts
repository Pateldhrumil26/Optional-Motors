export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_SHIPPING_FEE = 149;

export function formatCurrency(amount: number): string {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

export function calculateTotals(items: Array<{ price: number; qty: number }>) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;
  return { subtotal, shipping, total };
}
