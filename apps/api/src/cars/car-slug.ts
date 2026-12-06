export function createCarSlug(
  brand: string,
  model: string,
  year?: number | null,
): string {
  const name = [
    brand,
    model,
    year === null || year === undefined ? '' : String(year),
  ]
    .filter(Boolean)
    .join('-');

  return (
    name
      .replace(/[Ææ]/g, 'ae')
      .replace(/[Œœ]/g, 'oe')
      .replace(/[ß]/g, 'ss')
      .replace(/[Øø]/g, 'o')
      .replace(/[Łł]/g, 'l')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'car'
  );
}
