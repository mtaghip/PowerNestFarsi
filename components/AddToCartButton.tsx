"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { css } from "@/lib/css";
import { addToCartAction } from "@/app/actions";

type Status = "idle" | "added" | "unavailable" | "failed";

const MESSAGES: Record<Exclude<Status, "idle" | "added">, string> = {
  unavailable: "این کالا در حال حاضر موجود نیست.",
  failed: "افزودن به سبد انجام نشد. اتصال اینترنت را بررسی کنید و دوباره امتحان کنید؛ اگر باز هم نشد، صفحه را تازه کنید.",
};

/**
 * The one add-to-cart button, used by product cards and the product page.
 *
 * Every outcome is visible. Before this, a successful add only changed the
 * small count in the header, and a failed one changed nothing — so from the
 * visitor's side a working button and a broken one looked the same.
 *
 * A failure is caught here rather than left to the error boundary: the
 * likeliest cause is the network, or a page left open across a deploy (whose
 * server action no longer exists), and both are fixed by trying again or
 * reloading, which is what the message says.
 */
export default function AddToCartButton({
  productId,
  inStock,
  quantity = 1,
  label,
  size = "card",
}: {
  productId: string;
  inStock: boolean;
  quantity?: number;
  label: string;
  size?: "card" | "large";
}) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<Status>("idle");
  const [justAdded, setJustAdded] = useState(false);

  // The button returns to its normal label shortly after a success, so it is
  // obvious it can be pressed again; the confirmation line stays.
  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 2500);
    return () => clearTimeout(t);
  }, [justAdded]);

  function add() {
    const fd = new FormData();
    fd.set("productId", productId);
    fd.set("qty", String(quantity));
    startTransition(async () => {
      try {
        const result = await addToCartAction(fd);
        if (result.ok) {
          setStatus("added");
          setJustAdded(true);
        } else {
          setStatus(result.reason === "unavailable" ? "unavailable" : "failed");
        }
      } catch {
        setStatus("failed");
      }
    });
  }

  const disabled = !inStock || pending;
  const large = size === "large";
  const background = !inStock ? "#CBD9D6" : justAdded ? "#1D7A4C" : "#0F5B52";
  const text = !inStock ? "ناموجود" : pending ? "در حال افزودن…" : justAdded ? "✓ اضافه شد" : label;

  return (
    <div style={css`display:flex;flex-direction:column;gap:8px;width:100%`}>
      <button
        type="button"
        onClick={add}
        disabled={disabled}
        aria-busy={pending}
        style={css`width:100%;border:0;background:${background};color:#fff;padding:${large ? "15px" : "12px"};border-radius:${large ? "11px" : "10px"};font-size:${large ? "15px" : "14px"};font-weight:${large ? "700" : "600"};cursor:${!inStock ? "not-allowed" : pending ? "progress" : "pointer"};opacity:${pending ? "0.75" : "1"};transition:background .2s`}
      >
        {text}
      </button>

      {/* Announced by screen readers as well as shown. */}
      <div aria-live="polite" style={css`min-height:0`}>
        {status === "added" && (
          <div style={css`display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px;color:#1D7A4C;font-weight:600`}>
            <span>✓ به سبد خرید اضافه شد</span>
            <Link href="/cart" style={css`color:#0F5B52;font-weight:700`}>
              مشاهده سبد خرید ←
            </Link>
          </div>
        )}
        {(status === "unavailable" || status === "failed") && (
          <div role="alert" style={css`font-size:13px;line-height:1.8;color:#B4453A;font-weight:600`}>
            {MESSAGES[status]}
          </div>
        )}
      </div>
    </div>
  );
}
