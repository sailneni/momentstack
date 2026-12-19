# Session Handoff — Little Keepsakes / Moment Stack Photo Print Shop

**Last updated:** 2026-12-18  
**Branch:** `main`  
**Build status:** Passing (23 pages, `npx next build` clean)

---

## Project Overview

A Next.js 16.5.1 e-commerce storefront for a small Canadian photo print business ("Little Keepsakes" / "Moment Stack"). Customers customise and order physical photo prints.

**Two products:**
- **Polaroid Cuts** (`/shop/polaroid-cuts`) — retro-style photo prints, up to 50 per pack
- **Mini Calendar** (`/shop/mini-calendar`) — 12-month photo calendar, two binding formats (easel / ring-bound)

Customers pick a format, size, design template, and upload photos. A print-ready PDF is generated client-side (jsPDF, 300 DPI, 3 mm bleed) at "Add to Cart" time and uploaded automatically to Cloudflare R2. Payment is Interac e-Transfer (manual verification by admin).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16.5.1, React 19.3.1, TypeScript 5 |
| Styling | Tailwind CSS 4.3.3 |
| Database | Neon (PostgreSQL serverless) via `@neondatabase/serverless` |
| Object storage | Cloudflare R2 via `@aws-sdk/client-s3` |
| Email | Resend via `resend` |
| PDF generation | jsPDF 4.2.1 (client-side) |
| Auth | Custom cookie-based (admin: SHA-256 session token; customer: UUID cookie) |

---

## Directory Structure

```
photo-print-shop/
├── app/
│   ├── page.tsx                        # Landing page
│   ├── layout.tsx                      # Root layout (CartProvider, fonts)
│   ├── shop/
│   │   ├── page.tsx                    # Product listing
│   │   └── [slug]/page.tsx             # Product configurator (PPR page)
│   ├── checkout/
│   │   ├── page.tsx                    # Checkout wrapper
│   │   ├── CheckoutClient.tsx          # Checkout form + order creation
│   │   └── confirmation/
│   │       ├── page.tsx
│   │       └── ConfirmationClient.tsx  # Order confirmation (Interac e-Transfer instructions)
│   ├── admin/
│   │   ├── layout.tsx                  # Admin layout wrapper
│   │   ├── AdminLayoutClient.tsx       # Auth guard + nav
│   │   ├── login/                      # Admin login
│   │   ├── orders/
│   │   │   ├── page.tsx                # Orders list
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       └── OrderDetailClient.tsx  # Order detail + file download + payment verify
│   │   └── settings/page.tsx           # Settings panel (Interac, R2, Resend config display)
│   ├── login/                          # Customer login
│   ├── register/                       # Customer registration
│   └── api/
│       ├── checkout/route.ts           # POST: create order; GET: list orders (admin)
│       ├── upload/route.ts             # PUT: server-side proxy upload to R2; GET/DELETE: admin
│       ├── orders/[id]/route.ts        # Customer: GET own order by id
│       ├── admin/
│       │   ├── login/route.ts
│       │   ├── logout/route.ts
│       │   └── orders/[id]/route.ts    # Admin: PATCH order status/tracking/payment verify
│       └── auth/
│           ├── login/route.ts
│           ├── logout/route.ts
│           ├── me/route.ts
│           └── register/route.ts
├── components/
│   ├── SizeSelector.tsx       # 4-step wizard (format → size/quantity → template → photos/calendar)
│   ├── OrderSummary.tsx       # Pricing + "Add to Cart" button (triggers PDF generation + upload)
│   ├── CalendarEditor.tsx     # Month/cover photo editor for calendar product
│   ├── PreviewContext.tsx     # Shared React context for product configurator state
│   ├── PhotoUpload.tsx        # Polaroid photo uploader
│   ├── PrintFrame.tsx         # Polaroid print preview renderer
│   ├── CalendarPage.tsx       # Calendar page preview renderer
│   ├── DesignControls.tsx     # Caption/font/colour controls for polaroid
│   └── OutcomePreview.tsx     # Right-panel live preview
├── contexts/
│   └── CartContext.tsx        # localStorage-persisted cart (CartItem includes r2Keys)
├── lib/
│   ├── db.ts                  # Neon database helpers (initSchema, insertOrder, updateOrder…)
│   ├── r2.ts                  # Cloudflare R2 helpers (listOrderFiles, uploadBuffer, presignDownload…)
│   ├── email.ts               # Resend email templates (order confirm, admin notify, payment confirm/reject)
│   ├── printPdf.ts            # jsPDF polaroid PDF generator (exportRetroPdf + exportRetroPdfBlob)
│   └── calendarPdf.ts         # jsPDF calendar PDF generator (exportCalendarPdf + exportCalendarPdfBlob)
└── data/
    ├── formats.ts             # Format options per product
    ├── sizes.ts               # Size options per product
    └── templates.ts           # Design template definitions
```

