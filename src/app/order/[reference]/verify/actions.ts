"use server";

import { redirect } from "next/navigation";
import { normalizeOrderReference } from "@/lib/order-reference";
import {
  OrderCancelledError,
  findOrder,
  markOrderPaidWithPaymentEmail,
} from "@/lib/orders";
import { paymentVerifyDecision, readPaymentVerifyToken } from "@/lib/payment-verify";

function back(reference: string, token: string, error: string): never {
  const query = new URLSearchParams({ token, error });
  redirect(`/order/${reference}/verify?${query.toString()}`);
}

/** Marks the order paid from the merchant email link. The token is the credential. */
export async function verifyOrderPayment(formData: FormData) {
  const reference = normalizeOrderReference(String(formData.get("reference") ?? ""));
  const token = String(formData.get("token") ?? "");
  const tokenReference = readPaymentVerifyToken(token, process.env.ADMIN_API_SECRET);
  if (!reference || tokenReference !== reference) {
    redirect("/order/invalid/verify?error=invalid");
  }

  const existing = await findOrder(reference).catch(() => null);
  const decision = paymentVerifyDecision(existing?.status ?? null);
  if (decision === "paid") {
    redirect(`/order/${reference}/verify?${new URLSearchParams({ token, paid: "1" }).toString()}`);
  }
  if (decision === "cancelled") {
    back(reference, token, "cancelled");
  }

  let outcome: "paid" | "missing" | "cancelled" | "failed" = "missing";
  try {
    const order = await markOrderPaidWithPaymentEmail(reference);
    if (order) {
      outcome = "paid";
    } else {
      const after = await findOrder(reference).catch(() => null);
      if (after?.status === "paid") outcome = "paid";
      else if (after?.status === "cancelled") outcome = "cancelled";
    }
  } catch (error) {
    if (error instanceof OrderCancelledError) {
      outcome = "cancelled";
    } else {
      console.error("[order] email payment verify failed", {
        reference,
        errorName: error instanceof Error ? error.name : "unknown",
      });
      outcome = "failed";
    }
  }

  if (outcome === "paid") {
    redirect(`/order/${reference}/verify?${new URLSearchParams({ token, paid: "1" }).toString()}`);
  }
  back(reference, token, outcome);
}
