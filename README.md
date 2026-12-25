# Premium Store: setup guide

## 1. Requirements
Node.js 20+, PostgreSQL 14+, a Stripe account (test mode is free).

## 2. Install
    npm install
    cp .env.example .env     # then fill in every value

Generate secrets with:
    openssl rand -base64 48

- SESSION_SECRET: 32+ characters
- APP_ENCRYPTION_KEY: 32+ characters (encrypts gateway keys at rest; losing it means re-entering them)

## 3. Database
    npm run db:push
    npm run db:seed

The seed creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD and sample products.
Change ADMIN_PASSWORD after first sign-in, and remove it from .env in production.

## 4. Run
    npm run dev

- Storefront: http://localhost:3000
- Admin: http://localhost:3000/khan/login

## 5. Connect Stripe
1. In the Stripe dashboard, copy the test publishable key (pk_test_…) and secret key (sk_test_…).
2. Add a webhook endpoint pointing to `<your-url>/api/webhooks/stripe` for `payment_intent.succeeded` and `payment_intent.payment_failed`. Copy its signing secret (whsec_…).
3. In /khan/payments, enter all three values, save, then click Test connection. The gateway only activates after this check passes.
4. For local testing, forward webhooks with the Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.

## 6. Going live
Switch Mode to Live, enter the live keys, and re-run Test connection. Use HTTPS in production so session cookies are marked secure.

## Architecture notes
- Prices and stock are read from the database at checkout; the browser never sets a price.
- Orders become PAID only from the signed Stripe webhook. The thank-you page reads that status and never trusts the redirect.
- Gateway secrets are AES-256-GCM encrypted and only decrypted on the server.
- Admin pages are protected server-side in app/khan/(panel)/layout.tsx.

## Final package contents
- `src/` and `prisma/`: the full-stack Next.js app (storefront, cart, checkout, Stripe payments with webhook verification, admin login and dashboard at /khan/).
- `prisma/seed.ts`: 12 sample products across 4 categories, with color and size variations, plus homepage banners.
- `storefront-preview/index.html`: the approved homepage and product page design, as a standalone file (open it in a browser).
- `admin-preview/index.html`: the admin panel design (products, variations, categories, homepage, reviews, orders, theme and fonts, store settings, payments with Stripe, Network International, Mamo Pay and custom gateways).
- `public/products/`: product and banner images (placeholders; replace with your own photos).

## Status of the full-stack app
Working in the project: storefront, cart, checkout, Stripe payments, webhook-verified orders, stock reduction, admin login, dashboard, orders and Stripe settings.

Designed in the previews but not yet ported into the Next.js project: product, category and variation editors; the theme and fonts editor; homepage banner and collection editors; reviews management; store settings editor; Network International and Mamo Pay adapters; the category slider and collection boxes on the homepage.

## Not yet included (planned next phases)
Product, category and variant editors; theme customization; store settings; hero/info-box editors; refunds; customer accounts; admin 2FA and password reset; rich-text descriptions; reviews management.