---

## Database Schema (Neon PostgreSQL)

Schema is auto-created by `initSchema()` in `lib/db.ts` on first API call.

### `orders` table

| Column | Type | Notes |
|--------|------|-------|
| `id` | TEXT PK | Format: `LK-YYYYMMDD-NNNN` |
| `created_at` | TIMESTAMPTZ | |
| `status` | TEXT | See order status lifecycle below |
| `customer` | JSONB | `{ firstName, lastName, email, phone? }` |
| `shipping` | JSONB | `{ address, city, province, postalCode }` |
| `items` | JSONB | Array of `{ productSlug, productName, templateName?, quantity, pricePerUnit, total }` |
| `pricing` | JSONB | `{ subtotal, tax, taxRate, shipping, total }` |
| `shipping_method` | TEXT | e.g. `"standard"` |
| `tracking_number` | TEXT | Set by admin when shipped |
| `notes` | TEXT | Admin notes |
| `payment_method` | TEXT | Always `"interac"` |
| `payment_verified_at` | TIMESTAMPTZ | Set when admin confirms payment |
| `payment_verified_by` | TEXT | Admin identifier |
| `r2_files` | JSONB | Array of `{ key, filename, url, size?, lastModified? }` — pre-uploaded at cart time |
| `currency` | TEXT | Always `"CAD"` |

### `users` table

| Column | Type |
|--------|------|
| `id` | UUID PK |
| `email` | TEXT UNIQUE |
| `password_hash` | TEXT |
| `password_salt` | TEXT |
| `first_name` | TEXT |
| `last_name` | TEXT |
| `created_at` | TIMESTAMPTZ |
| `last_login` | TIMESTAMPTZ |

### Order status lifecycle

```
awaiting_payment
  → payment_verification_pending   (customer clicks "I've sent the payment")
      → payment_confirmed           (admin verifies; triggers email to customer)
      → payment_rejected            (admin rejects; triggers email to customer)
          → processing → printing → shipped → delivered
                                              ↓
                                          cancelled (any stage)
```

---

## Environment Variables

> **Never commit `.env.local` to git.** The file is in `.gitignore`.

### Required

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `ADMIN_PASSWORD` | Admin portal password (hashed into session cookie) |
| `ADMIN_SECRET` | Salt for admin session token hashing (default: `lk-dev-secret`) |
| `R2_ACCOUNT_ID` | Cloudflare R2 account ID |
| `R2_BUCKET_NAME` | R2 bucket name |
| `R2_ACCESS_KEY_ID` | R2 API token key ID |
| `R2_SECRET_ACCESS_KEY` | R2 API token secret |
| `RESEND_API_KEY` | Resend API key |

### Public (exposed to browser)

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_R2_PUBLIC_URL` | Public base URL for R2 bucket (e.g. `https://pub-xxx.r2.dev`) |
| `NEXT_PUBLIC_INTERAC_EMAIL` | Interac e-Transfer recipient email shown to customers |
| `NEXT_PUBLIC_BUSINESS_NAME` | Business display name (e.g. `Moment Stack`) |

### Server-only (email)

