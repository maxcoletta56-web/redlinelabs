import type { Metadata } from "next";
import { verifyOrderPayment } from "@/app/order/[reference]/verify/actions";
import { normalizeOrderReference } from "@/lib/order-reference";
import { findOrder } from "@/lib/orders";
import { paymentVerifyView, readPaymentVerifyToken } from "@/lib/payment-verify";
import { formatPrice } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ token?: string | string[]; error?: string | string[]; paid?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { reference } = await params;
  const normalized = normalizeOrderReference(reference) ?? "order";
  return pageMetadata({
    title: `Verify payment ${normalized}`,
    description: "Confirm a Redline Labs bank transfer. This page is not indexed.",
    path: `/order/${normalized}/verify`,
    index: false,
  });
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function VerifyPaymentPage({ params, searchParams }: Props) {
  const { reference } = await params;
  const query = await searchParams;
  const pageReference = normalizeOrderReference(reference);
  const token = first(query.token) ?? "";
  const tokenReference = readPaymentVerifyToken(token, process.env.ADMIN_API_SECRET);
  const order =
    tokenReference && tokenReference === pageReference
      ? await findOrder(tokenReference).catch(() => null)
      : null;
  const error = first(query.error);
  const view = paymentVerifyView({
    tokenReference,
    pageReference,
    status: order?.status ?? null,
    error: error === "failed" ? "failed" : null,
  });
  const amount = order ? formatPrice(order.totalCents / 100) : "";

  return (
    <div className="wrap max-w-[560px] py-16">
      <p className="kicker mb-3">Payment</p>
      <h1 className="mb-3 text-[2rem] font-semibold tracking-[-0.03em]">
        {view === "paid" ? "Payment verified" : "Verify payment"}
      </h1>
      {view === "invalid" && (
        <p className="text-sm leading-7 text-[#8f8c84]">
          This payment link is not valid. Open the link in the order email, or mark the order paid from the desk.
        </p>
      )}
      {view === "cancelled" && (
        <p className="text-sm leading-7 text-[#8f8c84]">
          Order {pageReference} was cancelled, so this payment cannot be verified.
        </p>
      )}
      {view === "failed" && (
        <p className="mb-6 text-sm leading-7 text-[#d4af37]" role="alert">
          The payment could not be verified. Try the link again in a moment.
        </p>
      )}
      {view === "paid" && (
        <p className="text-sm leading-7 text-[#8f8c84]">
          {amount} for order {pageReference} is marked paid. The customer has been emailed.
        </p>
      )}
      {(view === "form" || view === "failed") && pageReference && (
        <>
          <p className="mb-8 text-sm leading-7 text-[#8f8c84]">
            Confirm that {amount} arrived for order {pageReference}. This marks the order paid and emails the customer.
          </p>
          <form action={verifyOrderPayment} className="surface p-6">
            <input type="hidden" name="reference" value={pageReference} />
            <input type="hidden" name="token" value={token} />
            <button type="submit" className="btn w-full">
              Verify payment
            </button>
          </form>
        </>
      )}
    </div>
  );
}
