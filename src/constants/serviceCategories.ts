/** Service types not offered on the platform — hide in pickers and public listings. */
const EXCLUDED_SLUGS = new Set(['transportation', 'security']);
const EXCLUDED_NAMES = new Set(['transportation', 'security']);

export function isAvailableServiceCategory(category: { slug?: string; name?: string }) {
  const slug = (category.slug || '').toLowerCase();
  const name = (category.name || '').toLowerCase();
  return !EXCLUDED_SLUGS.has(slug) && !EXCLUDED_NAMES.has(name);
}

export function filterAvailableServiceCategories<T extends { slug?: string; name?: string }>(items: T[]) {
  return items.filter(isAvailableServiceCategory);
}