| Variable | Purpose |
|----------|---------|
| `EMAIL_FROM` | Resend sender address — **must be a verified custom domain** (e.g. `orders@momentstack.ca`). Gmail addresses will NOT work. |
| `BUSINESS_EMAIL` | Admin notification recipient |
| `BUSINESS_NAME` | Business name in email footers |
| `INTERAC_EMAIL` | Interac e-Transfer email in customer order confirmation email body |

---

## Completed Features

### Product configurator
- 4-step wizard (`SizeSelector.tsx`): format → size/quantity → design template → photos/calendar
- Live preview panel (`OutcomePreview.tsx`, `PrintFrame.tsx`, `CalendarPage.tsx`)
- Polaroid Cuts: upload up to 50 photos, pick frame style, caption
- Mini Calendar: `CalendarEditor.tsx` with per-month photo slots + optional cover photo + special dates + week start + calendar title

### PDF generation (client-side, jsPDF)
- **Polaroid:** `exportRetroPdf` (download) + `exportRetroPdfBlob` (returns Blob for upload)
- **Calendar:** `exportCalendarPdf` (download) + `exportCalendarPdfBlob` (returns Blob for upload)
- 300 DPI equivalent, 3 mm bleed on all sides
- Black border bug fixed (borders removed from PDF output)

### Cart-time automatic upload to R2
- When "Add to Cart" is clicked, `SizeSelector.onUpload` runs before the item is added
- Generates print-ready PDF blob using jsPDF
- Uploads via `PUT /api/upload?sessionId=xxx&filename=xxx` — **server-side proxy** (avoids browser CORS)
- Returns R2 object key(s) stored in `CartItem.r2Keys`
- Calendar products with no photos skip the upload entirely (guard: `hasPhotos`)
- R2 key path pattern: `uploads/pending/{sessionId}/{timestamp}-{filename}.pdf`

### Checkout
- Customer fills name, email, phone, shipping address, selects shipping method
- Order created via `POST /api/checkout` with `r2Files` array from cart items
- R2 file metadata saved to `orders.r2_files` JSONB column
- Status set to `awaiting_payment`

### Payment flow (Interac e-Transfer)
- Confirmation page shows order ID and instructions to e-Transfer to `NEXT_PUBLIC_INTERAC_EMAIL`
- Customer clicks "I've sent the payment" → `PATCH /api/orders/[id]` → status becomes `payment_verification_pending`
- Admin sees payment verification banner in order detail
- Admin clicks Confirm → status `payment_confirmed` + `sendPaymentConfirmed` email sent
- Admin clicks Reject → status `payment_rejected` + `sendPaymentRejected` email sent

### Email (Resend)
- Order confirmation to customer (with Interac e-Transfer instructions)
- Admin notification on new order
- Payment confirmed email to customer
- Payment rejected email to customer
- Emails are non-blocking — order creation succeeds even if email fails

### Admin portal
- `/admin` — order list with status badges, sortable
- `/admin/orders/[id]` — full order detail: customer info, items, pricing, files panel, payment verification, status/tracking/notes controls
- Files panel: fetches files from both R2 prefix listing AND `r2_files` DB column; shows download links
- "Delete files from R2" button (enabled only when status is `shipped` or `delivered`)
- `/admin/settings` — displays configured Interac email, R2 bucket, Resend sender (read-only display, no form)

---

## Known Issues / Pending Tasks

### 1. Email not working — CRITICAL
**Problem:** `EMAIL_FROM` is currently set to a Gmail address (`info.momentstack@gmail.com`). Resend does not allow sending from Gmail or any unverified domain.  
**Fix needed:** 
1. Verify a custom domain (e.g. `momentstack.ca`) in Resend dashboard → Settings → Domains
2. Update `.env.local`:
   ```
   EMAIL_FROM=orders@momentstack.ca
   BUSINESS_EMAIL=info@momentstack.ca
   INTERAC_EMAIL=info.momentstack@gmail.com   # (this one stays Gmail — it's just the e-Transfer recipient)
   ```

