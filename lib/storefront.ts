import { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { syncBatteryPrice } from "@/lib/battery-price";

// Reserve undefined for an unavailable database. A successful lookup may
// legitimately return null (missing product or visitor with no cart).
export function unavailable(error: unknown): undefined {
  if (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      ["P1001", "P1002", "P1008", "P1017", "P2024", "P2037"].includes(error.code))
  ) {
    console.warn("Storefront database unavailable", error.name);
    return undefined;
  }
  throw error;
}

// Share one public catalogue across home, listings and product pages so
// crawlers don't keep waking the database. Admin edits invalidate the tag.
// Use a fresh key each hour to avoid serving old offers indefinitely during
// an outage. Catch failures outside the cache so the next request can recover.
export function getCatalog() {
  const hour = Math.floor(Date.now() / 3_600_000);
  const loadCatalog = unstable_cache(
    async () => {
      const products = await prisma.product.findMany({ include: { reviews: { orderBy: { createdAt: "desc" } } } });
      await syncBatteryPrice(products);
      return products;
    },
    ["public-catalog-v2", String(hour)],
    { tags: ["catalog"], revalidate: 3600 }
  );
  return loadCatalog().catch(unavailable);
}
