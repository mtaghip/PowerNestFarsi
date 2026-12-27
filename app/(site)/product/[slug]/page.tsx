import { COMPATIBILITY_SLUG, RUNTIME_SLUG, productKey, productPath } from "@/lib/public-paths";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { css } from "@/lib/css";
import { getCatalog } from "@/lib/storefront";
import { BatterySummary } from "@/components/CatalogGuide";
import PhoneEnquiry from "@/components/PhoneEnquiry";
import { fa } from "@/lib/format";
import { REAL_PRODUCT_SLUG, products } from "@/lib/seed-data";
import { parseSpecs } from "@/lib/specs";
import { categoryHref } from "@/lib/categories";
import { siteUrl } from "@/lib/site-url";
import { jsonLd, tomanToRial, excerpt } from "@/lib/json-ld";
import ProductDetail from "@/components/ProductDetail";
import ProductFaq from "@/components/ProductFaq";
import { getProductFaq } from "@/lib/product-faq";

// Only the confirmed product has an independent price and datasheet.
const battery = products.find((p) => p.slug === REAL_PRODUCT_SLUG)!;

const getProduct = cache(async (slug: string) => {
  const catalog = await getCatalog();
  return catalog ? catalog.find((p) => p.slug === slug) ?? null : undefined;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = productKey((await params).slug);
  const result = await getProduct(slug);
  const isHope = slug === REAL_PRODUCT_SLUG;
  const product = result === undefined && isHope ? battery : result;
  if (!product) return { title: "استعلام محصول | آشیانه انرژی", robots: { index: false } };

  const title = isHope
    ? "قیمت و خرید باتری لیتیومی گرووات Hope 5.5L-A1 | آشیانه انرژی"
    : `${product.name} | آشیانه انرژی`;
  const description = isHope
    ? `قیمت باتری گرووات Hope 5.5L-A1 برابر با ${fa(product.price)} تومان است. مشخصات باتری ۵٫۵ کیلووات‌ساعت، زمان برق‌دهی و سازگاری با اینورتر را بررسی کنید.`
    : excerpt(product.description);

  return {
    title,
    description,
    alternates: { canonical: productPath(product.slug) },
    openGraph: {
      title,
      description,
      url: productPath(product.slug),
      siteName: "آشیانه انرژی",
      locale: "fa_IR",
      type: "website",
      images: [{ url: product.image, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = productKey((await params).slug);
  const result = await getProduct(slug);
  if (result === null) notFound();
  if (result === undefined && slug !== REAL_PRODUCT_SLUG) {
    return <PhoneEnquiry title="اطلاعات این محصول موقتاً در دسترس نیست" />;
  }
  const product = result ?? battery;

  // A product carrying real datasheet rows shows those. The generic rows in
  // the else-branch are placeholders inherited from the design prototype and
  // must never appear next to a real datasheet — they would contradict it
  // (e.g. claiming IP65 for a battery rated IP20).
  const datasheet = parseSpecs(product.specs);

  let specBase;
  let specFull;

  if (datasheet.length > 0) {
    specBase = [{ k: "برند", v: product.brand }, ...datasheet.slice(0, 4)];
    specFull = [
      { k: "برند", v: product.brand },
      { k: "دسته‌بندی", v: product.category },
      ...datasheet,
    ];
  } else {
    specBase = [
      { k: "برند", v: product.brand },
      { k: "توان / ظرفیت", v: product.power },
      { k: "ولتاژ کاری", v: product.voltage },
      { k: "گارانتی", v: product.warranty },
      { k: "ویژگی شاخص", v: product.extra },
    ];
    specFull = specBase.concat([
      { k: "کد کالا", v: product.slug.toUpperCase() },
      { k: "دسته‌بندی", v: product.category },
    ]);
  }

  const base = siteUrl();
  const url = `${base}${productPath(product.slug)}`;
  const categoryUrl = `${base}${categoryHref(product.category)}`;

  // schema.org Product, which is what lets Google show price and availability
  // under the result. aggregateRating is deliberately absent: the product has
  // no real reviews yet, and Google treats ratings without reviews behind them
  // as spam.
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    url,
    image: [new URL(product.image, base).href],
    ...(product.slug === REAL_PRODUCT_SLUG ? { model: "Hope 5.5L-A1" } : {}),
    sku: product.slug,
    brand: { "@type": "Brand", name: product.brand },
    category: product.category,
    offers: {
      "@type": "Offer",
      url,
      price: tomanToRial(product.price),
      priceCurrency: "IRR",
      // Offer price is verified even during an outage. Stock is not.
      ...(result ? { availability: result.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } : {}),
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "آشیانه انرژی", url: base },
    },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: `${base}/` },
      { "@type": "ListItem", position: 2, name: "فروشگاه", item: `${base}/shop` },
      { "@type": "ListItem", position: 3, name: product.category, item: categoryUrl },
      { "@type": "ListItem", position: 4, name: product.name, item: url },
    ],
  };

  const faq = getProductFaq(product.slug);

  // Google no longer shows FAQ rich results for most commercial sites, but the
  // markup is still valid, still read by other search and AI engines, and
  // costs nothing when it mirrors Q&A that is visibly on the page.
  const faqLd =
    faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  return (
    <div className="r-pad" style={css`max-width:1280px;margin:0 auto;padding:26px 24px 64px`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqLd) }} />}

      {/* Real links rather than plain text, so the trail is also a path back
          up the site for both visitors and crawlers. */}
      <nav aria-label="مسیر صفحه" style={css`font-size:13px;color:#7C8F8C;margin-bottom:18px;line-height:1.9`}>
        <Link href="/" style={css`color:#7C8F8C`}>
          خانه
        </Link>
        {" / "}
        <Link href="/shop" style={css`color:#7C8F8C`}>
          فروشگاه
        </Link>
        {" / "}
        <Link href={categoryHref(product.category)} style={css`color:#7C8F8C`}>
          {product.category}
        </Link>
        {" / "}
        <span>{product.name}</span>
      </nav>
      {result ? (
        <ProductDetail product={result} specBase={specBase} specFull={specFull} reviews={result.reviews} />
      ) : (
        <>
          <BatterySummary detail />
          <PhoneEnquiry title="خرید تلفنی باتری گرووات" />
          <section style={css`padding:24px;background:#fff;border:1px solid #E3EAE8;border-radius:18px`}>
            <h2 style={css`margin:0 0 16px;font-size:20px`}>مشخصات فنی باتری گرووات Hope 5.5L-A1</h2>
            <dl style={css`margin:0`}>
              {specFull.map(({ k, v }) => (
                <div key={k} style={css`display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;padding:12px 0;border-top:1px solid #EDF2F1;font-size:14px;line-height:1.8`}>
                  <dt style={css`color:#4C6360`}>{k}</dt>
                  <dd style={css`margin:0;font-weight:600`}>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}
      {slug === REAL_PRODUCT_SLUG && (
        <section style={css`margin-top:20px;padding:24px;background:#E8F2F0;border-radius:18px;line-height:2`}>
          <h2 style={css`margin:0 0 10px;font-size:19px`}>آیا یک باتری برای خانه شما کافی است؟</h2>
          <p style={css`margin:0 0 12px;color:#3D5451`}>
            اگر یخچال، چراغ‌ها و وسایل ضروری در مجموع به‌طور میانگین ۵۰۰ وات مصرف کنند، برای چهار ساعت قطعی به ۲ کیلووات‌ساعت برق نیاز دارید.
            یک باتری با شارژ کامل و ظرفیت قابل استفاده ۵٫۱۲ کیلووات‌ساعت، با فرض بازده ۹۰ درصدی اینورتر، حدود ۴٫۶۱ کیلووات‌ساعت برق تحویل می‌دهد.
            توان راه‌اندازی یخچال یا پمپ را هم جداگانه بررسی کنید.
          </p>
          <div style={css`display:flex;flex-wrap:wrap;gap:12px 28px;font-weight:700`}>
            <Link href={`/blog/${RUNTIME_SLUG}`}>جدول زمان برق‌دهی باتری برای وسایل خانه ←</Link>
            <Link href={`/blog/${COMPATIBILITY_SLUG}`}>بررسی سازگاری باتری با اینورتر ←</Link>
            <Link href="/calculator">محاسبه ظرفیت سیستم خورشیدی ←</Link>
          </div>
        </section>
      )}
      <ProductFaq items={faq} title="سؤالات متداول" />
    </div>
  );
}
