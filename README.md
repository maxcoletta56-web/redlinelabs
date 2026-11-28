# Redline Labs storefront

Modern rebuild of the [redlinelabs.shop](https://redlinelabs.shop) catalogue as a Next.js app: dark gold branding, full product catalog, cart, and PayID checkout. PayPal card checkout stays hidden unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal`.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What’s included

- Home, shop (search / category / sort), product pages with MG, IU, and ML options. Listings that had no milligram amount sell as 10 MG. Bacterial water stays 10 ML. HCG and HMG stay in IU. GHK-1200 is shown as a pump serum bottle; the other listings stay vials.
- Account profile (sign-up required): order history with COA requests and tracking, store credit, saved addresses, stock alerts
- Distribution login, separate from shop accounts: applications stay pending until approved, then box quantities are requested at 10% off each item's box price (minimum 5 boxes of that item). The desk can change a box price. Quotes use DQ references, apart from shop orders
- Persistent cart (localStorage), drawer, cart page, checkout form
- About, contact, FAQ, shipping, refund, privacy, and terms pages
- Research-use-only notices throughout

Customers pay by PayID. PayPal card checkout is offered only when `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal` and both `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` are set. The server then creates an order and sends the customer to PayPal’s guest card checkout. Production uses the live PayPal API. The order is captured when the customer returns to the success page. Contact and newsletter forms are still front-end demonstrations.

Bank-transfer checkout stores the order, then emails the customer the same PayID instructions shown on `/order/[reference]` and sends the merchant a copy. Marking that order paid with `POST /api/admin/orders/[reference]/paid` emails the customer that payment was received. Create a [Resend](https://resend.com) account, verify the sending domain, and add `RESEND_API_KEY` plus `ORDER_EMAIL_FROM` (for example `Redline Labs <orders@redlinelabs.shop>`) in Vercel under Project Settings → Environment Variables. `ORDER_NOTIFY_EMAIL` is the merchant inbox; when it is unset the mailer uses `PAYID_ADDRESS`. If `RESEND_API_KEY` is missing, checkout still completes, the mailer logs once, and no email is sent. Names and a short setup note are in `env.example`.

Redline Club is a one-time $15 sign-up. From 20 October 2026, a paid order earns 1 point per $1. Points do not reduce the checkout total. Setup notes are in [docs/redline-club.md](docs/redline-club.md).

## Stack

Next.js 16, React 19, Tailwind CSS 4, TypeScript.
