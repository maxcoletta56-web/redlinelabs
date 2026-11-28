# Redlinelabs Website Health

Last Updated: 28 November 2026

Overall Status: Production branch `cursor/redlinelabs-shop-1c01` is at `9fab0f9` (PR #151). All 30 catalogue photos are still 1024×1024 JPEGs. The studio ground is now cream (sampled `#f5f1e8`) instead of black, and the product card, product page, cart, and drawer use the same light well (`bg-[#f6f1e8]`). Sampled labels still match the listings: Ipamorelin `10 MG`, Retatrutide `10 / 13 / 20 / 30 MG`, HCG `5000 / 10,000 IU`, CJC/IPAMORELIN `5/5 / 10/5 MG`, Tesamorelin `10 MG`. GHK-CU and Melanotan 2 have no strength badge. The parent commit `14f117c` (PR #149) hides PayPal unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal` and the PayPal credentials exist. PayID is the checkout customers see. GitHub CI run `46141476134` passed lint, typecheck, and build. GitHub recorded production deployment `8128892946` as successful. This environment cannot open TLS to `redlinelabs.shop` or `*.vercel.app`, so the live pages were not opened here. The storefront is still Redline Labs black and gold. The cream well is only behind the vial photos.

## Critical Issues

None confirmed in this pass. PayID checkout and the order database still refuse to run when `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, or `DATABASE_URL` are unset. A green deploy does not prove those variables are set. Distribution sign-in also stays closed until a session secret exists: `DISTRIBUTION_SESSION_SECRET`, or `ADMIN_API_SECRET` of at least 16 characters.

## High Priority Issues

- The home hero in `src/app/page.tsx` still floats the catalogue JPEGs on the black page with `object-contain drop-shadow-2xl`. Those files are now opaque cream squares, so the vials no longer blend into the hero. The product card, product page, cart, and drawer were given the light well. Checkout does not render a product image. Do not replace the JPEGs from a health pass.
- On `9fab0f9` the join popup stays mounted in `Providers`. The cart drawer is `z-50` and the dialog is `z-[45]`, so Checkout can client-navigate to `/checkout` while the dialog is open. The dialog then keeps `document.body` scroll-locked. Opening depends on `shouldInviteOnPath`, which does not hide an already-open dialog. `shouldKeepInviteOpen` is still absent. The dismissal key is `redline-club-invite-v4`. Do not restyle the popup from a health pass. Draft PR #122 (`rlredlinelabs-website-health-a440`) stops at `7f2cafe`. Do not merge #122 as it stands.
- `vercel.json` builds with `node scripts/ensure-comments-table.mjs && node scripts/ensure-orders-table.mjs && next build`. `package.json` `build` also runs `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`. Production therefore skips both schema scripts. Distribution tables are created on first use by `ensureTable` in `src/lib/distribution-db.ts`. Club runtime creation still does not hash legacy plaintext member codes and does not drop `NOT NULL` on `member_code`. A paid $15 order can be stored while activation fails. Draft PR #115 already edits `vercel.json` and does not include the distribution script. Do not open a second `vercel.json`. Do not merge #115 unless asked. If that alignment is redone, include both omitted scripts and keep this report.
- `reports/project-overview.md` and `README.md` on `9fab0f9` still described PayPal as offered beside PayID whenever the credentials exist, and the README still said club earning stays off. PR #149 hid PayPal unless the public flag is `paypal`. Earning is on at 1 point per $1 from 20 October 2026, and `centsPerRedeemBlock` stays null. This branch corrects those descriptions. It does not change checkout or the club.

## Medium Priority Issues

- `/club` and `/club/specials` are indexable and missing from `sitemap.ts`. `/club/balance` is `noindex` and should stay out. `robots.ts` does not disallow `/club`.
- Distribution remains a header link from the `lg` breakpoint and a footer link. This pass did not open a browser, so crowding at 1024px is unverified. The page is `noindex`, `robots.txt` disallows `/distribution`, and the sitemap does not list it.
- `CLUB_PROGRAM.approved` is `true`. Earn 1 point per $1 from `2026-10-20T00:00:00.000Z`. Bronze, Silver, Gold, and Platinum start at $500, $1,000, $1,500, and $2,000. `centsPerRedeemBlock` stays `null`, so points do not reduce checkout. The price is a one-time $15 sign-up (`MEMBERSHIP_PRICE_CENTS` 1500).
- CI runs lint, typecheck, and build. It does not run `npm test`. `products.test.ts` checks that each listing image file exists. It does not read the printed dose.
- Open health PRs #147, #140, and #136, and the older draft health PRs, stop before `9fab0f9`. Do not merge them over this report. #147 records `e141d97` and does not include the PayPal opt-in or the light wells.
- Open Whop checkout PRs are still present, including #152, which is not a draft. Do not merge one onto this checkout without keeping PayID, Australian shipping, `normalizeShipping`, and the #149 rule that PayPal stays hidden unless the flag is `paypal`.
- Open PR #142 (`cf27960`) is still not an ancestor of `9fab0f9`. Do not treat it as merged.

## Low Priority Issues

- JPEG corners sample as `#f5f1e8`. The CSS wells are `#f6f1e8`. That is one red-channel step, consistent with JPEG compression of the same cream. Do not repaint the catalogue from a health pass.
- The product page photo no longer uses the `surface` class. It uses the cream well and the same gold hairline (`rgba(212,175,55,0.16)`). The card keeps `surface` on the article and the cream well on the photo.
- The spend tiers live at `/club/specials`. The path still says specials.
- Root `index.mts` and the `ai` dependency are still outside the storefront.
- `reports/ecommerce-cro-health.md` and `reports/security-compliance-health.md` still name Stripe and `src/lib/stripe.ts`, which are not on `9fab0f9`. Do not rewrite those specialist reports from a health pass, and do not reintroduce Stripe from them.

## Changes Made

- Replaced the 25 October website health report, which still described `72ef9e3`, with this record of `9fab0f9`.
- Corrected `reports/project-overview.md` so PayPal stays hidden unless the public flag is `paypal`, and noted the light catalogue wells.
- Corrected the README lead, the PayPal paragraph, and the club sentence so they match PayID checkout and earning that does not reduce the total.

## Tests Performed

- Inspected the #151 diff: 30 JPEGs plus the cream well on the product card, product page, cart line, and cart drawer. The home hero was not in that diff.
- Sampled every new JPEG with ffmpeg. All 30 are 1024×1024. All four corners and the top middle are `#f5f1e8`. The same pixels on `ipamorelin.jpg` and `ghk-cu.jpg` at `14f117c` were `#000000`.
- Read label crops for Ipamorelin, Retatrutide, GHK-CU, HCG, CJC/IPAMORELIN, Melanotan 2, and Tesamorelin, and matched the printed name and dose to `src/data/products.json`.
- Confirmed `shouldKeepInviteOpen` is absent, `vercel.json` still omits the club and distribution scripts, and `/club` is absent from `sitemap.ts`.
- GitHub CI for `9fab0f9` passed: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46141476134
- GitHub production deployment `8128892946` for `9fab0f9` completed successfully.
- `npm ci` was not retried. This environment still cannot reach `registry.npmjs.org`, and `node_modules` is absent, so lint, `tsc`, `next build`, and `npm test` were not repeated locally. CI already passed lint, typecheck, and build for `9fab0f9`.
- Live TLS to `redlinelabs.shop` was not opened. Prior probes from this environment failed before a status code.

## Build Status

GitHub CI for `9fab0f9` succeeded: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46141476134

GitHub recorded production deployment `8128892946` for `9fab0f9` as successful. This health branch is not a production deploy. Do not promote it unless asked.

## Outstanding Work

- Review this branch. Merge only when explicitly asked.
- Decide how the home hero should hold the cream JPEGs. Do not replace the photos from a health pass.
- Rebase the popup close onto the current production commit only when asked. Do not merge #122, #119, or #115 as they stand.
- When asked to align `vercel.json`, include `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`, and keep this report.
- Add `/club` and `/club/specials` to the sitemap only when asked. Leave `/club/balance` out.
- Confirm `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, `DATABASE_URL`, `ADMIN_API_SECRET`, `DISTRIBUTION_SESSION_SECRET`, `CLUB_CODE_SECRET`, PayPal, and Resend on the Vercel project by name only. Do not copy the values into the repo or this report.

## Recommendations

- Keep the Redline Labs black and gold storefront. The cream well belongs behind the vial photos on the shop surfaces that already use it.
- Leave PayPal hidden unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal`.
- Do not restyle the club popup from a health pass.
- Leave `centsPerRedeemBlock` null so points stay off the checkout total.
- Treat a green Vercel deploy as a successful build, not proof that PayID, the admin secret, or the distribution secret is set.
- Keep one health report on top. Older health PRs will overwrite this one if they merge.
