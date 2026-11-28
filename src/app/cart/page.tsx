"use client";

import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductImage } from "@/components/ProductImage";
import { PromoCodeForm } from "@/components/PromoCodeForm";
import { MAX_QTY, itemKey, useCart } from "@/lib/cart";
import { useCheckoutAvailability, type CheckoutAvailability } from "@/components/PaymentMethodChoice";
import { checkoutTotals } from "@/lib/promo-pricing";
import { usePromo } from "@/lib/promo-state";
import { formatPrice, optionLabel, productPhotoKind } from "@/lib/products";
import { centsToDollars } from "@/lib/store-credit";
import type { CheckoutPaymentMethod } from "@/lib/payments-provider";

function cartPaymentCopy(methods: readonly CheckoutPaymentMethod[]) {
  const bank = methods.includes("bank_transfer");
  const card = methods.includes("whop");
  const paypal = methods.includes("paypal");
  if (bank && card && paypal) {
    return "Checkout can be paid by PayID / bank transfer, card, or PayPal.";
  }
  if (bank && card) return "Checkout can be paid by PayID / bank transfer or card.";
  if (bank && paypal) {
    return "Checkout can be paid by PayID / bank transfer, or with PayPal or card.";
  }
  if (card && paypal) return "Checkout can be paid by card or PayPal.";
  if (paypal) return "Checkout is charged through PayPal card checkout.";
  if (card) return "Checkout is paid by card.";
  return "Checkout is paid by Australian bank transfer or PayID.";
}

function offeredMethods(availability: CheckoutAvailability): readonly CheckoutPaymentMethod[] {
  return availability.ready ? availability.methods : [availability.defaultMethod];
}

export default function CartPage() {
  const { items, updateQty, removeItem } = useCart();
  const { promo } = usePromo();
  const availability = useCheckoutAvailability();
  const totals = checkoutTotals({ items, promo });

  return (
    <div className="wrap max-w-[980px] py-16">
      <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Cart" }]} />
      <p className="kicker mb-3">Order</p>
      <h1 className="mb-10 text-[2.15rem] font-semibold tracking-[-0.03em] text-white">Cart</h1>
      {items.length === 0 ? (
        <div className="surface p-12 text-center">
          <p className="mb-6 text-sm text-[#8f8c84]">Your cart is empty.</p>
          <Link href="/shop" className="btn">
            Return to catalogue
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
          <ul className="space-y-4">
            {items.map((item) => (
              <li
                key={itemKey(item)}
                className="surface flex gap-4 p-4"
              >
                <ProductImage
                  src={item.image}
                  alt={`${item.name} ${productPhotoKind(item.name)}`}
                  width={88}
                  height={88}
                  className="h-[88px] w-[88px] object-contain"
                />
                <div className="flex-1">
                  <Link href={`/product/${item.slug}`} className="text-[16px] font-medium text-white hover:text-[#d4af37]">
                    {item.name}
                  </Link>
                  {item.option && (
                    <p className="text-sm text-[#8f8c84]">
                      {optionLabel(item, item.option)}
                    </p>
                  )}
                  <p className="mt-1 text-[#d4af37]">{formatPrice(item.price)}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm text-[#8f8c84]">
                      <span className="sr-only">Quantity for {item.name}</span>
                      <input
                        type="number"
                        min={1}
                        max={MAX_QTY}
                        inputMode="numeric"
                        aria-label={`Quantity for ${item.name}`}
                        value={item.qty}
                        onChange={(e) =>
                          updateQty(itemKey(item), Number(e.target.value) || 1)
                        }
                        className="field w-16 py-1"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => removeItem(itemKey(item))}
                      className="text-sm text-[#8f8c84] hover:text-[#d4af37]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="surface h-fit p-6">
            <div className="mb-4 flex justify-between text-sm">
              <span>Subtotal</span>
              <span className="text-[#d4af37]">
                {formatPrice(centsToDollars(totals.catalogCents))}
              </span>
            </div>
            <PromoCodeForm id="cart-checkout-code" />
            {totals.discountCents > 0 && (
              <div className="mb-4 flex justify-between text-sm">
                <span>{promo?.percentOff}% off total</span>
                <span className="text-[#d4af37]">
                  −{formatPrice(centsToDollars(totals.discountCents))}
                </span>
              </div>
            )}
            {totals.discountCents > 0 && (
              <div className="mb-4 flex justify-between text-sm">
                <span>Due</span>
                <span className="text-[#d4af37]">
                  {formatPrice(centsToDollars(totals.discountedCents))}
                </span>
              </div>
            )}
            <p className="mb-4 text-xs leading-6 text-[#8f8c84]">
              {cartPaymentCopy(offeredMethods(availability))} Apply a coupon for 20% off the
              total order amount. Dispatch notes are on the{" "}
              <Link href="/shipping-policy" className="text-[#d4af37]">
                Shipping Policy
              </Link>
              .
            </p>
            <Link href="/checkout" className="btn w-full">
              Continue to checkout
            </Link>
            <Link href="/shop" className="btn-ghost mt-3 w-full">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
