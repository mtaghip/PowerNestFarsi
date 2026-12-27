"use server";

import { randomInt } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { unavailable } from "@/lib/storefront";
import { prisma } from "@/lib/prisma";
import { addToCart, decrementInCart, removeFromCart, getCartWithItems, clearCart } from "@/lib/cart";

const VAT_RATE = 0.09;
const FREE_SHIPPING_OVER = 500_000_000;
const SHIPPING_FLAT = 4_500_000;

/**
 * Out-of-stock products must not be purchasable. The UI disables their
 * add-to-cart buttons, but that is only a hint — this is the check that
 * actually holds, since a form post can be replayed with any product id.
 */
async function isPurchasable(productId: string): Promise<boolean> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { stock: true },
  });
  return Boolean(product?.stock);
}

export type AddToCartResult = { ok: true } | { ok: false; reason: "invalid" | "unavailable" };

/**
 * Returns what happened rather than nothing, so the button can tell the
 * visitor. It used to return void: a refused add (an item that had just gone
 * out of stock) looked exactly like a successful one, and both looked like
 * nothing happening at all.
 */
export async function addToCartAction(formData: FormData): Promise<AddToCartResult> {
  const productId = String(formData.get("productId") ?? "");
  const qty = Math.max(1, Math.floor(Number(formData.get("qty") ?? 1)) || 1);
  if (!productId) return { ok: false, reason: "invalid" };
  if (!(await isPurchasable(productId))) return { ok: false, reason: "unavailable" };
  await addToCart(productId, qty);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function incCartAction(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;
  if (!(await isPurchasable(productId))) return;
  await addToCart(productId, 1);
  revalidatePath("/", "layout");
}

export async function decCartAction(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;
  await decrementInCart(productId);
  revalidatePath("/", "layout");
}

export async function removeCartAction(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;
  await removeFromCart(productId);
  revalidatePath("/", "layout");
}

export async function addPackageAction(formData: FormData) {
  const productSlug = String(formData.get("productSlug") ?? "");
  const product = await prisma.product.findUnique({ where: { slug: productSlug } }).catch(unavailable);
  if (product === undefined) redirect("/consult");
  if (product?.stock) {
    await addToCart(product.id, 1);
  }
  revalidatePath("/", "layout");
  redirect("/cart");
}

function trackingCode(): string {
  return `AN-${randomInt(10000, 99999)}`;
}

export async function placeOrderAction(formData: FormData) {
  const cart = await getCartWithItems();
  if (!cart || cart.items.length === 0) {
    redirect("/cart");
  }

  const name = String(formData.get("name") ?? "");
  const phone = String(formData.get("phone") ?? "");
  const province = String(formData.get("province") ?? "");
  const postalCode = String(formData.get("postalCode") ?? "");
  const address = String(formData.get("address") ?? "");
  const paymentMethod = String(formData.get("paymentMethod") ?? "gateway");

  const subtotal = cart.items.reduce((sum, it) => sum + it.product.price * it.quantity, 0);
  const vat = Math.round(subtotal * VAT_RATE);
  const shipping = subtotal === 0 || subtotal > FREE_SHIPPING_OVER ? 0 : SHIPPING_FLAT;
  const total = subtotal + vat + shipping;

  const order = await prisma.order.create({
    data: {
      trackingCode: trackingCode(),
      name,
      phone,
      province,
      postalCode,
      address,
      paymentMethod,
      status: "pending",
      subtotal,
      vat,
      shipping,
      total,
      items: {
        create: cart.items.map((it) => ({
          productId: it.productId,
          name: it.product.name,
          price: it.product.price,
          quantity: it.quantity,
        })),
      },
    },
  });

  await clearCart();
  revalidatePath("/", "layout");
  redirect(`/cart?ordered=${order.trackingCode}`);
}

export async function submitConsultAction(formData: FormData) {
  const name = String(formData.get("name") ?? "");
  const phone = String(formData.get("phone") ?? "");
  const company = String(formData.get("company") ?? "") || null;
  const city = String(formData.get("city") ?? "");
  const projectType = String(formData.get("projectType") ?? "خانگی");
  const message = String(formData.get("message") ?? "");
  // Present only when the enquiry started from a product page's استعلام button.
  const productSlug = String(formData.get("productSlug") ?? "").trim() || null;

  await prisma.lead.create({
    data: { name, phone, company, city, projectType, message, productSlug },
  }).catch((error) => {
    unavailable(error);
    redirect("/consult?offline=1");
  });

  redirect("/consult?sent=1");
}
