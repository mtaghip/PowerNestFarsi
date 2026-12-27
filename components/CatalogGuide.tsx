import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, type Category } from "@/lib/categories";
import { css } from "@/lib/css";
import { fa } from "@/lib/format";
import { products, REAL_PRODUCT_SLUG } from "@/lib/seed-data";
import { getProductFaq } from "@/lib/product-faq";
import PhoneEnquiry from "./PhoneEnquiry";
import ProductFaq from "./ProductFaq";

// Only the documented battery has a confirmed price and datasheet.
// Stock and ordering still require the live database.
const battery = products.find((p) => p.slug === REAL_PRODUCT_SLUG)!;

export default function CatalogGuide({ category, slug }: { category?: Category | null; slug?: string }) {
  const detail = slug === battery.slug;
  const showBattery = detail || (slug === undefined && (!category || category.name === battery.category));
  return (
    <div className="r-pad" style={css`max-width:1028px;margin:0 auto;padding:36px 24px 60px`}>
      <h1 style={css`font-size:25px;line-height:1.7;margin:0 0 16px`}>
        {detail ? battery.name : category?.name ?? "راهنمای خرید تجهیزات انرژی"}
      </h1>
      {category && <p style={css`line-height:2;color:#3D5451`}>{category.intro}</p>}
      {!slug && !category && (
        <nav style={css`display:flex;flex-wrap:wrap;gap:10px`}>
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}`} style={css`padding:10px 14px;background:white;border:1px solid #CBD9D6;border-radius:12px`}>{c.name}</Link>
          ))}
        </nav>
      )}
      {showBattery && (
        <div style={css`display:flex;flex-wrap:wrap;gap:24px;align-items:center;margin-top:24px;background:white;padding:24px;border:1px solid #E3EAE8;border-radius:18px`}>
          <Image src={battery.image} alt={battery.name} width={220} height={220} style={{ objectFit: "contain", maxWidth: "100%" }} />
          <div style={{ flex: "1 1 300px" }}>
            {!detail && <h2 style={css`margin:0;font-size:19px;line-height:1.8`}>{battery.name}</h2>}
            <p style={css`margin:12px 0;color:#0F5B52;font-size:22px;font-weight:800`}>
              {fa(battery.price)} تومان
            </p>
            <p style={css`line-height:2;color:#3D5451`}>{battery.description}</p>
            {!detail && <Link href={`/product/${battery.slug}`} style={css`color:#0F5B52;font-weight:700`}>مشخصات فنی و سؤالات متداول ←</Link>}
          </div>
        </div>
      )}
      <PhoneEnquiry />
      {detail && <ProductFaq items={getProductFaq(battery.slug)} title="سؤالات متداول" />}
      <Link href="/calculator" style={css`color:#0F5B52;font-weight:700`}>محاسبه ظرفیت سیستم خورشیدی ←</Link>
    </div>
  );
}
