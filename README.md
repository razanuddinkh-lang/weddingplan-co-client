# WedPlan — Wedding Marketplace & Biodata Platform

WedPlan is a full-stack wedding planning marketplace where customers discover wedding services and request bookings, vendors publish and manage services, and administrators moderate the platform. Customer accounts can also create a Bride or Groom biodata profile and request publication in the biodata directory.

> **Project note:** Bride and Groom are biodata profile types, not account roles. The three platform roles are `customer`, `vendor`, and `admin`.

## Contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Requirements](#requirements)
- [Run locally on Windows](#run-locally-on-windows)
- [Environment variables](#environment-variables)
- [MongoDB collections](#mongodb-collections)
- [Authentication and authorization](#authentication-and-authorization)
- [Marketplace workflows](#marketplace-workflows)
- [Bride and Groom biodata](#bride-and-groom-biodata)
- [Stripe Premium subscriptions](#stripe-premium-subscriptions)
- [API route overview](#api-route-overview)
- [Build and production commands](#build-and-production-commands)
- [Deployment notes](#deployment-notes)
- [Troubleshooting](#troubleshooting)
- [Security checklist](#security-checklist)
- [Verification status](#verification-status)

## Features

### Customers

- Register and sign in with email/password; Google sign-in is optional when configured.
- Browse approved and active wedding services.
- Search by service name and filter by category or location.
- View service details and vendor information.
- Submit booking requests with an event date, location, and message.
- View booking history and cancel their own pending requests.
- Create and manage one Bride or Groom biodata profile.
- Save biodata privately or request publication after admin review.

### Vendors

- Register with a business name and profile image.
- View vendor dashboard statistics and their own service listings.
- Add, edit, pause/reactivate, and delete their own services.
- Submit new or edited services for admin approval.
- View booking requests for their services.
- Accept or reject only their own pending booking requests.
- Upgrade to the Premium monthly subscription through Stripe Checkout.
- Refresh/reconcile subscription status with Stripe if a webhook delivery was missed.

### Administrators

- Review platform statistics.
- Search registered users and filter by role.
- Block and unblock accounts.
- Review, approve, reject, or delete submitted services.
- Review Bride/Groom biodata publication requests.
- View Stripe transaction records.
- Assign an Admin role through a server-side script; public registration cannot create Admin accounts.

### Premium subscription

- Free vendors are limited to three active service listings according to the backend rules.
- Active Premium vendors are not subject to that three-listing limit.
- Premium is activated by a verified Stripe webhook or a server-side Stripe reconciliation—not by visiting the payment-success page.
- Subscription renewal, payment-failure, and cancellation events are synchronized to MongoDB.

## Technology stack

| Area | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling and UI | Tailwind CSS 4, reusable UI components, Lucide React |
| Animation | Framer Motion |
| Backend | Express 5, TypeScript |
| Database | MongoDB Node.js driver / MongoDB Atlas |
| Authentication | Better Auth, MongoDB adapter, JWT plugin |
| API authentication | JWT Bearer tokens, JWKS, `jose` |
| Validation | Zod |
| Image hosting | ImgBB |
| Subscription payments | Stripe Checkout and webhooks |
| Notifications | Sonner |

## Project structure

```text
matrimony-plan/
├── README.md
├── IMPLEMENTATION-CHECKLIST.md
├── BILLING-FIX.md
├── .gitignore
│
├── client/
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── app/
│       │   ├── api/auth/[...all]/route.ts
│       │   ├── sign-in/page.tsx
│       │   ├── sign-up/page.tsx
│       │   ├── services/
│       │   ├── biodata/
│       │   ├── dashboard/
│       │   │   ├── admin/
│       │   │   ├── customer/
│       │   │   └── vendor/
│       │   ├── payment/
│       │   └── profile/
│       ├── components/
│       │   ├── biodata/
│       │   ├── auth-form.tsx
│       │   ├── dashboard-shell.tsx
│       │   ├── dashboard-tables.tsx
│       │   └── ...
│       └── lib/
│           ├── api.ts
│           ├── auth.ts
│           ├── auth-client.ts
│           ├── mongodb.ts
│           └── server-auth.ts
│
└── server/
    ├── package.json
    ├── tsconfig.json
    ├── .env.example
    ├── check-user.ts
    ├── scripts/
    │   ├── check-stripe.ts
    │   ├── promote-admin.ts
    │   ├── promote-vendor.ts
    │   └── seed-demo.ts
    └── src/
        ├── config/
        ├── middleware/
        ├── routes/
        │   ├── admin.ts
        │   ├── biodata.ts
        │   ├── billing.ts
        │   ├── bookings.ts
        │   ├── profile.ts
        │   ├── services.ts
        │   └── vendor.ts
        ├── types/
        └── utils/
```

The repository has separate `client` and `server` package manifests. Run npm commands from the relevant directory; there is no root-level `npm run dev` script in this package.

## Requirements

- Node.js 22 LTS is recommended. Use a Node version supported by the installed Next.js and package versions.
- npm.
- MongoDB Atlas or a reachable MongoDB deployment.
- ImgBB API key for image uploads.
- Stripe account in Test mode for subscription testing.
- Stripe CLI for local webhook forwarding.
- Google OAuth credentials are optional.

## Run locally on Windows

Extract the project. The examples below assume the extracted folder is:

```text
C:\Users\User\matrimony-plan
```

Use your actual extracted path if it is different.

### 1. Install and configure the backend

Open PowerShell Terminal 1:

```powershell
cd C:\Users\User\matrimony-plan\server
npm install
Copy-Item .env.example .env
```

Open `server/.env` and set the real values described in [Environment variables](#environment-variables). Do not overwrite this file after adding your credentials.

### 2. Install and configure the frontend

Open PowerShell Terminal 2:

```powershell
cd C:\Users\User\matrimony-plan\client
npm install
Copy-Item .env.example .env.local
```

Open `client/.env.local` and set the real values. Better Auth runs in the Next.js application and connects to MongoDB directly, so the frontend Vercel project also needs `MONGODB_URI` and `MONGODB_DB` configured in its deployment environment.

### 3. Start the backend

In Terminal 1:

```powershell
npm run dev
```

The API listens on the configured `PORT` (default `5000`). Local health endpoint:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{"success":true,"message":"WedPlan API is running"}
```

### 4. Start the frontend

In Terminal 2:

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```

Keep the backend and frontend running in separate terminals. If port `5000` is already occupied, stop the older backend process or change `PORT` in `server/.env` and update `NEXT_PUBLIC_API_URL` and Stripe CLI forwarding to match.

## Environment variables

Create the local files from the examples:

- `client/.env.local` from `client/.env.example`
- `server/.env` from `server/.env.example`

Never commit either actual environment file.

### Frontend: `client/.env.local`

```env
# MongoDB used by Better Auth in the Next.js application
MONGODB_URI=mongodb+srv://DB_USER:DB_PASSWORD@YOUR_CLUSTER.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=weddingplan

# Better Auth
BETTER_AUTH_SECRET=REPLACE_WITH_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
BETTER_AUTH_URL=http://localhost:3000

# Client URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000

# Optional Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=false

# Display label only; Stripe's backend Price ID determines the actual charge
NEXT_PUBLIC_PREMIUM_PRICE_LABEL=$19 / month
```

Generate a strong Better Auth secret in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Keep `BETTER_AUTH_SECRET` private. Do not add a `NEXT_PUBLIC_` prefix to it.

### Backend: `server/.env`

```env
NODE_ENV=development
PORT=5000

# Use the same Atlas cluster and database as the frontend
MONGODB_URI=mongodb+srv://DB_USER:DB_PASSWORD@YOUR_CLUSTER.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=weddingplan

# The frontend origin used by Better Auth JWT verification and CORS
BETTER_AUTH_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000
APP_URL=http://localhost:3000

# Image hosting
IMGBB_API_KEY=YOUR_IMGBB_API_KEY

# Stripe Test mode
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY
STRIPE_PREMIUM_PRICE_ID=price_YOUR_MONTHLY_RECURRING_PRICE_ID
STRIPE_WEBHOOK_SECRET=whsec_YOUR_LOCAL_WEBHOOK_SECRET
```

**MongoDB:** The frontend and backend should use the same MongoDB Atlas cluster and the same database name (`weddingplan` by default). The Atlas database username/password are not your Atlas website login. URL-encode reserved characters in the database password. Add your development IP to Atlas Network Access. For production, use a restricted network configuration appropriate to your hosting provider.

**Stripe:** The test secret key and test Price ID must belong to the same Stripe account and mode. The `whsec_...` secret from Stripe CLI is for local testing; a deployed webhook endpoint has its own signing secret.

## MongoDB collections

Better Auth manages its authentication collections, including:

| Collection/model | Purpose |
|---|---|
| `user` | User identity, role, profile, block state and vendor subscription fields |
| `session` | Better Auth sessions |
| `account` | Password/social account records |
| `verification` | Verification records |
| `jwks` | JWT signing key records |

WedPlan business collections:

| Collection | Main data |
|---|---|
| `services` | Vendor ID, service name, category, description, price, location, image URLs, approval status, active state and timestamps |
| `bookings` | Service, vendor and customer IDs, event date/location, message, status and timestamps |
| `transactions` | Vendor, plan, amount, currency, Stripe Checkout Session/invoice/subscription references, status and timestamps |
| `biodata` | Customer owner ID, Bride/Groom type, personal, education, family and partner-preference fields, visibility and review status |

The database name in the supplied environment examples is `weddingplan`. If you use another database name, set the same value for both client and server. The backend creates indexes on services, bookings, transactions, users' Stripe references and biodata when it initializes.

## Authentication and authorization

- Better Auth manages registration, password hashes, sessions and authentication records. Do not insert passwords manually into MongoDB.
- Public email/password registration supports Customer and Vendor. Admin cannot be selected publicly.
- Vendor registration stores the selected Vendor role and business name through a server-side Better Auth user-creation hook.
- Google sign-in is optional and currently defaults to Customer; use email/password registration for Vendor signup in this version.
- The frontend requests a JWT from Better Auth and sends it to Express as `Authorization: Bearer <token>` for protected API calls.
- Express verifies the token signature using Better Auth's JWKS endpoint, then loads the current user role and blocked state from MongoDB.
- Backend authorization does not trust a role supplied by the browser.
- A blocked user cannot access protected platform features.

### Create an Admin account

1. Register an ordinary account using the email that should become the Admin account.
2. In PowerShell, run the promotion script from the server folder:

```powershell
cd C:\Users\User\matrimony-plan\server
npm run promote-admin -- admin@example.com
```

3. Sign out and sign in again so the session reflects the updated MongoDB role.

Never expose this script through a public API. Never create Admin accounts from the public signup form.

### Promote an existing account to Vendor

```powershell
cd C:\Users\User\matrimony-plan\server
npm run promote-vendor -- vendor@example.com
```

The script refuses to convert an Admin account. The user should sign out and back in after promotion.

## Marketplace workflows

### Vendor services

1. Register as Vendor and provide a business name.
2. Open `/dashboard/vendor` and choose Add Service.
3. Enter the service name, category, description, price and location; upload images through the backend ImgBB endpoint.
4. The new service is saved as pending and is not public yet.
5. An Admin reviews it under `/dashboard/admin/services` and approves or rejects it.
6. Only approved and active services appear in the public service directory.
7. Vendors can edit or delete only their own services. Editing sends the service back for review; approved services can be paused/reactivated.

Free vendors are subject to a three-active-listing limit in the server API. Premium vendors with a valid active subscription are not subject to that cap. Admin approval is still required for a service to appear publicly.

### Customer bookings

1. A customer opens an approved, active service detail page.
2. The customer submits an event date, event location and optional message.
3. The backend assigns the customer and vendor IDs from the authenticated account and selected service; it does not trust client-supplied ownership IDs.
4. The booking begins with `pending` status.
5. The vendor can accept or reject only a pending request for their own service.
6. The customer can cancel only their own pending request.
7. Customers cannot book their own services, and duplicate active requests for the same service and event date are rejected.

## Bride and Groom biodata

Bride and Groom are profile types attached to a Customer account, not separate platform roles.

- A customer can create or update one biodata record at `/dashboard/customer/biodata`.
- Profile types are `bride` or `groom`.
- The profile can include name, date of birth, height, marital status, optional religion, education, occupation, optional income range, city/country, mother tongue, languages, about-me, family background, partner preferences, optional photo URL and contact phone.
- The server validates that the profile owner is at least 18 years old.
- Biodata is private by default. A private record is saved as `draft` and is not listed publicly.
- If the customer requests public visibility, the record enters `pending` review.
- Admins review submissions at `/dashboard/admin/biodata`.
- Only a record with public visibility, approved status and `isPublished: true` is returned by the public directory at `/biodata`.
- The public response excludes date of birth, account user ID, email and contact phone. Public age is calculated by the server.
- Editing a public profile sends it for review again. Owners can switch their biodata back to private.

Users should not place highly sensitive information in free-text biodata fields. Public publication should be based on the profile owner's consent.

## Stripe Premium subscriptions

The Premium plan uses Stripe Checkout in subscription mode. The monthly amount is determined by the recurring Stripe Price configured in `STRIPE_PREMIUM_PRICE_ID`; `NEXT_PUBLIC_PREMIUM_PRICE_LABEL` is only a display label.

### Configure Stripe Test mode

1. Create a Premium product in Stripe Test mode.
2. Add a recurring monthly Price to the product.
3. Copy the Price ID beginning with `price_` (do not use the Product ID beginning with `prod_`).
4. Copy the Test Secret Key beginning with `sk_test_`.
5. Add both to `server/.env`.
6. Run the Stripe diagnostic:

```powershell
cd C:\Users\User\matrimony-plan\server
npm run stripe:check
```

The diagnostic retrieves the configured Price from Stripe and checks that it is active, recurring monthly, and in the same test/live mode as the API key.

### Local webhook listener

1. Install Stripe CLI and authenticate:

```powershell
stripe login
```

2. Start the Express backend on port 5000.
3. In another PowerShell terminal, start the local listener:

```powershell
stripe listen "--events=checkout.session.completed,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted,customer.subscription.paused,customer.subscription.resumed,invoice.paid,invoice.payment_failed" "--forward-to=http://localhost:5000/api/billing/webhook"
```

4. Copy the `whsec_...` signing secret printed by Stripe CLI into `STRIPE_WEBHOOK_SECRET` in `server/.env`.
5. Restart Express and keep the Stripe CLI listener running while testing.

### Checkout, webhook and recovery

- Vendor checkout is initiated through `POST /api/billing/checkout`.
- Premium is not activated by the frontend success page. The backend verifies Stripe webhook signatures using the raw request body.
- Webhook processing synchronizes subscription lifecycle events and monthly invoice outcomes to MongoDB.
- MongoDB updates verify that the vendor record was matched; failed processing returns an error so Stripe can retry rather than receiving a false success response.
- The vendor subscription page can call `POST /api/billing/reconcile` to recover a paid active subscription after a missed webhook. Reconciliation verifies the signed-in vendor's ownership and the configured Premium Price before updating MongoDB.
- `transactions` stores Checkout Session and invoice references; invoice IDs have a unique sparse index to avoid duplicate invoice records.

If a vendor has already paid but their account still shows Free:

1. Confirm Stripe shows an active or trialing subscription.
2. Sign in as the same WedPlan Vendor account used for Checkout.
3. Open `/dashboard/vendor/subscription` and click **Refresh status** (or allow the page's reconciliation request to run).
4. Check the Express logs for `[WedPlan Stripe]` messages.
5. Check the `user` record's `subscriptionPlan`, `stripeSubscriptionId`, `stripeCustomerId`, `stripeSubscriptionStatus` and `subscriptionExpiresAt` fields.

For a deployed webhook endpoint, create a separate webhook destination in Stripe for the public HTTPS backend URL and copy that endpoint's signing secret into the backend hosting environment. Do not use the local Stripe CLI secret in production.

## API route overview

All paths below are relative to the Express API prefix `/api`, except the Stripe webhook path shown in full.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | API health check |
| `GET` | `/api/services` | Public | Browse approved, active services; supports search/category/location query filters |
| `GET` | `/api/services/:id` | Authenticated | Read an approved, active service detail |
| `POST` | `/api/services` | Vendor | Create a service listing |
| `PATCH` | `/api/services/:id` | Vendor owner | Update own service |
| `DELETE` | `/api/services/:id` | Vendor owner | Delete own service |
| `PATCH` | `/api/services/:id/availability` | Vendor owner | Change availability |
| `GET` | `/api/biodata/public` | Public | Browse approved, published biodata |
| `GET` | `/api/biodata/public/:id` | Public | Read approved, published biodata |
| `GET` | `/api/biodata/mine` | Customer | Read own biodata |
| `PUT` | `/api/biodata/mine` | Customer | Create/update own biodata |
| `GET` | `/api/me` | Authenticated | Read own profile |
| `PATCH` | `/api/me` | Authenticated | Update permitted profile fields |
| `PATCH` | `/api/me/role` | Customer | Complete Vendor onboarding with business name |
| `POST` | `/api/uploads/signup-profile` | Public, rate-limited | Upload a signup profile image |
| `POST` | `/api/uploads` | Authenticated | Upload an image |
| `POST` | `/api/bookings` | Customer | Create a booking request |
| `GET` | `/api/bookings/summary` | Customer | Booking counts |
| `GET` | `/api/bookings/mine` | Customer | List own bookings |
| `GET` | `/api/bookings/requests` | Vendor | List requests for own services |
| `PATCH` | `/api/bookings/:id/cancel` | Customer owner | Cancel own pending booking |
| `PATCH` | `/api/bookings/:id/decision` | Vendor owner | Accept/reject own pending booking |
| `GET` | `/api/vendor/overview` | Vendor | Vendor dashboard statistics |
| `GET` | `/api/vendor/services` | Vendor | List own services |
| `GET` | `/api/admin/overview` | Admin | Admin statistics |
| `GET` | `/api/admin/users` | Admin | Search/list users |
| `PATCH` | `/api/admin/users/:id/block` | Admin | Block/unblock user |
| `GET` | `/api/admin/services` | Admin | List submitted services |
| `PATCH` | `/api/admin/services/:id/review` | Admin | Approve/reject service |
| `DELETE` | `/api/admin/services/:id` | Admin | Delete service |
| `GET` | `/api/admin/biodata` | Admin | Review biodata submissions |
| `PATCH` | `/api/admin/biodata/:id/review` | Admin | Approve/reject biodata publication |
| `GET` | `/api/admin/transactions` | Admin | View payment transaction records |
| `GET` | `/api/billing/me` | Vendor | Read subscription status |
| `POST` | `/api/billing/checkout` | Vendor | Create Stripe Checkout Session |
| `POST` | `/api/billing/reconcile` | Vendor | Reconcile Stripe subscription with MongoDB |
| `POST` | `/api/billing/webhook` | Stripe signature | Process verified Stripe events |
| `ALL` | `/api/auth/*` | Better Auth | Authentication endpoints |

## Build and production commands

Run commands from each package directory.

### Backend

```powershell
cd C:\Users\User\matrimony-plan\server
npm run typecheck
npm run build
npm start
```

Available backend scripts:

| Script | Purpose |
|---|---|
| `npm run dev` | Start Express with `tsx watch` |
| `npm run build` | Compile TypeScript to `dist` |
| `npm start` | Run the compiled backend |
| `npm run typecheck` | Type-check without emitting files |
| `npm run promote-admin -- email@example.com` | Assign Admin to an existing account |
| `npm run promote-vendor -- email@example.com` | Promote an existing non-admin account to Vendor |
| `npm run seed:demo -- vendor@example.com` | Insert six demo service records for an existing Vendor |
| `npm run check:user -- email@example.com` | Inspect an account in the configured database |
| `npm run stripe:check` | Verify Stripe key and Premium Price configuration |

### Frontend

```powershell
cd C:\Users\User\matrimony-plan\client
npm run typecheck
npm run build
npm start
```

Available frontend scripts:

| Script | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run typecheck` | Type-check the frontend |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

## Deployment notes

### Frontend deployment

For a separate Vercel frontend project:

- Set the Root Directory to `client`.
- Use the Next.js framework preset.
- Add the frontend variables from `client/.env.example` in Vercel Project Settings → Environment Variables.
- In production, set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the deployed frontend origin.
- Set `NEXT_PUBLIC_API_URL` to the deployed Express backend origin.
- Add `MONGODB_URI`, `MONGODB_DB`, and `BETTER_AUTH_SECRET` to the frontend project because Better Auth connects to MongoDB from the Next.js application.
- Add Google OAuth variables only if Google sign-in is enabled.
- Redeploy after changing environment variables.

### Backend deployment

- Deploy the `server` directory as a Node.js Express backend using a hosting setup that supports the server entry point and the configured `PORT`.
- Add all variables from `server/.env.example` to the backend hosting project's environment settings.
- Set `BETTER_AUTH_URL` to the deployed frontend origin and set `CORS_ORIGIN` to the exact allowed frontend origin(s).
- Ensure the backend can connect to the same MongoDB cluster/database as the frontend.
- Configure Stripe's production/test webhook destination to the public backend URL `/api/billing/webhook` and use that destination's own signing secret.
- Confirm `/api/health` and a protected API request after deployment.

If deploying Express on Vercel as a separate project, verify the current Vercel Express entry-point and function requirements for the selected deployment configuration. A successful `npm install` alone does not prove the API function is correctly configured. The included backend package is also usable as a conventional Node Express process with `npm run build` followed by `npm start` on a Node host.

## Troubleshooting

| Symptom | Checks |
|---|---|
| Next.js build says `MONGODB_URI is missing` | Add `MONGODB_URI` and `MONGODB_DB` to the **frontend** environment as well as the backend environment; redeploy. |
| Express cannot connect to MongoDB | Check the URI, database user credentials, URL-encoded password characters, Atlas Network Access, and cluster status. |
| `Account could not be found` after login | Confirm client and server use the same cluster/database; inspect the Better Auth user record and logical user ID; check Express user lookup logs. |
| `EADDRINUSE` on port 5000 | Stop the older process using port 5000 or change `PORT` and update `NEXT_PUBLIC_API_URL` and Stripe CLI forwarding. |
| Premium checkout says price is not configured | Add the exact `STRIPE_PREMIUM_PRICE_ID` variable to `server/.env` or backend deployment variables. Do not put it in `client/.env.local`. |
| Stripe says `No such price` | Make sure the `price_...` ID is an active recurring monthly Price from the same Stripe account and mode as `STRIPE_SECRET_KEY`. |
| Checkout opens but Premium remains Free | Check Stripe CLI/webhook delivery, the `whsec_...` secret, Express webhook logs, vendor metadata/ownership, and MongoDB `user` subscription fields. Use Vendor → Subscription → Refresh status to reconcile. |
| Webhook signature verification fails | Use the exact signing secret generated by the local Stripe CLI listener or the deployed endpoint; ensure raw-body middleware is registered before JSON parsing. |
| Vendor still limited to three listings | Confirm the correct vendor's MongoDB record shows an active Premium subscription and a future expiration; refresh/reconcile before adding another service. |
| Vercel shows `DEPLOYMENT_NOT_FOUND` | Check that the Vercel project and deployment still exist and that the domain is assigned to the correct project. |
| npm warns about `cache-dir` | Remove unsupported `cache-dir` from `.npmrc`/npm environment configuration; npm's supported cache setting is `cache`. |
| npm warns about `esbuild` install scripts | Review pending scripts with `npm install-scripts ls`; approve only the expected package with `npm install-scripts approve esbuild`, then rebuild it. |

## Security checklist

- Never commit `.env`, `.env.local`, MongoDB credentials, Better Auth secret, ImgBB key, Stripe secret key, or Stripe webhook secret.
- Do not store plaintext passwords. Let Better Auth manage password hashing and credential records.
- Do not allow public registration to set `role: admin`.
- Keep role and subscription fields server-controlled.
- Verify JWT signatures and expiration in Express; load current role and blocked status from MongoDB.
- Check resource ownership on service and booking mutations.
- Verify Stripe webhook signatures using the raw body.
- Do not activate Premium from the browser success URL.
- Do not expose private biodata fields through public endpoints.
- Use HTTPS and restricted database/network access in production.
- Use Stripe Test mode until checkout, webhooks, renewal and cancellation have been tested.

## Verification status

This README describes the contents and intended workflows of the supplied WedPlan source archive. It does not imply that your own MongoDB Atlas, ImgBB, Google OAuth, Stripe, or Vercel credentials have been configured. Run the frontend and backend type-check/build commands and complete the end-to-end test checklist with your own credentials before production launch. Deployment behavior depends on the hosting provider's configuration and the backend entry-point requirements of the chosen platform.

## License

No license is included in the supplied project archive. Add a `LICENSE` file before distributing the source if you want to grant others explicit reuse rights.