### 2. R2 file deletion only covers `uploads/{orderId}/` prefix
**Problem:** Files uploaded at cart time are stored under `uploads/pending/{sessionId}/`, not `uploads/{orderId}/`. The `deleteOrderFiles()` function only deletes from `uploads/{orderId}/`. After order completion, pre-upload files under the `pending/` prefix are not cleaned up.  
**Fix needed:** When admin deletes files via the UI, also delete the keys listed in `order.r2_files` by their actual keys (not by prefix). The keys are already stored in the DB; the DELETE handler in `/api/upload` needs to accept a list of explicit keys in addition to prefix-based deletion.

### 3. End-to-end flow not yet live-tested
The full flow (add photos → add to cart → upload → checkout → admin download PDF) has only been verified at the build level. A live test with real photos and R2 credentials is still needed.

### 4. R2 public URL vs presigned URL
Admin file download links in `FilesPanel` use the public R2 URL directly. If the R2 bucket is not configured for public access, downloads will 403. Consider using `presignDownload()` from `lib/r2.ts` for secure admin-only downloads instead.

### 5. Customer auth not integrated with orders
The customer `users` table exists and registration/login work, but orders are not linked to user accounts. Orders are looked up by order ID only. If a returning customer wants to view past orders, there is no way to do that currently.

---

## API Reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/checkout` | None | Create order; sends confirmation emails |
| GET | `/api/checkout` | Admin cookie | List all orders |
| PUT | `/api/upload?sessionId=&filename=` | None | Server-proxy upload blob to R2 |
| POST | `/api/upload` | None | Get presigned upload URL (legacy) |
| GET | `/api/upload?orderId=` | Admin cookie | List files for an order |
| DELETE | `/api/upload?orderId=` | Admin cookie | Delete files for an order (prefix only) |
| GET | `/api/orders/[id]` | None | Get own order by ID |
| PATCH | `/api/orders/[id]` | None | Customer updates payment status |
| GET | `/api/admin/orders/[id]` | Admin cookie | Get order detail |
| PATCH | `/api/admin/orders/[id]` | Admin cookie | Update status, tracking, payment verify |
| POST | `/api/admin/login` | — | Admin login |
| POST | `/api/admin/logout` | Admin cookie | Admin logout |
| POST | `/api/auth/register` | — | Customer register |
| POST | `/api/auth/login` | — | Customer login |
| POST | `/api/auth/logout` | Customer cookie | Customer logout |
| GET | `/api/auth/me` | Customer cookie | Get current customer |

---

## Key Implementation Notes

### Why uploads go through the server
Direct browser `PUT` requests to Cloudflare R2 (`*.r2.cloudflarestorage.com`) are cross-origin and blocked unless the R2 bucket has CORS configured. Rather than requiring CORS setup, `PUT /api/upload` proxies the blob through the Next.js server, which then calls `uploadBuffer()` from `lib/r2.ts` using the AWS SDK server-side. No CORS configuration is needed.

### Why photos are uploaded at "Add to Cart" time
Photo `File` objects exist only in React component state inside `PhotoUpload.tsx` and `CalendarEditor.tsx`. When the user navigates away from the shop page to checkout, those components unmount and all photo data is lost. The PDF must be generated and uploaded while the photos are still in memory — i.e., when the user clicks "Add to Cart".

### PreviewContext
`PreviewContext.tsx` provides a `PreviewProvider` that is mounted in the product configurator layout. It holds shared state (`photos`, `calPreview`) used by multiple components (`SizeSelector`, `CalendarEditor`, `PhotoUpload`, `OutcomePreview`). `CalendarEditor` syncs its local state (including `coverPhotoData`) to this context so `SizeSelector.onUpload` can read the full calendar state when generating the PDF.

### Admin session auth
Admin auth uses a simple SHA-256 hash of `ADMIN_PASSWORD + ADMIN_SECRET` stored as a cookie named `lk_admin_session`. It is checked on every protected API call. No JWT, no database session table.
