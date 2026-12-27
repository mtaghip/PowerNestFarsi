import { productPath } from "@/lib/public-paths";
import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, type Category } from "@/lib/categories";
import { css } from "@/lib/css";
import { fa } from "@/lib/format";
import { products, REAL_PRODUCT_SLUG } from "@/lib/seed-data";
import PhoneEnquiry from "./PhoneEnquiry";
import CategoryGuide from "./CategoryGuide";

// This is the only verified product when the live catalogue is unavailable.
const battery = products.find((p) => p.slug === REAL_PRODUCT_SLUG)!;

export function BatterySummary({ detail = false }: { detail?: boolean }) {
  const href = productPath(battery.slug);
  return (
    <div style={css`display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:center;background:white;padding:24px;border:1px solid #E3EAE8;border-radius:18px`}>
      <Image src={battery.image} alt="باتری لیتیومی گرووات Hope 5.5L-A1" width={240} height={240} priority={detail} style={{ objectFit: "contain", maxWidth: "100%" }} />
      <div style={{ flex: "1 1 320px", minWidth: 0 }}>
        {detail ? (
          <h1 style={css`margin:0;font-size:25px;line-height:1.7`}>{battery.name}</h1>
        ) : (
          <h2 style={css`margin:0;font-size:20px;line-height:1.8`}><Link href={href}>{battery.name}</Link></h2>
        )}
        <p style={css`margin:12px 0;color:#0F5B52;font-size:22px;font-weight:800`}>
          {fa(battery.price)} تومان
        </p>
        <p style={css`line-height:2;color:#3D5451`}>
          {detail ? battery.description : "برای برق اضطراری خانه، ظرفیت قابل استفاده این باتری ۵٫۱۲ کیلووات‌ساعت است. پیش از خرید، مصرف وسایل ضروری و سازگاری اینورتر خود را بررسی کنید."}
        </p>
        {detail ? (
          <p style={css`margin:8px 0 0;color:#4C6360`}>برای تأیید موجودی و ثبت سفارش تلفنی با فروش تماس بگیرید.</p>
        ) : (
          <Link href={href} style={css`font-weight:700`}>مشخصات باتری گرووات و محاسبه زمان برق‌دهی ←</Link>
        )}
      </div>
    </div>
  );
}

export default function CatalogGuide({ category }: { category: Category | null }) {
  return (
    <div className="r-pad" style={css`max-width:1028px;margin:0 auto;padding:36px 24px 60px`}>
      <h1 style={css`font-size:25px;line-height:1.7;margin:0 0 16px`}>
        {category?.heading ?? "فروشگاه تجهیزات انرژی خورشیدی و بادی"}
      </h1>
      {category ? <p style={css`line-height:2;color:#3D5451`}>{category.intro}</p> : (
        <nav aria-label="دسته‌بندی محصولات" style={css`display:flex;flex-wrap:wrap;gap:10px;margin-bottom:24px`}>
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}`} style={css`padding:10px 14px;background:white;border:1px solid #CBD9D6;border-radius:12px`}>{c.name}</Link>
          ))}
        </nav>
      )}
      {(!category || category.name === battery.category) && <BatterySummary />}
      <PhoneEnquiry />
      {category && <CategoryGuide category={category} />}
      <Link href="/calculator" style={css`display:inline-block;margin-top:24px;color:#0F5B52;font-weight:700`}>محاسبه ظرفیت سیستم خورشیدی ←</Link>
    </div>
  );
}
