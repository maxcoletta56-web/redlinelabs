import assert from "node:assert/strict";
import test from "node:test";
import {
  PAYMENT_VERIFY_TTL_MS,
  createPaymentVerifyToken,
  paymentVerifyDecision,
  paymentVerifyView,
  readPaymentVerifyToken,
} from "./payment-verify.ts";

const SECRET = "verify-secret";
const NOW = Date.parse("2026-11-28T00:00:00.000Z");

test("a payment link names the order and expires after fourteen days", () => {
  const token = createPaymentVerifyToken("rl-7f3k2q", SECRET, NOW);
  assert.ok(token);
  assert.equal(readPaymentVerifyToken(token, SECRET, NOW + 1_000), "RL-7F3K2Q");
  assert.equal(
    readPaymentVerifyToken(token, SECRET, NOW + PAYMENT_VERIFY_TTL_MS),
    null,
  );
  assert.equal(readPaymentVerifyToken(token, "other-secret", NOW), null);
  assert.equal(createPaymentVerifyToken("nope", SECRET, NOW), null);
  assert.equal(createPaymentVerifyToken("RL-7F3K2Q", "  ", NOW), null);
});

test("a changed signature or a truncated token is rejected", () => {
  const token = createPaymentVerifyToken("RL-7F3K2Q", SECRET, NOW);
  assert.ok(token);
  const decoded = Buffer.from(token, "base64url").toString("utf8");
  const tampered = decoded.replace(/[a-f0-9]{64}$/, (signature) => {
    const next = signature.startsWith("a") ? "b" : "a";
    return `${next}${signature.slice(1)}`;
  });
  const flipped = Buffer.from(tampered, "utf8").toString("base64url");
  assert.equal(readPaymentVerifyToken(flipped, SECRET, NOW), null);
  assert.equal(readPaymentVerifyToken(token.slice(0, 8), SECRET, NOW), null);
  assert.equal(readPaymentVerifyToken("", SECRET, NOW), null);
});

test("a cancelled order is not marked paid from the email link", () => {
  assert.equal(paymentVerifyDecision("awaiting_payment"), "mark");
  assert.equal(paymentVerifyDecision("paid"), "paid");
  assert.equal(paymentVerifyDecision("cancelled"), "cancelled");
  assert.equal(paymentVerifyDecision(null), "mark");
});

test("the verify page only offers the button for an unpaid matching order", () => {
  assert.equal(
    paymentVerifyView({
      tokenReference: "RL-7F3K2Q",
      pageReference: "RL-7F3K2Q",
      status: "awaiting_payment",
    }),
    "form",
  );
  assert.equal(
    paymentVerifyView({
      tokenReference: "RL-7F3K2Q",
      pageReference: "RL-7F3K2Q",
      status: "paid",
    }),
    "paid",
  );
  assert.equal(
    paymentVerifyView({
      tokenReference: "RL-7F3K2Q",
      pageReference: "RL-7F3K2Q",
      status: "cancelled",
    }),
    "cancelled",
  );
  assert.equal(
    paymentVerifyView({
      tokenReference: "RL-7F3K2Q",
      pageReference: "RL-OTHER1",
      status: "awaiting_payment",
    }),
    "invalid",
  );
  assert.equal(
    paymentVerifyView({
      tokenReference: null,
      pageReference: "RL-7F3K2Q",
      status: "awaiting_payment",
    }),
    "invalid",
  );
  assert.equal(
    paymentVerifyView({
      tokenReference: "RL-7F3K2Q",
      pageReference: "RL-7F3K2Q",
      status: "awaiting_payment",
      error: "failed",
    }),
    "failed",
  );
});
