import { createHmac, timingSafeEqual } from "node:crypto";
import { normalizeOrderReference } from "./order-reference.ts";

/** Bank transfers can arrive after the weekend, so the email link stays usable. */
export const PAYMENT_VERIFY_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export type PaymentVerifyView = "form" | "paid" | "cancelled" | "invalid" | "failed";

function signaturesMatch(provided: string, expected: string) {
  if (!/^[a-f0-9]{64}$/.test(provided) || !/^[a-f0-9]{64}$/.test(expected)) return false;
  return timingSafeEqual(Buffer.from(provided, "hex"), Buffer.from(expected, "hex"));
}

function sign(secret: string, payload: string) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

/**
 * A link for the merchant email. The secret is `ADMIN_API_SECRET`. Nothing is
 * returned when the reference or the secret is missing, so the email simply
 * omits the link.
 */
export function createPaymentVerifyToken(
  reference: string,
  secret: string | undefined,
  now = Date.now(),
): string | null {
  const normalized = normalizeOrderReference(reference);
  const key = secret?.trim() ?? "";
  if (!normalized || !key) return null;
  const expiresAt = now + PAYMENT_VERIFY_TTL_MS;
  const payload = `${normalized}.${expiresAt}`;
  return Buffer.from(`${payload}.${sign(key, payload)}`, "utf8").toString("base64url");
}

/** The order reference inside a token, or null when the token is bad or expired. */
export function readPaymentVerifyToken(
  token: string | null | undefined,
  secret: string | undefined,
  now = Date.now(),
): string | null {
  const key = secret?.trim() ?? "";
  if (!key || !token) return null;
  let decoded = "";
  try {
    decoded = Buffer.from(token, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const parts = decoded.split(".");
  if (parts.length !== 3) return null;
  const [reference, expiresRaw, signature] = parts;
  const normalized = normalizeOrderReference(reference);
  const expiresAt = Number(expiresRaw);
  if (!normalized || !Number.isSafeInteger(expiresAt)) return null;
  const payload = `${normalized}.${expiresAt}`;
  if (!signaturesMatch(signature ?? "", sign(key, payload))) return null;
  if (expiresAt <= now) return null;
  return normalized;
}

/**
 * What the confirm action should do with the row it just read.
 * A missing row still attempts the write. A cancelled row does not: the
 * paid update would otherwise reopen it when no club points were redeemed.
 */
export function paymentVerifyDecision(
  status: "awaiting_payment" | "paid" | "cancelled" | null,
): "mark" | "paid" | "cancelled" {
  if (status === "paid") return "paid";
  if (status === "cancelled") return "cancelled";
  return "mark";
}

export function paymentVerifyView(input: {
  tokenReference: string | null;
  pageReference: string | null;
  status: "awaiting_payment" | "paid" | "cancelled" | null;
  error?: string | null;
}): PaymentVerifyView {
  if (!input.tokenReference || input.tokenReference !== input.pageReference) return "invalid";
  if (input.status === "paid") return "paid";
  if (input.status === "cancelled") return "cancelled";
  if (input.error === "failed") return "failed";
  if (input.status !== "awaiting_payment") return "invalid";
  return "form";
}
