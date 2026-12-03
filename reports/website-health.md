# Redlinelabs Website Health

Last Updated: 28 November 2026

Overall Status: Production branch `cursor/redlinelabs-shop-1c01` is at `974cfc7` (PR #154). Listings that had no milligram amount now sell as 10 MG, and those vial labels show that dose. Bacterial water stays 10 ML. HCG stays 5000 / 10,000 IU and HMG stays 75 IU. Prices and SKUs on those lines are unchanged. A saved Melanotan cart line whose option is still `Vial` checks out as the 10 MG vial. Catalogue photos are 1024×1024 JPEGs on a black ground again. GitHub CI run `46143068511` passed lint, typecheck, and build. GitHub recorded production deployment `8129101824` as successful. This environment cannot resolve `redlinelabs.shop`, so the live pages were not opened. The storefront is still Redline Labs black and gold.

## Critical Issues

None confirmed in this pass. PayID checkout and the order database still refuse to run when `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, or `DATABASE_URL` are unset. A green deploy does not prove those variables are set. Distribution sign-in also stays closed until a session secret exists: `DISTRIBUTION_SESSION_SECRET`, or `ADMIN_API_SECRET` of at least 16 characters.

## High Priority Issues

- The join popup stays mounted in `Providers`. The cart drawer is `z-50` and the dialog is `z-[45]`, so Checkout can client-navigate to `/checkout` while the dialog is open. The dialog then keeps `document.body` scroll-locked. Opening depends on `shouldInviteOnPath`, which does not hide an already-open dialog. `shouldKeepInviteOpen` is still absent. Do not restyle the popup from a health pass. The hide-during-render fix is on older draft branches that stop before this commit. Do not merge #122, #119, or #117 as they stand.
- `vercel.json` builds with `node scripts/ensure-comments-table.mjs && node scripts/ensure-orders-table.mjs && next build`. `package.json` `build` also runs `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`. Production therefore skips both schema scripts. Distribution tables are created on first use by `ensureTable` in `src/lib/distribution-db.ts`. Club runtime creation still does not hash legacy plaintext member codes and does not drop `NOT NULL` on `member_code`. A paid $15 order can be stored while activation fails. Draft PR #115 already edits `vercel.json` and does not include the distribution script. Do not open a second `vercel.json`. Do not merge #115 unless asked. If that alignment is redone, include both omitted scripts and keep this report.
- `reports/project-overview.md` and `README.md` on `974cfc7` still described PayPal as the checkout customers get, or as offered beside PayID whenever the secrets exist. PayPal stays hidden unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal` and both PayPal credentials exist. Unset, `bank_transfer`, and `bank_transfer_only` stay on PayID. This branch corrects those descriptions. It does not change checkout.

## Medium Priority Issues

- GHK-1200 is now a 10 MG option and the vial label reads `10 MG`. The description still calls it a topical research formulation. Leave the 10 MG option. Reconcile that sentence only when asked.
- The BPC-157/TB-500 blend is one 10 MG option. The description does not state how that amount is split. Leave the option.
- `/club` and `/club/specials` are indexable and still missing from `sitemap.ts`. `/club/balance` is `noindex` and should stay out of the sitemap.
- Distribution is a primary header link and a footer link. The header list is Home, Shop, Club, About, FAQ, Contact, and Distribution, shown from the `lg` breakpoint with no wrap. This pass did not open a browser, so crowding at 1024px is unverified.
- `catalogVariants` still synthesises an option named `Vial` when a product has an empty variant list. No current listing takes that path. New distribution quotes for the former undosed SKUs store the label `10 MG`. Quotes are keyed by SKU, so a quote saved before the rename still matches.
- CI runs lint, typecheck, and build. It does not run `npm test`.
- Draft health PRs #94, #99, #100, #103, #106, #109, #112, #115, #117, #119, #122, #128, #130, #135, #136, #140, #147, and #153 stop at older commits. #153 records the cream-ground photos from `9fab0f9`. Do not merge any of them over this report.
- Open Whop checkout PRs include #155, updated after `974cfc7`. Do not merge one onto this checkout without keeping PayID, Australian shipping, `normalizeShipping`, and the PayPal opt-in.

## Low Priority Issues

- The product card and product page wells are `#0b0b0b` (`.surface` is the same token). The cart thumbnail sits on that surface. The drawer panel is `#080808`. All 30 JPEG corners sample the same near-black as `scripts/assets/vial-label-base.jpg`. A hairline can show in the drawer. Do not restyle it from a health pass.
- The spend tiers live at `/club/specials`. The path still says specials.
- Root `index.mts` and the `ai` dependency are still outside the storefront.
- `scripts/render-product-labels.py` was not changed. Re-running it paints the current catalogue, including the new 10 MG lines, onto the black base. Do not replace the committed JPEGs from a health pass.

## Changes Made

- Replaced the 25 October website health report with this record of `974cfc7`.
- Corrected `reports/project-overview.md` so it names PayID as the checkout customers see, PayPal as opt-in, the 10 MG listings, bacterial water at 10 ML, HCG and HMG in IU, and the black vial photos.
- Corrected `README.md` the same way, and noted that Redline Club earns points that do not reduce checkout.

## Tests Performed

- Inspected the #154 diff: twelve listings gained a 10 MG option (eleven previously had no variants, and Melanotan 2's `Vial` option was renamed). Each new option keeps the listing's existing price and SKU. `matchVariant` maps a stored Melanotan `Vial` to `10` and maps a missing option to the first variant. An unknown option still fails checkout. `readCart` refreshes a matched line from the catalogue and merges duplicate keys.
- Viewed the vial labels for GHK-CU (`10 MG`), Melanotan 2 (`10 MG`), bacterial water (`10 ML`), HCG (`5000 / 10,000 IU`), HMG (`75 IU`), Retatrutide (`10 / 13 / 20 / 30 MG`), GHK-1200 (`10 MG`), and the BPC-157/TB-500 blend (`10 MG`). All 30 catalogue JPEGs are 1024×1024. Their corners match the black base. None still use the cream ground from `9fab0f9`.
- GitHub CI for `974cfc7` passed: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46143068511
- `curl` to `https://redlinelabs.shop/` failed in this environment because the host did not resolve. The live shop, cart, and checkout were not opened.
- `npm ci` was not retried. Registry access from this environment has been failing, and `node_modules` was absent. Lint, `tsc`, and `next build` were not repeated locally. CI already passed those for `974cfc7`.
- With an uncommitted local stub of `@neondatabase/serverless`, `node --experimental-strip-types --import ./scripts/register-test-hooks.mjs --test` on `products.test.ts`, `order-lines.test.ts`, `distribution.test.ts`, and `payments-provider.test.ts`: 30 passed, 0 failed. The stub was not committed. The full `npm test` suite was not run.

## Build Status

GitHub CI for `974cfc7` succeeded: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46143068511

GitHub recorded production deployment `8129101824` for `974cfc7` as successful. This health branch is not a production deploy. Do not promote it unless asked.

## Outstanding Work

- Review this branch. Merge only when explicitly asked.
- Rebase the popup close onto the current production commit when asked. Do not merge #122, #119, #117, or #115 as they stand.
- When asked to align `vercel.json`, include `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`, and keep this report.
- Confirm `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, `DATABASE_URL`, `ADMIN_API_SECRET`, `DISTRIBUTION_SESSION_SECRET`, `CLUB_CODE_SECRET`, PayPal, and Resend on the Vercel project by name only. Do not copy the values into the repo or this report.
- When asked, reconcile the GHK-1200 topical sentence and the BPC-157/TB-500 blend split with the 10 MG options. Do not remove those options from a health pass.
- Add `/club` and `/club/specials` to the sitemap when asked. Leave `/club/balance` out.

## Recommendations

- Keep the Redline Labs black and gold storefront. Do not restyle the club popup or replace the vial photos from a health pass.
- Leave the new 10 MG options, the 10 ML bacterial water, and the IU listings in place.
- Leave PayPal hidden unless the public flag is `paypal`. Do not flip that flag from a health pass.
- Leave `centsPerRedeemBlock` null so points stay off the checkout total.
- Treat a green Vercel deploy as a successful build, not proof that PayID, the admin secret, or the distribution secret is set.
- Keep one health report on top. Older draft health PRs will overwrite this one if they merge.
