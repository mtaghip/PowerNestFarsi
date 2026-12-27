import type { Product } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { HOPE_PRICE_TOMAN, REAL_PRODUCT_SLUG } from "@/lib/seed-data";

// The price changed while Neon was offline. Reconcile the old row on the
// first successful production read, without reseeding or undoing newer edits.
const effectiveAt = new Date("2026-12-27T15:16:00Z");

export async function syncBatteryPrice(products: Product[]) {
  const battery = products.find((p) => p.slug === REAL_PRODUCT_SLUG);
  if (!battery || battery.price === HOPE_PRICE_TOMAN || battery.updatedAt >= effectiveAt) return;

  if (process.env.VERCEL_ENV === "production") {
    const result = await prisma.product.updateMany({
      where: { id: battery.id, slug: REAL_PRODUCT_SLUG, updatedAt: { lt: effectiveAt } },
      data: { price: HOPE_PRICE_TOMAN },
    });
    if (!result.count) {
      // Another request or an admin edit won the race.
      const current = await prisma.product.findUniqueOrThrow({ where: { id: battery.id } });
      battery.price = current.price;
      return;
    }
  }
  battery.price = HOPE_PRICE_TOMAN;
}
