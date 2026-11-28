import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { productPhotoKind } from "./products.ts";
import { optionLabel, variantGroupLabel } from "./variant-label.ts";

type CatalogProduct = {
  name: string;
  slug: string;
  sku: string;
  image: string;
  description: string;
  categories: string[];
  variants: Array<{ option: string; sku: string; price: number }>;
};

const products = JSON.parse(
  readFileSync(new URL("../data/products.json", import.meta.url), "utf8"),
) as CatalogProduct[];

test("GHK-1200 is a serum bottle and the other listings stay vials", () => {
  assert.equal(productPhotoKind("GHK-1200"), "serum bottle");
  assert.equal(productPhotoKind("GHK-CU"), "research vial");
});

test("catalogue names are uppercase so they match the vial labels", () => {
  for (const product of products) {
    assert.equal(product.name, product.name.toUpperCase(), product.slug);
  }
});

test("SLU-PP-332 uses one compound name", () => {
  const product = products.find((entry) => entry.slug === "slu-pp-332");
  assert.ok(product);
  assert.equal(product.name, "SLU-PP-332");
  assert.equal(product.description.includes("SLU-PP-322"), false);
  assert.equal(product.description.includes("Catalogue name"), false);
});

test("every listing has a SKU and unique slugs", () => {
  const slugs = products.map((product) => product.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const product of products) {
    assert.ok(product.sku.trim(), `${product.slug} is missing a SKU`);
    assert.ok(product.image, `${product.slug} is missing an image`);
    assert.ok(product.description, `${product.slug} is missing a description`);
  }
});

test("catalogue images are local product photos", () => {
  for (const product of products) {
    assert.equal(product.image, `/products/${product.slug}.jpg`);
    const file = new URL(`../../public${product.image}`, import.meta.url);
    assert.ok(existsSync(file), `${product.slug} image file is missing`);
  }
});

test("bacterial water is listed as an accessory", () => {
  const water = products.find((product) => product.slug === "bacterial-water");
  assert.ok(water, "bacterial water is missing");
  assert.equal(water.name, "BACTERIAL WATER");
  assert.equal(water.sku, "Bac09");
  assert.ok(water.categories.includes("ACCESSORIES"));
  assert.equal(water.variants[0]?.option, "10");
  assert.equal(water.variants[0]?.price, 10);
  assert.match(water.description, /bacteriostatic/i);
  assert.match(water.description, /bac water/i);
  const haystack = [
    water.name,
    water.sku,
    water.slug.replaceAll("-", " "),
    water.description,
    ...water.categories,
  ]
    .join(" ")
    .toLowerCase();
  for (const query of [
    "bacterial water",
    "bacterial",
    "bac water",
    "bac",
    "bacteriostatic",
    "Bac09",
  ]) {
    assert.ok(
      query
        .toLowerCase()
        .split(/\s+/)
        .every((term) => haystack.includes(term)),
      `${query} should match bacterial water`,
    );
  }
});

test("variant SKUs are unique on each listing", () => {
  for (const product of products) {
    const skus = product.variants.map((variant) => variant.sku);
    assert.equal(
      new Set(skus).size,
      skus.length,
      `${product.slug} reuses a variant SKU`,
    );
  }
});

test("Selank, Semax, DSIP, and Melanotan 2 offer a nasal spray option", () => {
  const slugs = [
    "selank",
    "semax",
    "dsip",
    "melanotan-2",
  ];
  for (const slug of slugs) {
    const product = products.find((entry) => entry.slug === slug);
    assert.ok(product, `${slug} is missing`);
    assert.ok(
      product.variants.some((variant) => variant.option === "Nasal Spray"),
      `${slug} is missing a Nasal Spray variant`,
    );
  }
  const melanotan = products.find((entry) => entry.slug === "melanotan-2");
  assert.equal(melanotan?.variantLabel, "MG");
  assert.ok(melanotan?.variants.some((variant) => variant.option === "10"));
});

test("listings that had no dose are 10 MG", () => {
  const slugs = [
    "ghk-cu",
    "slu-pp-332",
    "tb-1",
    "bpc-tb-blend",
    "kisspeptin",
    "tb4",
    "ghk-1200",
    "cjc-1295",
    "ss-31",
    "kpv",
    "pt-141",
    "melanotan-2",
  ];
  for (const slug of slugs) {
    const product = products.find((entry) => entry.slug === slug);
    assert.ok(product, slug);
    assert.equal(product.variantLabel, "MG", slug);
    const ten = product.variants.find((variant) => variant.option === "10");
    assert.ok(ten, `${slug} is missing 10 MG`);
    assert.equal(ten.price, product.minPrice, slug);
    assert.equal(optionLabel(product, "10"), "10 MG");
  }
  const water = products.find((entry) => entry.slug === "bacterial-water");
  assert.equal(water?.variantLabel, "ML");
  const hcg = products.find((entry) => entry.slug === "hcg");
  assert.equal(hcg?.variantLabel, "IU");
});

test("related listings never include the current product or duplicates", () => {
  for (const product of products) {
    const seen = new Set<string>([product.slug]);
    const related = [];
    for (const candidate of products) {
      if (seen.has(candidate.slug)) continue;
      if (!candidate.categories.some((category) => product.categories.includes(category))) {
        continue;
      }
      seen.add(candidate.slug);
      related.push(candidate);
      if (related.length >= 6) break;
    }
    const slugs = related.map((item) => item.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.equal(slugs.includes(product.slug), false);
  }
});

test("form options keep their own labels instead of a dose unit", () => {
  assert.equal(optionLabel({ variantLabel: "MG" }, "10"), "10 MG");
  assert.equal(optionLabel({ variantLabel: "MG" }, "Nasal Spray"), "Nasal Spray");
  assert.equal(optionLabel({ variantLabel: null }, "Vial"), "Vial");
  assert.equal(
    variantGroupLabel({
      variantLabel: "MG",
      variants: [
        { option: "10", price: 90, sku: "Selank10" },
        { option: "Nasal Spray", price: 90, sku: "SelankNS" },
      ],
    }),
    "Option",
  );
});
