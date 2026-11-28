import assert from "node:assert/strict";
import test from "node:test";
import { resolveCartLines } from "./order.ts";

test("a saved Melanotan vial checks out as 10 MG", () => {
  const [line] = resolveCartLines([{ slug: "melanotan-2", option: "Vial", qty: 1 }]);
  assert.equal(line?.option, "10");
  assert.equal(line?.variantLabel, "MG");
  assert.equal(line?.sku, "MT2");
  assert.equal(line?.unitAmountCents, 7000);
});

test("Melanotan nasal spray stays a separate option", () => {
  const [line] = resolveCartLines([
    { slug: "melanotan-2", option: "Nasal Spray", qty: 2 },
  ]);
  assert.equal(line?.option, "Nasal Spray");
  assert.equal(line?.sku, "MT2NS");
  assert.equal(line?.qty, 2);
});

test("a saved undosed listing checks out as its 10 MG vial", () => {
  const [line] = resolveCartLines([{ slug: "tb4", qty: 1 }]);
  assert.equal(line?.option, "10");
  assert.equal(line?.sku, "TB4");
  assert.equal(line?.unitAmountCents, 12500);
});

test("an unknown option is still rejected", () => {
  assert.throws(
    () => resolveCartLines([{ slug: "melanotan-2", option: "20", qty: 1 }]),
    /Choose a valid option/,
  );
});
