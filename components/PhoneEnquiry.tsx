import { PHONE_DISPLAY, PHONE_E164 } from "@/lib/contact";
import { css } from "@/lib/css";

export default function PhoneEnquiry({ title = "خرید آنلاین موقتاً در دسترس نیست" }: { title?: string }) {
  return (
    <section role="status" style={css`max-width:980px;margin:28px auto;background:#E8F2F0;border-radius:16px;padding:24px;text-align:center;color:#0F5B52`}>
      <h2 style={css`margin:0;font-size:19px;line-height:1.7`}>{title}</h2>
      <p style={css`margin:8px 0 16px;line-height:1.9;font-size:15px`}>برای مشاوره، استعلام قیمت و موجودی یا ثبت سفارش با ما تماس بگیرید.</p>
      <a href={`tel:${PHONE_E164}`} style={css`display:inline-block;background:#0F5B52;color:white;padding:12px 24px;border-radius:12px;font-weight:700`}>
        تماس با فروش · <bdi dir="ltr">{PHONE_DISPLAY}</bdi>
      </a>
    </section>
  );
}
