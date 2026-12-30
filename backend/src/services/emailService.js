import nodemailer from 'nodemailer';
import env from '../config/env.js';
import { logger } from '../utils/logger.js';

export function buildEmailTemplates() {
  return {
    registrationVerification: ({ fullName, verificationUrl, token }) => ({
      subject: 'Verify your Zenin Pharmaceuticals account',
      html: `<p>Hello ${fullName},</p><p>Please verify your email using this link: <a href="${verificationUrl}">${verificationUrl}</a></p><p>Verification Token: <code>${token}</code></p>`,
    }),
    passwordReset: ({ resetUrl, token }) => ({
      subject: 'Reset your Zenin Pharmaceuticals password',
      html: `<p>We received a password reset request.</p><p>Reset link: <a href="${resetUrl}">${resetUrl}</a></p><p>Token: <code>${token}</code></p>`,
    }),
    orderConfirmation: ({ orderNumber, totalAmount }) => ({
      subject: `Order Confirmed: ${orderNumber}`,
      html: `<p>Thank you for ordering with Zenin Pharmaceuticals.</p><p>Order <strong>${orderNumber}</strong> totaling <strong>₹${Number(totalAmount).toFixed(2)}</strong> has been received.</p>`,
    }),
    paymentConfirmation: ({ orderNumber, razorpayPaymentId, amount }) => ({
      subject: `Payment Verified: ${orderNumber}`,
      html: `<p>Payment of <strong>₹${Number(amount).toFixed(2)}</strong> for order <strong>${orderNumber}</strong> is verified (Ref: ${razorpayPaymentId}).</p>`,
    }),
    shippingNotification: ({ orderNumber, courierName, awbCode }) => ({
      subject: `Order Shipped: ${orderNumber}`,
      html: `<p>Your Zenin Pharmaceuticals order <strong>${orderNumber}</strong> has been dispatched via <strong>${courierName || 'Courier'}</strong> (AWB: ${awbCode || 'Pending'}).</p>`,
    }),
    refundNotification: ({ orderNumber, refundId, refundAmount }) => ({
      subject: `Refund Processed: ${orderNumber}`,
      html: `<p>A refund of <strong>₹${Number(refundAmount).toFixed(2)}</strong> for order <strong>${orderNumber}</strong> has been initiated (Refund ID: ${refundId}).</p>`,
    }),
  };
}

export function createEmailService(smtpCfg = env.smtp, mailer = nodemailer) {
  const templates = buildEmailTemplates();

  function isConfigured() {
    return Boolean(smtpCfg.host && smtpCfg.user && smtpCfg.pass);
  }

  async function sendMail({ to, subject, html }) {
    if (!isConfigured()) {
      logger.warn('SMTP credentials not configured; email not sent', { to, subject });
      return { sent: false, configured: false, reason: 'SMTP credentials not configured' };
    }

    const transporter = mailer.createTransport({
      host: smtpCfg.host,
      port: smtpCfg.port,
      secure: smtpCfg.secure,
      auth: { user: smtpCfg.user, pass: smtpCfg.pass },
    });

    const info = await transporter.sendMail({
      from: smtpCfg.from,
      to,
      subject,
      html,
    });
    return { sent: true, configured: true, messageId: info.messageId };
  }

  return {
    isConfigured,
    templates,
    sendMail,
    sendRegistrationVerification: (to, data) =>
      sendMail({ to, ...templates.registrationVerification(data) }),
    sendPasswordReset: (to, data) => sendMail({ to, ...templates.passwordReset(data) }),
    sendOrderConfirmation: (to, data) => sendMail({ to, ...templates.orderConfirmation(data) }),
    sendPaymentConfirmation: (to, data) => sendMail({ to, ...templates.paymentConfirmation(data) }),
    sendShippingNotification: (to, data) =>
      sendMail({ to, ...templates.shippingNotification(data) }),
    sendRefundNotification: (to, data) => sendMail({ to, ...templates.refundNotification(data) }),
  };
}

export const emailService = createEmailService();
