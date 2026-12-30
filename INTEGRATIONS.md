# Zenin Pharmaceuticals — Third-Party Integrations Setup Guide

All third-party credentials are loaded exclusively from `server/.env` (and public contact handles from `client/.env`). Never commit `.env` files to version control.

---

## 1. Razorpay (Payments, Webhooks & Refunds)
- **Env vars (`server/.env`):**
  - `RAZORPAY_KEY_ID` (use `rzp_test_...` sandbox key during development)
  - `RAZORPAY_KEY_SECRET`
  - `RAZORPAY_WEBHOOK_SECRET`
- **Webhook URL:** `https://your-domain.com/api/v1/payments/razorpay/webhook`
- **Events to enable:** `payment.captured`, `payment.failed`

## 2. Shiprocket (Shipping, AWB, Labels, Tracking & Webhooks)
- **Env vars (`server/.env`):**
  - `SHIPROCKET_EMAIL`
  - `SHIPROCKET_PASSWORD`
  - `SHIPROCKET_WEBHOOK_TOKEN`
  - `SHIPROCKET_PICKUP_PINCODE`
- **Webhook URL:** `https://your-domain.com/api/v1/shipping/shiprocket/webhook`

## 3. Cloudinary (Product Images & Transformations)
- **Env vars (`server/.env`):**
  - `CLOUDINARY_CLOUD_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_API_SECRET`
- **Admin Endpoints:** `POST /api/v1/admin/media/upload` (multipart field `image`) and `DELETE /api/v1/admin/media`

## 4. Email (SMTP via Nodemailer)
- **Env vars (`server/.env`):**
  - `SMTP_HOST` (e.g. `smtp.hostinger.com`)
  - `SMTP_PORT` (`465` for SSL or `587` for TLS)
  - `SMTP_SECURE` (`true` for port `465`)
  - `SMTP_USER`
  - `SMTP_PASS`
  - `SMTP_FROM`
- **Templates covered:** Registration verification, Password reset, Order confirmation, Payment confirmation, Shipping notification, Refund notification.

## 5. WhatsApp (Click-to-Chat & Business Cloud API)
- **Click-to-Chat (`client/.env`):** `VITE_WHATSAPP_NUMBER` (e.g. `919000000000`)
- **Cloud API (`server/.env`):**
  - `WHATSAPP_API_VERSION=v21.0`
  - `WHATSAPP_PHONE_NUMBER_ID`
  - `WHATSAPP_ACCESS_TOKEN`
  - `WHATSAPP_BUSINESS_NUMBER`
- Uses approved Meta templates via `whatsappService.sendTemplateMessage(...)`.

## 6. Instagram
- **Frontend (`client/.env`):** `VITE_INSTAGRAM_URL` (e.g. `https://instagram.com/zeninpharma`)

## 7. Scheduled Cron Jobs (`node-cron`)
- **Env var (`server/.env`):** `ENABLE_CRON_JOBS=true`
- **Schedules:**
  - `08:00` Daily: Near-expiry & expired batch alert check
  - `08:15` Daily: Low-stock alert check
  - `02:00` Daily: Expired/revoked session cleanup
  - `23:30` Daily: Daily KPI summary report
