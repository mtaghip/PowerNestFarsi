import { productPath } from "@/lib/public-paths";
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/categories";
import { posts } from "@/lib/blog";
import { siteUrl } from "@/lib/site-url";
import { REAL_PRODUCT_SLUG } from "@/lib/seed-data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  // Regenerating the sitemap doesn't mean these pages changed.
  const pages = ["", "shop", "calculator", "consult", "blog"].map((path) => ({ url: `${base}/${path}` }));
  const categories = CATEGORIES.map(({ slug }) => ({ url: `${base}/shop/${encodeURIComponent(slug)}` }));
  const articles = posts.map(({ slug }) => ({ url: `${base}/blog/${encodeURIComponent(slug)}` }));

  let productPages: MetadataRoute.Sitemap;
  try {
    const products = await prisma.product.findMany({
      select: { slug: true, updatedAt: true },
      orderBy: { createdAt: "desc" },
    });
    productPages = products.map(({ slug, updatedAt }) => ({
      url: `${base}${productPath(slug)}`,
      lastModified: updatedAt,
    }));
  } catch {
    // Only this product has a full, independently maintained offline page.
    productPages = [{ url: `${base}${productPath(REAL_PRODUCT_SLUG)}` }];
  }
  return [...pages, ...categories, ...productPages, ...articles];
}
