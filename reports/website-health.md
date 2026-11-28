# Redlinelabs Website Health

Last Updated: 28 November 2026

Overall Status: Production branch `cursor/redlinelabs-shop-1c01` is at `f96bfb3` (PR #160). GHK-1200 is a 1024×1024 pump serum bottle labeled GHK-1200 10 MG on a black ground. Shop alt text still calls that photo a serum bottle. The other 29 listings stay vials. Price, SKU, and the 10 MG option are unchanged. GitHub CI run `46144832372` passed lint, typecheck, and build. GitHub recorded production deployment `8129344311` as successful. This environment cannot resolve `redlinelabs.shop`, so the live pages were not opened. The storefront is still Redline Labs black and gold.

## Critical Issues

None confirmed in this pass. PayID checkout and the order database still refuse to run when `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, or `DATABASE_URL` are unset. A green deploy does not prove those variables are set. Distribution sign-in also stays closed until a session secret exists: `DISTRIBUTION_SESSION_SECRET`, or `ADMIN_API_SECRET` of at least 16 characters.

## High Priority Issues

- The join popup stays mounted in `Providers`. The cart drawer is `z-50` and the dialog is `z-[45]`, so Checkout can client-navigate to `/checkout` while the dialog is open. The dialog then keeps `document.body` scroll-locked. Opening depends on `shouldInviteOnPath`, which does not hide an already-open dialog. `shouldKeepInviteOpen` is still absent. Do not restyle the popup from a health pass. The hide-during-render fix is on older draft branches that stop before this commit. Do not merge #122, #119, or #117 as they stand.
- `vercel.json` builds with `node scripts/ensure-comments-table.mjs && node scripts/ensure-orders-table.mjs && next build`. `package.json` `build` also runs `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`. Production therefore skips both schema scripts. Distribution tables are created on first use by `ensureTable` in `src/lib/distribution-db.ts`. Club runtime creation still does not hash legacy plaintext member codes and does not drop `NOT NULL` on `member_code`. A paid $15 order can be stored while activation fails. Draft PR #115 already edits `vercel.json` and does not include the distribution script. Do not open a second `vercel.json`. Do not merge #115 unless asked. If that alignment is redone, include both omitted scripts and keep this report.
- `reports/project-overview.md` and `README.md` on `f96bfb3` still described PayPal as the checkout customers get, or as offered beside PayID whenever the secrets exist. PayPal stays hidden unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal` and both PayPal credentials exist. Unset, `bank_transfer`, and `bank_transfer_only` stay on PayID. This branch corrects those descriptions. It does not change checkout. It also names GHK-1200 as a pump serum bottle.

## Medium Priority Issues

- `scripts/render-product-labels.py` still paints every listing, including GHK-1200, onto `scripts/assets/vial-label-base.jpg`. Re-running it would replace the pump bottle with a vial. Leave `public/products/ghk-1200.jpg` as committed in #160.
- The BPC-157/TB-500 blend is one 10 MG option. The description does not state how that amount is split. Leave the option.
- `/club` and `/club/specials` are indexable and still missing from `sitemap.ts`. `/club/balance` is `noindex` and should stay out of the sitemap. `robots.ts` does not disallow `/club`.
- `reports/catalogue-merchandising-health.md` still says GHK-1200 has no size option. The listing is 10 MG at $110, SKU `GHK1200`. Do not rewrite that specialist report from this pass.
- Distribution is a primary header link and a footer link. The header list is Home, Shop, Club, About, FAQ, Contact, and Distribution, shown from the `lg` breakpoint with no wrap. This pass did not open a browser, so crowding at 1024px is unverified.
- `catalogVariants` still synthesises an option named `Vial` when a product has an empty variant list. No current listing takes that path. New distribution quotes for the former undosed SKUs store the label `10 MG`. Quotes are keyed by SKU, so a quote saved before the rename still matches.
- CI runs lint, typecheck, and build. It does not run `npm test`.
- Draft health PR #158 (`rlredlinelabs-website-health-efcf`) stops at `efcf0b1` and still calls the GHK-1200 photo a dropper. Draft health PR #157 stops at `974cfc7` and still calls every photo a vial. Draft health PRs #94, #99, #100, #103, #106, #109, #112, #115, #117, #119, #122, #128, #130, #135, #136, #140, #147, and #153 stop earlier. #153 records the cream-ground photos from `9fab0f9`. Do not merge any of them over this report.
- Open Whop checkout PRs include #159. Do not merge one onto this checkout without keeping PayID, Australian shipping, `normalizeShipping`, and the PayPal opt-in. Open PR #142 (`cf27960`) is still not an ancestor of `f96bfb3`. Do not treat it as merged.

## Low Priority Issues

- The product card and product page wells are `#0b0b0b`. The cart thumbnail sits on that surface. The drawer panel is `#080808`. The GHK-1200 JPEG corners are `#000000`. A hairline can show in the drawer. Do not restyle it from a health pass.
- `productPhotoKind` matches the display name `GHK-1200` and returns `serum bottle`. That still fits a pump. Cart lines refresh `name` from the catalogue, so the cart, drawer, home, product card, and product page all use it. A renamed listing would be described as a research vial until that function changes.
- CI for `f96bfb3` still warned that `src/app/global-error.tsx` calls `window.location.assign("/")`, and that `actions/checkout@v4` and `actions/setup-node@v4` target Node.js 20. The job succeeded. Neither warning comes from #160.
- The spend tiers live at `/club/specials`. The path still says specials.
- Root `index.mts` and the `ai` dependency are still outside the storefront.

## Changes Made

- Replaced the 25 October website health report with this record of `f96bfb3`.
- Corrected `reports/project-overview.md` so it names PayID as the checkout customers see, PayPal as opt-in, the 10 MG listings, bacterial water at 10 ML, HCG and HMG in IU, the black catalogue photos, and GHK-1200 as a pump serum bottle.
- Corrected `README.md` the same way, and noted that Redline Club earns points that do not reduce checkout.

## Tests Performed

- Inspected the #160 diff. The only file changed is `public/products/ghk-1200.jpg`. `productPhotoKind` still returns `serum bottle` for the name `GHK-1200` and `research vial` otherwise. Home, the product card, the product page, the cart, and the drawer use that helper. The decorative home background stays `alt=""`.
- Viewed the GHK-1200 JPEG beside the #156 dropper: the cap is now a pump dispenser. The gold collar, the label `GHK-1200` and `10 MG`, and the research-use line are unchanged. It is 1024×1024. Corner pixels are `#000000`. The catalogue option is still `10` at $110, SKU `GHK1200`. The description still calls the listing a topical research formulation.
- GitHub CI for `f96bfb3` passed: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46144832372
- `curl` to `https://redlinelabs.shop/` failed in this environment because the host did not resolve. The live shop, cart, and checkout were not opened.
- `npm ci` was not retried. Registry access from this environment has been failing, and `node_modules` was absent. Lint, `tsc`, and `next build` were not repeated locally. CI already passed those for `f96bfb3`. This branch changes only the health report, the overview, and the README.
- `node --experimental-strip-types --import ./scripts/register-test-hooks.mjs --test src/lib/products.test.ts src/lib/payments-provider.test.ts`: 18 passed, 0 failed. That run does not need `node_modules`. The full `npm test` suite was not run.

## Build Status

GitHub CI for `f96bfb3` succeeded: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46144832372

GitHub recorded production deployment `8129344311` for `f96bfb3` as successful. This health branch is not a production deploy. Do not promote it unless asked.

## Outstanding Work

- Review this branch. Merge only when explicitly asked.
- Rebase the popup close onto the current production commit when asked. Do not merge #122, #119, #117, #115, #158, or #157 as they stand.
- When asked to align `vercel.json`, include `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`, and keep this report.
- Confirm `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, `DATABASE_URL`, `ADMIN_API_SECRET`, `DISTRIBUTION_SESSION_SECRET`, `CLUB_CODE_SECRET`, PayPal, and Resend on the Vercel project by name only. Do not copy the values into the repo or this report.
- When the label painter next runs, skip `ghk-1200` or give it a pump-bottle base. Do not paint that file back onto the vial.
- When asked, state how the BPC-157/TB-500 10 MG option is split. Do not remove that option from a health pass.
- Add `/club` and `/club/specials` to the sitemap when asked. Leave `/club/balance` out.

## Recommendations

- Keep the Redline Labs black and gold storefront. Do not restyle the club popup or replace the catalogue photos from a health pass.
- Leave the 10 MG options, the 10 ML bacterial water, and the IU listings in place. Leave GHK-1200 as the pump bottle from #160.
- Leave PayPal hidden unless the public flag is `paypal`. Do not flip that flag from a health pass.
- Leave `centsPerRedeemBlock` null so points stay off the checkout total.
- Treat a green Vercel deploy as a successful build, not proof that PayID, the admin secret, or the distribution secret is set.
- Keep one health report on top. Older draft health PRs will overwrite this one if they merge.
