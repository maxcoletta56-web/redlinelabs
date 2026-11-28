# Redline Labs storefront

Modern rebuild of the [redlinelabs.shop](https://redlinelabs.shop) catalogue as a Next.js app: dark gold branding, full product catalog, cart, and PayID bank transfer. PayPal card checkout stays off unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal`.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What’s included

- Home, shop (search / category / sort), product pages with MG/IU options
- Account profile (sign-up required): order history with COA requests and tracking, store credit, saved addresses, stock alerts
- Distribution login, separate from shop accounts: applications stay pending until approved, then box quantities are requested at 10% off each item's box price (minimum 5 boxes of that item). The desk can change a box price. Quotes use DQ references, apart from shop orders
- Persistent cart (localStorage), drawer, cart page, checkout form
- About, contact, FAQ, shipping, refund, privacy, and terms pages
- Research-use-only notices throughout

PayPal card checkout stays hidden unless `NEXT_PUBLIC_PAYMENTS_PROVIDER` is `paypal` and `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` are set. When it is on, the server creates an order and sends the customer to PayPal’s guest card checkout. Production uses the live PayPal API. The order is captured when the customer returns to the success page. Contact and newsletter forms are still front-end demonstrations.

Bank-transfer checkout stores the order, then emails the customer the same PayID instructions shown on `/order/[reference]` and sends the merchant a copy. When `ADMIN_API_SECRET` is set, the merchant copy includes a signed link to `/order/[reference]/verify`. The link lasts 14 days. Opening it does not mark the order paid. Confirming does, and the customer then receives the payment email. The customer email does not include the link. The admin desk and `POST /api/admin/orders/[reference]/paid` can still mark the order paid. Create a [Resend](https://resend.com) account, verify the sending domain, and add `RESEND_API_KEY` plus `ORDER_EMAIL_FROM` (for example `Redline Labs <orders@redlinelabs.shop>`) in Vercel under Project Settings → Environment Variables. `ORDER_NOTIFY_EMAIL` is the merchant inbox; when it is unset the mailer uses `PAYID_ADDRESS`. If `RESEND_API_KEY` is missing, checkout still completes, the mailer logs once, and no email is sent. Names and a short setup note are in `env.example`.

Redline Club earns 1 point per $1 on paid orders from 20 October 2026. Points are not taken off checkout. The live rates are in `src/lib/club.ts`.

## Stack

Next.js 16, React 19, Tailwind CSS 4, TypeScript.
