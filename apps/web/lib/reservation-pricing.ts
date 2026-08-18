export function calculateRentalDays(pickupAt: string, returnAt: string): number {
  const start = new Date(pickupAt).getTime();
  const end = new Date(returnAt).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(1, Math.ceil((end - start) / msPerDay));
}

export function calculateEstimatedTotal(pricePerDay: string | number, days: number): number {
  const price = typeof pricePerDay === "string" ? parseFloat(pricePerDay) : pricePerDay;
  if (Number.isNaN(price) || days <= 0) return 0;
  return price * days;
}
 