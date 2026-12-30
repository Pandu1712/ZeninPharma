# Zenin Pharmaceuticals — Hostinger Production Deployment Guide

This application is structured as a single **Node.js monorepo** (`client/` + `server/`) designed to deploy on **Hostinger Node.js Web Hosting** with **Hostinger MySQL / MariaDB**.

---

## 1. Pre-Upload Preparation (Do NOT upload `node_modules` or `.env`)
- Exclude `node_modules/`, `server/.env`, `client/.env`, and any local logs/backups when uploading via Git or SFTP.
- Build the frontend locally or via Hostinger build hook:
  ```bash
  npm run install:all
  npm run build
  ```
- Express automatically serves `client/dist` for all non-`/api` routes while preserving `/api/*` JSON 404s, `/sitemap.xml`, and `/robots.txt`.

---

## 2. Hostinger MySQL / MariaDB Setup
1. In Hostinger **hPanel → Databases → Management**, create a MySQL database and user.
2. In Hostinger **Node.js App → Environment Variables**, configure:
   - `NODE_ENV=production`
   - `PORT=5000` *(or the port assigned by Hostinger)*
   - `CLIENT_URL=https://yourdomain.com`
   - `DB_HOST=127.0.0.1` *(recommended for Hostinger local MySQL)*
   - `DB_PORT=3306`
   - `DB_NAME=<hostinger_db_name>`
   - `DB_USER=<hostinger_db_user>`
   - `DB_PASSWORD=<hostinger_db_password>`
   - `JWT_SECRET=<random_64_char_secret>` *(minimum 32 chars required in production)*
   - `JWT_EXPIRES_IN=7d`
   - `ENABLE_CRON_JOBS=true`
3. Initialize the database schema & create the first `SUPER_ADMIN`:
   ```bash
   npm run db:init
   npm run admin:create
   ```

---

## 3. Domain, SSL, CORS & Secure Cookies
- Point your domain in Hostinger hPanel and **enable SSL (HTTPS)**.
- Set `CLIENT_URL=https://yourdomain.com` (exact origin, no trailing slash).
- With `NODE_ENV=production`, Express enables `trust proxy`, `Secure` cookies, `SameSite=strict`, HTTP-only JWT cookies, and Helmet CSP headers.

---

## 4. Third-Party Production Keys & Webhooks
Configure in Hostinger Environment Variables (see [INTEGRATIONS.md](file:///c:/ASCEND%20MEDIA%20LABS/Zenin%20Pharmaceuticals/INTEGRATIONS.md)):
- **Razorpay:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
  - Webhook URL: `https://yourdomain.com/api/v1/payments/razorpay/webhook`
- **Shiprocket:** `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_WEBHOOK_TOKEN`, `SHIPROCKET_PICKUP_PINCODE`
  - Webhook URL: `https://yourdomain.com/api/v1/shipping/shiprocket/webhook`
- **Cloudinary:** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **SMTP Email:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- **WhatsApp / Instagram:** `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_BUSINESS_NUMBER`

---

## 5. Health Checks, Logs & Backups
- **App Health:** `GET https://yourdomain.com/api/v1/health`
- **DB Health:** `GET https://yourdomain.com/api/v1/health/db`
- **Backups:** Follow [DATABASE_BACKUP.md](file:///c:/ASCEND%20MEDIA%20LABS/Zenin%20Pharmaceuticals/DATABASE_BACKUP.md) for daily `mysqldump` cron backups.

---

## 6. Remaining Manual Configuration Requirements (Before Going Live)
1. **Product Catalogue:** Import the official **Zenin Pharmaceuticals 2025 PDF** data (as `draft` records), then review and set verified `selling_price`, `sale_enabled`, and `status = 'active'` in `/admin/products`.
2. **Pharmaceutical Compliance Approval:** In `/admin/settings/privacy` or `PATCH /api/v1/compliance` (as `SUPER_ADMIN`), enter verified `compliance_licensed_seller_name`, `compliance_licence_number`, `compliance_grievance_officer_name`, and set `compliance_approved_for_sales = 'true'`.
3. **Merchant & Courier Accounts:** Activate live Razorpay merchant keys, Shiprocket pickup address, Cloudinary keys, and Hostinger SMTP credentials.
