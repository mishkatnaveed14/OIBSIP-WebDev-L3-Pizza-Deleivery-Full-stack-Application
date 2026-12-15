const nodemailer = require('nodemailer');

let transporter = null;

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (!isSmtpConfigured()) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return transporter;
};

const escapeHtml = (unsafe) => {
  return String(unsafe ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const sendEmail = async ({ to, subject, html, text }) => {
  const from = process.env.EMAIL_FROM || 'noreply@pizzadelivery.local';
  const activeTransporter = getTransporter();

  if (!activeTransporter) {
    console.info(`[Email Preview - SMTP not configured] To: ${to} | Subject: ${subject}`);
    return { delivered: false, preview: true };
  }

  const info = await activeTransporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });

  return { delivered: true, messageId: info.messageId };
};

const sendVerificationEmail = async ({ to, name, otp, verifyUrl }) => {
  const safeName = escapeHtml(name);
  const safeOtp = escapeHtml(otp);
  const safeUrl = escapeHtml(verifyUrl);

  return sendEmail({
    to,
    subject: 'Verify your Pizza Delivery account',
    text: `Hello ${name},\n\nYour verification OTP is: ${otp}\nOr verify via link: ${verifyUrl}\n\nThis code expires in 24 hours.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1f2937;">
        <h2 style="color: #dc2626;">Welcome, ${safeName}!</h2>
        <p>Please verify your email address to start ordering pizzas.</p>
        <p style="font-size: 16px;">Your 6-digit verification OTP:</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 12px 18px; background: #fef2f2; border: 1px solid #fecaca; display: inline-block; border-radius: 8px; color: #991b1b;">
          ${safeOtp}
        </div>
        <p style="margin-top: 20px;">Or click the button below:</p>
        <a href="${safeUrl}" style="display: inline-block; padding: 12px 20px; background: #dc2626; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;">
          Verify Email
        </a>
        <p style="margin-top: 20px; font-size: 12px; color: #6b7280;">This link and OTP expire in 24 hours.</p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(resetUrl);

  return sendEmail({
    to,
    subject: 'Reset your Pizza Delivery password',
    text: `Hello ${name},\n\nReset your password using this link (valid for 15 minutes): ${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1f2937;">
        <h2 style="color: #dc2626;">Password Reset Request</h2>
        <p>Hi ${safeName}, we received a request to reset your password.</p>
        <a href="${safeUrl}" style="display: inline-block; padding: 12px 20px; background: #dc2626; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 12px 0;">
          Reset Password
        </a>
        <p style="font-size: 12px; color: #6b7280;">This link expires in 15 minutes. If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  });
};

const sendOrderConfirmationEmail = async ({ to, name, order }) => {
  const safeName = escapeHtml(name);
  const safeOrderNo = escapeHtml(order.orderNumber);
   const currencyCode = escapeHtml((order.payment?.currency || process.env.STRIPE_CURRENCY || 'inr').toUpperCase());

  const rows = order.items
    .map(
      (item) =>
        `<tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(item.name)} (${escapeHtml(item.size)})</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${Number(item.quantity)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">${currencyCode} ${Number(item.subtotal).toFixed(2)}</td>
        </tr>`
    )
    .join('');
  const discount = Number(order.pricing.discount) || 0;
  const discountText =
    discount > 0
      ? ` Deal ${order.dealCode ? order.dealCode : ''} saved ${currencyCode} ${discount.toFixed(2)}.`
      : '';
  const discountRow =
    discount > 0
      ? `<p>Deal ${escapeHtml(order.dealCode || '')}: -${currencyCode} ${discount.toFixed(2)}</p>`
      : '';

  return sendEmail({
    to,
    subject: `Order Confirmed: ${order.orderNumber}`,
    text: `Hi ${name}, your order ${order.orderNumber} is confirmed!${discountText} Total: ${currencyCode} ${order.pricing.totalAmount.toFixed(2)}. Status: ${order.status}.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937;">
        <h2 style="color: #16a34a;">Order Confirmed!</h2>
        <p>Hi ${safeName}, thank you for your order <strong>${safeOrderNo}</strong>.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="background: #f9fafb; text-align: left;">
              <th style="padding: 8px;">Item</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        ${discountRow}
        <p style="font-size: 16px; font-weight: bold;">Total Paid: ${currencyCode} ${Number(order.pricing.totalAmount).toFixed(2)}</p>
        <p>Current Status: <strong>${escapeHtml(order.status)}</strong></p>
      </div>
    `,
  });
};

const sendLowStockAlertEmail = async ({ to, items }) => {
  const listRows = items
    .map(
      (item) =>
        `<tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(item.name)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-transform: capitalize;">${escapeHtml(item.category)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; color: #dc2626; font-weight: bold;">${Number(item.stock)} ${escapeHtml(item.unit)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${Number(item.threshold)} ${escapeHtml(item.unit)}</td>
        </tr>`
    )
    .join('');

  const plainList = items
    .map((item) => `- ${item.name} (${item.category}): ${item.stock} ${item.unit} left (threshold: ${item.threshold})`)
    .join('\n');

  return sendEmail({
    to,
    subject: `[Inventory Alert] ${items.length} pizza ingredient(s) running low`,
    text: `Low-Stock Inventory Alert:\n\n${plainList}\n\nPlease restock these items from the Admin Inventory Dashboard.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
        <h2 style="color: #dc2626;">Low-Stock Inventory Alert</h2>
        <p>The following inventory items have fallen below their configured stock threshold:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="background: #fef2f2; text-align: left;">
              <th style="padding: 8px;">Ingredient</th>
              <th style="padding: 8px;">Category</th>
              <th style="padding: 8px;">Current Stock</th>
              <th style="padding: 8px;">Threshold</th>
            </tr>
          </thead>
          <tbody>${listRows}</tbody>
        </table>
        <p style="font-size: 13px; color: #4b5563;">Please restock these items in the Admin Inventory Dashboard. Alerts will automatically reset once stock is replenished above the threshold.</p>
      </div>
    `,
  });
};

module.exports = {
  isSmtpConfigured,
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendLowStockAlertEmail,
};
