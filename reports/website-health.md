# Redlinelabs Website Health

Last Updated: 28 November 2026

Overall Status: Production branch `cursor/redlinelabs-shop-1c01` is at `4b53e33`. A distributor can mix products. The quote is rejected only when the boxes add up to fewer than five, and the 10% stays on each item's box price. GitHub CI run `46151060108` passed lint, typecheck, and build. GitHub recorded production deployment `8130324396` as successful. This environment cannot resolve `redlinelabs.shop` or the deployment host, so the live pages were not opened here. The storefront is still Redline Labs black and gold. GHK-1200 is still the pump serum bottle.

## Critical Issues

None confirmed in this pass. PayID checkout and the order database still refuse to run when `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, or `DATABASE_URL` are unset. A green deploy does not prove those variables are set. Distribution sign-in stays closed until `DISTRIBUTION_SESSION_SECRET`, or `ADMIN_API_SECRET` of at least 16 characters, exists.

## High Priority Issues

- `parseQuoteRequest` now sums boxes and rejects the quote when the total is under `DISTRIBUTION_MIN_BOXES` (5). A line may be one box. Two boxes of DSIP 15 plus three boxes of MOTS-C 10 is accepted, and each line keeps its own discounted box price (DSIP 15 at $450, MOTS-C 10 at $346.50). Two plus two is rejected. The signed-out page, the approved portal, the quote form, the desk, the approval email, and the README all say "in total". Shop prices are unchanged. Quotes remain DQ references and are not charged at shop checkout.
- The merchant payment-verify link from `a6fb561` is on this commit. The page hides the confirm control when the order is cancelled. The confirm action still calls `markOrderPaidWithPaymentEmail` before it looks at a cancelled row. `MARK_ORDER_PAID` only refuses a cancelled order that redeemed club points, so a cancelled order with no club points can be marked paid by a direct submit of a valid token. Draft PR #165 (`feature/website-health-payment-verify`, `d38cdbc`) adds `paymentVerifyDecision` so a cancelled lookup does not write. Do not merge #165 as it stands: its report stops at `a6fb561` and would replace this one. Rebase only that guard when asked. A failed lookup still falls through to the write.
- On `4b53e33` the join popup stays mounted in `Providers`. The cart drawer is `z-50` and the dialog is `z-[45]`, so Checkout can client-navigate to `/checkout` while the dialog is open. The dialog then keeps `document.body` scroll-locked. `shouldKeepInviteOpen` is still absent. Do not restyle the popup from a health pass. Do not merge #122, #119, or #117 as they stand.
- `vercel.json` builds with `node scripts/ensure-comments-table.mjs && node scripts/ensure-orders-table.mjs && next build`. `package.json` `build` also runs `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`. Production therefore skips both schema scripts. Distribution tables are created on first use. Club runtime creation still does not hash legacy plaintext member codes and does not drop `NOT NULL` on `member_code`. Draft PR #115 already edits `vercel.json` and does not include the distribution script. Do not open a second `vercel.json`. Do not merge #115 unless asked.

## Medium Priority Issues

- The quote form sets each box input to `min={1}` and explains the total in the paragraph above the fields. It does not show a running total, so a short mix is rejected only after submit. The server returns "The quote needs at least 5 boxes in total."
- `/club` and `/club/specials` are indexable and missing from `sitemap.ts`. `/club/balance` is `noindex` and should stay out. `/distribution` stays `noindex`, disallowed in `robots.ts`, and out of the sitemap.
- `CLUB_PROGRAM.approved` is `true`. Earn 1 point per $1 from `2026-10-20T00:00:00.000Z`. Bronze, Silver, Gold, and Platinum start at $500, $1,000, $1,500, and $2,000. `centsPerRedeemBlock` stays `null`, so points do not reduce checkout. The price is a one-time $15 sign-up.
- CI runs lint, typecheck, and build. It does not run `npm test`.
- `reports/project-overview.md` and the README on `4b53e33` still described PayPal as offered beside PayID whenever the credentials exist, and the README still said club earning was off. `env.example` already said PayPal stays hidden unless the flag is `paypal`. This branch corrects the overview, the README, and the `ADMIN_API_SECRET` comment. It does not change checkout.
- Open PR #142 (`rlorder-minimum-688b`, `cf27960`) is the same five-box patch and is not an ancestor of `4b53e33`. Merging it would change the GHK-CU quote test from `10 MG` back to `Vial`. Do not merge #142.
- Draft health PRs #161, #158, #157, #153, #147, #140, #136, #135, #130, #128, #122, #119, #117, and #115 stop at older commits. Do not merge them over this report.
- Whop checkout PRs are still open, including #162, #159, #155, and #152. Do not merge one onto this checkout without keeping PayID, Australian shipping, `normalizeShipping`, and the PayPal opt-in.

## Low Priority Issues

- The spend tiers live at `/club/specials`. The path still says specials.
- Root `index.mts` and the `ai` dependency are still outside the storefront.
- The 25 October copy of this report described production at `72ef9e3` and a per-item five-box rule. It is replaced by this file.

## Changes Made

- Replaced the 25 October website health report with this record of `4b53e33`.
- Corrected `reports/project-overview.md` so it names PayID, PayPal only when the public flag is `paypal`, the five-box quote total, the merchant payment-verify link, `vercel.json`, and `VercelTelemetry`.
- Corrected the README checkout and club sentences to match that behavior. The distribution line already said five boxes in total.
- Noted in `env.example` that `ADMIN_API_SECRET` also signs the payment-verify link. No values were added.

## Tests Performed

- Inspected the `4b53e33` diff: `parseQuoteRequest`, the quote form, the distribution page, the desk, the approval email, and the README.
- Compared file blobs with open PR #142. Seven of the eight files match production. `src/lib/distribution.test.ts` does not: production expects GHK-CU `10 MG`, and #142 still expects `Vial`.
- GitHub CI for `4b53e33` passed: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46151060108
- `curl` could not resolve `redlinelabs.shop` or the Vercel deployment host. No status code was returned.
- `npm ci` failed with `ENOTFOUND` for `registry.npmjs.org` while fetching `@neondatabase/serverless`. Lint, `tsc`, and `next build` were not repeated locally. CI already passed those for `4b53e33`. This branch changes docs only.
- With an uncommitted local stub of `@neondatabase/serverless`, `node --experimental-strip-types --import ./scripts/register-test-hooks.mjs --test src/lib/distribution.test.ts src/lib/distribution-mail.test.ts`: 11 passed, 0 failed. The stub was not committed. The full `npm test` suite was not run.

## Build Status

GitHub CI for `4b53e33` succeeded: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46151060108

GitHub recorded production deployment `8130324396` for `4b53e33` as successful. This health branch is not a production deploy. Do not promote it unless asked.

## Outstanding Work

- Review this branch. Merge only when explicitly asked.
- Rebase the cancelled-order guard from PR #165 onto this report. Do not merge #165, #161, or earlier health PRs as they stand.
- Leave PR #142 closed or unmerged. The five-box behavior is already on production.
- When asked to align `vercel.json`, include `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`, and keep this report.
- Confirm `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, `DATABASE_URL`, `ADMIN_API_SECRET`, `DISTRIBUTION_SESSION_SECRET`, `CLUB_CODE_SECRET`, PayPal, and Resend on the Vercel project by name only. Do not copy the values into the repo or this report.

## Recommendations

- Keep the Redline Labs black and gold storefront. Do not restyle the club popup from a health pass. Do not replace the catalogue photos. Do not re-run `scripts/render-product-labels.py` over `ghk-1200.jpg`.
- Leave the five-box rule on the quote total. Leave the 10% on each item's box price.
- Leave distribution quotes off shop checkout. The desk can still replace a saved box price.
- Leave `centsPerRedeemBlock` null so points stay off the checkout total.
- Leave PayPal hidden unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal`. Do not flip the flag.
- Treat a green Vercel deploy as a successful build, not proof that PayID, the admin secret, or the distribution secret is set.
- Keep one health report on top. Older draft health PRs will overwrite this one if they merge.
