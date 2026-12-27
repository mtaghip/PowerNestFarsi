import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryBySlug } from "@/lib/categories";
import ShopListing, { type ShopParams } from "@/components/ShopListing";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<ShopParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ category: slug }, sp] = await Promise.all([params, searchParams]);
  const category = categoryBySlug(slug);
  if (!category) return { title: "دسته‌بندی پیدا نشد | آشیانه انرژی" };

  const title = `${category.heading} | آشیانه انرژی`;
  const description = category.summary;
  return {
    title,
    description,
    openGraph: {
      title, description, url: `/shop/${category.slug}`, locale: "fa_IR", siteName: "آشیانه انرژی",
      images: [{ url: category.image, alt: category.name }],
    },
    // Every filter and sort order of a category points at the category itself.
    alternates: { canonical: `/shop/${category.slug}` },
    ...(sp.q?.trim() ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ category: slug }, sp] = await Promise.all([params, searchParams]);
  const category = categoryBySlug(slug);
  if (!category) notFound();

  return <ShopListing category={category} sp={sp} />;
}
