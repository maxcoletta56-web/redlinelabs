# Redlinelabs Website Health

Last Updated: 28 November 2026

Overall Status: Production branch `cursor/redlinelabs-shop-1c01` is at `a6fb561` (PR #163). The merchant copy of a bank-transfer order includes a signed link when `ADMIN_API_SECRET` is set. Opening `/order/[reference]/verify` shows the amount and a confirm button. Confirming marks the order paid and emails the customer. The customer email does not include the link, and opening the link does not mark the order paid. The link lasts 14 days. GitHub CI run `46150595346` passed lint, typecheck, and build. GitHub recorded production deployment `8130263221` as successful. This environment did not resolve `redlinelabs.shop`, so the live page was not opened here. The storefront is still Redline Labs black and gold. GHK-1200 remains the pump serum bottle from `f96bfb3`.

## Critical Issues

None confirmed in this pass. PayID checkout and the order database still refuse to run when `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, or `DATABASE_URL` are unset. A green deploy does not prove those variables are set. While `ADMIN_API_SECRET` is unset, the admin desks stay closed and the merchant email omits the verify link. Distribution sign-in stays closed until `DISTRIBUTION_SESSION_SECRET`, or `ADMIN_API_SECRET` of at least 16 characters, is set.

## High Priority Issues

- On `a6fb561`, `verifyOrderPayment` calls `markOrderPaidWithPaymentEmail` for a cancelled order when the lookup succeeds. `MARK_ORDER_PAID` only refuses a cancelled order that redeemed club points, so a cancelled order with no redemption is written back to paid and the customer is emailed. The page hides the button. This branch refuses that write when the lookup returns `cancelled`. A lookup that fails still falls through to the existing update.
- The join popup stays mounted in `Providers`. `shouldKeepInviteOpen` is still absent. The cart drawer is `z-50` and the dialog is `z-[45]`, so Checkout can client-navigate to `/checkout` while the dialog is open and leave `document.body` scroll-locked. `/order/[reference]/verify` is not an invite route. Do not restyle the popup from a health pass.
- `vercel.json` builds with `node scripts/ensure-comments-table.mjs && node scripts/ensure-orders-table.mjs && next build`. `package.json` `build` also runs `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`. Production therefore skips both schema scripts. Runtime creation still covers first use. Do not open a second `vercel.json`. Do not merge draft PR #115 unless asked.
- `/club` and `/club/specials` are indexable and missing from `sitemap.ts`. `/club/balance` is `noindex` and should stay out of the sitemap.
- `reports/project-overview.md` and `README.md` on `a6fb561` still described PayPal as the rail beside PayID, and the README said club earning was off. PayPal stays hidden unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal` and both credentials exist. Club earning is on: 1 point per $1 from `2026-10-20T00:00:00.000Z`, and `centsPerRedeemBlock` is null. This branch corrects those descriptions. `env.example` already said PayPal stays hidden; this branch notes that `ADMIN_API_SECRET` also signs the verify link.

## Medium Priority Issues

- Two confirms that both read `awaiting_payment` before either write can each send the payment email. `MARK_ORDER_PAID` is not limited to `awaiting_payment`. The admin desk uses the same update. This branch does not change that.
- The paid screen says the customer has been emailed. A missing `RESEND_API_KEY` or a mail failure still leaves the order paid and does not change that sentence.
- The verify token stays in the query string for 14 days. `Referrer-Policy` is `strict-origin-when-cross-origin`. The page is `noindex`, and `robots.ts` already disallows `/order`.
- CI runs lint, typecheck, and build. It does not run `npm test`. The new tests are `src/lib/payment-verify.test.ts` and one merchant-email case in `src/lib/mailer.test.ts`.
- Distribution remains a header link from the `lg` breakpoint. This pass did not open a browser, so crowding at 1024px is still unverified.
- GHK-1200's description still says topical. The photo is a 1024×1024 pump bottle. `scripts/render-product-labels.py` still paints `ghk-1200` onto the vial base. Do not re-run it over that JPEG.
- The on-branch copy of this report still stopped at `72ef9e3`. It is replaced by this file.

## Low Priority Issues

- CI for `a6fb561` warned that `src/app/global-error.tsx` uses `window.location.assign("/")`, and that `actions/checkout` and `actions/setup-node` target deprecated Node.js 20. The job still passed.
- The spend tiers live at `/club/specials`. The path still says specials.
- Root `index.mts` and the `ai` dependency are still outside the storefront.

## Changes Made

- `paymentVerifyDecision` refuses a cancelled order before the email link writes. A paid order still returns to the paid screen. A missing row still attempts the update.
- Replaced the 25 October website health report with this record of `a6fb561`.
- Corrected `reports/project-overview.md` and `README.md` so they name PayID, the merchant verify link, PayPal only when the flag is `paypal`, and club points that do not reduce checkout.
- Noted in `env.example` that `ADMIN_API_SECRET` signs the merchant verify link. No secret values were added.

## Tests Performed

- Read the #163 diff: `src/lib/payment-verify.ts`, the verify page and action, and the merchant-email change in `src/lib/mailer.ts`. The customer order email and the payment-received email do not receive the link. `sendOrderCreatedEmails` is called from bank-transfer checkout.
- Confirmed the token is HMAC-SHA256 of the reference and expiry, compared with `timingSafeEqual`, and omitted when the secret or the reference is missing. Order references are `RL-` plus six characters and contain no dot, so the token splits into three parts.
- `node --experimental-strip-types --test src/lib/payment-verify.test.ts src/lib/mailer.test.ts`: 16 passed, 0 failed, after the cancelled-order decision was added.
- GitHub CI for `a6fb561` passed: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46150595346
- `curl` to `https://redlinelabs.shop/` failed with "Could not resolve host" (curl exit 6). The same failure applied to `/order/RL-7F3K2Q/verify`. The verify page was not opened in a browser.
- `curl` to `https://registry.npmjs.org/next` failed with "Could not resolve host". `node_modules` is absent, so `npm run check` was not run locally. CI already passed lint, typecheck, and build for `a6fb561`. This branch's action change is not in that run.

## Build Status

GitHub CI for `a6fb561` succeeded: https://github.com/maxcoletta56-web/redlinelabs/actions/runs/46150595346

GitHub recorded production deployment `8130263221` for `a6fb561` as successful. This health branch is not a production deploy. Do not promote it unless asked.

## Outstanding Work

- Review this branch. Merge only when explicitly asked.
- Do not merge draft health PR #161 (`feature/website-health-ghk-pump`, stops at `f96bfb3`) or earlier health PRs (#158, #157, #153, #147, #140, #136, #135, and the older drafts) over this report.
- Do not merge Whop checkout PRs, including #162, without keeping PayID, Australian shipping, `normalizeShipping`, and the PayPal opt-in.
- When asked to align `vercel.json`, include `scripts/ensure-club-tables.mjs` and `scripts/ensure-distribution-tables.mjs`, and keep this report. Do not open a second copy.
- Hide the club dialog during render with `shouldKeepInviteOpen` when asked. Do not merge an older branch that only contains that fix.
- Add `/club` and `/club/specials` to the sitemap when asked. Leave `/club/balance` out.
- The paid update can still send two payment emails if two confirms pass the read before either write. Leave that shared with the admin desk unless asked.
- Confirm `PAYID_ADDRESS`, `PAYID_ACCOUNT_NAME`, `DATABASE_URL`, `ADMIN_API_SECRET`, `DISTRIBUTION_SESSION_SECRET`, `CLUB_CODE_SECRET`, PayPal, and Resend on the Vercel project by name only. Do not copy the values into the repo or this report.
- Sibling reports under `reports/` were left as they stood. Do not reintroduce Stripe from an older specialist report.

## Recommendations

- Keep the Redline Labs black and gold storefront. Do not restyle the club popup or replace the catalogue photos from a health pass.
- Leave PayPal hidden unless someone explicitly sets `NEXT_PUBLIC_PAYMENTS_PROVIDER=paypal`.
- Leave `centsPerRedeemBlock` null so points stay off the checkout total.
- Leave distribution quotes off shop checkout.
- Treat a green Vercel deploy as a successful build, not proof that PayID, the admin secret, or Resend is set.
- Keep one health report on top. Older draft health PRs will overwrite this one if they merge.
