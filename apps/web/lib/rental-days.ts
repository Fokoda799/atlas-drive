export function calculateRentalDays(pickupAt: string, returnAt: string): number {
  const pickup = new Date(pickupAt);
  const returnDate = new Date(returnAt);
  const diffMs = returnDate.getTime() - pickup.getTime();
  if (diffMs <= 0) return 0;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.ceil(diffMs / msPerDay);
}
