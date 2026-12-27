// Use readable URL segments while keeping the product key used by carts,
// enquiries, and the admin panel unchanged.
export const HOPE_KEY = "hope-5-5l-a1";
export const HOPE_SLUG = "باتری-گرووات-hope-5-5l-a1";
export const LITHIUM_SLUG = "باتری-لیتیومی";
export const RUNTIME_SLUG = "زمان-برق-دهی-باتری-خانه";
export const COMPATIBILITY_SLUG = "سازگاری-باتری-گرووات-با-اینورتر";

export function productPath(key: string) {
  return `/product/${encodeURIComponent(key === HOPE_KEY ? HOPE_SLUG : key)}`;
}

// Route params can arrive as Unicode text or as a percent-encoded segment.
export function routeSlug(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function productKey(segment: string) {
  const slug = routeSlug(segment);
  return slug === HOPE_SLUG ? HOPE_KEY : slug;
}
