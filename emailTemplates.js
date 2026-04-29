// ============================================================
// emailTemplates.js — HTML email templates for client & admin
// ============================================================

/**
 * Confirmation email sent to the client after submitting a query.
 */
function clientConfirmationTemplate({ firstName, lastName, subject, message, orderNumber, phone, ticketId, submittedAt }) {
  return {
    subject: `✅ We received your query – ${subject} [#${ticketId}]`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>Query Confirmation</title>
  <style>
    body { margin:0; padding:0; background:#f1f5f9; font-family:'Segoe UI',Arial,sans-serif; color:#1e293b; }
    .wrapper { max-width:600px; margin:32px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,.10); }
    .header { background:linear-gradient(135deg,#1e3a8a,#2563eb); padding:36px 40px; text-align:center; }
    .header img { width:48px; margin-bottom:12px; }
    .header h1 { margin:0; color:#fff; font-size:1.6rem; font-weight:800; letter-spacing:-.3px; }
    .header p  { margin:6px 0 0; color:rgba(255,255,255,.8); font-size:.95rem; }
    .body { padding:36px 40px; }
    .greeting { font-size:1.05rem; margin-bottom:18px; }
    .status-badge { display:inline-block; background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:6px 16px; border-radius:100px; font-size:.85rem; font-weight:600; margin-bottom:24px; }
    .details-card { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:24px; margin-bottom:24px; }
    .details-card h3 { margin:0 0 16px; font-size:1rem; font-weight:700; color:#1e293b; }
    .detail-row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #e2e8f0; font-size:.92rem; }
    .detail-row:last-child { border-bottom:none; }
    .detail-label { color:#64748b; font-weight:500; }
    .detail-value { color:#1e293b; font-weight:600; text-align:right; max-width:60%; word-break:break-word; }
    .message-box { background:#eff6ff; border-left:4px solid #2563eb; border-radius:0 8px 8px 0; padding:18px 20px; margin-bottom:24px; font-size:.92rem; line-height:1.7; color:#1e40af; white-space:pre-wrap; word-break:break-word; }
    .message-box h4 { margin:0 0 8px; font-size:.85rem; text-transform:uppercase; letter-spacing:.06em; color:#3b82f6; }
    .info-box { background:#fefce8; border:1px solid #fde68a; border-radius:8px; padding:16px 20px; font-size:.88rem; color:#92400e; margin-bottom:24px; }
    .cta-btn { display:block; width:fit-content; margin:0 auto 24px; background:#2563eb; color:#fff; text-decoration:none; padding:13px 32px; border-radius:8px; font-weight:700; font-size:.95rem; }
    .footer { background:#f8fafc; padding:24px 40px; text-align:center; border-top:1px solid #e2e8f0; font-size:.82rem; color:#94a3b8; }
    .footer a { color:#2563eb; text-decoration:none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <!-- Header -->
    <div class="header">
      <h1>🛍️ ShopEase</h1>
      <p>Support &amp; Customer Care</p>
    </div>

    <!-- Body -->
    <div class="body">
      <p class="greeting">Hello <strong>${firstName} ${lastName}</strong>,</p>
      <span class="status-badge">✅ Query Received</span>

      <p style="margin-bottom:20px;font-size:.95rem;color:#475569;">
        Thank you for reaching out! We have successfully received your query and a member of our support team will review it and get back to you within <strong>24 business hours</strong>.
      </p>

      <!-- Ticket Details -->
      <div class="details-card">
        <h3>📋 Ticket Details</h3>
        <div class="detail-row">
          <span class="detail-label">Ticket ID</span>
          <span class="detail-value">#${ticketId}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Subject</span>
          <span class="detail-value">${subject}</span>
        </div>
        ${orderNumber ? `
        <div class="detail-row">
          <span class="detail-label">Order Number</span>
          <span class="detail-value">${orderNumber}</span>
        </div>` : ''}
        <div class="detail-row">
          <span class="detail-label">Submitted On</span>
          <span class="detail-value">${submittedAt}</span>
        </div>
      </div>

      <!-- Message Summary -->
      <div class="message-box">
        <h4>Your Message</h4>${message}
      </div>

      <!-- Reminder -->
      <div class="info-box">
        💡 <strong>Keep this email</strong> for your records. Please quote ticket <strong>#${ticketId}</strong> in any future correspondence related to this query.
      </div>

      <a class="cta-btn" href="mailto:support@shopease.com?subject=Re: [#${ticketId}]">Reply to This Email</a>

      <p style="font-size:.88rem;color:#94a3b8;text-align:center;">Need urgent help? Call us at <strong>+1 (800) 123-4567</strong> (Mon–Fri, 9 AM–6 PM)</p>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>You received this email because you submitted a query on <a href="#">ShopEase</a>.</p>
      <p style="margin-top:6px;">&copy; 2026 ShopEase Inc. | 123 Commerce Street, NY 10001</p>
      <p style="margin-top:6px;"><a href="#">Privacy Policy</a> &nbsp;·&nbsp; <a href="#">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>
`,
    text: `Hello ${firstName} ${lastName},

We have received your query (Ticket #${ticketId}).

Subject: ${subject}
Submitted: ${submittedAt}
${orderNumber ? `Order Number: ${orderNumber}\n` : ''}
Your message:
${message}

Our team will respond within 24 business hours. Please quote #${ticketId} in any follow-up.

ShopEase Support — support@shopease.com | +1 (800) 123-4567`,
  };
}

/**
 * Notification email sent to the admin when a client submits a query.
 */
function adminNotificationTemplate({ firstName, lastName, email, phone, subject, message, orderNumber, ticketId, submittedAt }) {
  return {
    subject: `🔔 New Client Query [#${ticketId}] – ${subject}`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>New Query Notification</title>
  <style>
    body { margin:0; padding:0; background:#f1f5f9; font-family:'Segoe UI',Arial,sans-serif; color:#1e293b; }
    .wrapper { max-width:600px; margin:32px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,.10); }
    .header { background:linear-gradient(135deg,#1e3a8a,#2563eb); padding:28px 40px; }
    .header h1 { margin:0; color:#fff; font-size:1.3rem; font-weight:800; }
    .header p  { margin:4px 0 0; color:rgba(255,255,255,.75); font-size:.88rem; }
    .alert-bar { background:#fef3c7; border-bottom:3px solid #f59e0b; padding:12px 40px; font-size:.88rem; color:#92400e; font-weight:600; }
    .body { padding:32px 40px; }
    .section-title { font-size:.78rem; text-transform:uppercase; letter-spacing:.1em; color:#94a3b8; font-weight:700; margin-bottom:12px; }
    .details-table { width:100%; border-collapse:collapse; margin-bottom:28px; }
    .details-table td { padding:10px 12px; font-size:.92rem; border-bottom:1px solid #e2e8f0; }
    .details-table td:first-child { color:#64748b; font-weight:500; width:38%; }
    .details-table td:last-child { color:#1e293b; font-weight:600; }
    .tag { display:inline-block; padding:3px 10px; border-radius:100px; font-size:.78rem; font-weight:700; }
    .tag-new { background:#dbeafe; color:#1d4ed8; }
    .message-box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:20px; margin-bottom:28px; font-size:.92rem; line-height:1.75; color:#374151; white-space:pre-wrap; word-break:break-word; }
    .cta-row { display:flex; gap:12px; margin-bottom:12px; }
    .cta-btn { flex:1; display:block; text-align:center; padding:12px; border-radius:8px; font-weight:700; font-size:.9rem; text-decoration:none; }
    .cta-primary { background:#2563eb; color:#fff; }
    .cta-secondary { background:#f1f5f9; color:#1e293b; border:1px solid #e2e8f0; }
    .footer { background:#f8fafc; padding:20px 40px; text-align:center; border-top:1px solid #e2e8f0; font-size:.8rem; color:#94a3b8; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>🛍️ ShopEase — Admin Panel</h1>
      <p>New customer query notification</p>
    </div>
    <div class="alert-bar">🔔 A new query has been submitted and requires your attention.</div>

    <div class="body">
      <!-- Ticket Info -->
      <p class="section-title">Ticket Information</p>
      <table class="details-table">
        <tr><td>Ticket ID</td><td>#${ticketId} <span class="tag tag-new">NEW</span></td></tr>
        <tr><td>Subject</td><td>${subject}</td></tr>
        <tr><td>Submitted</td><td>${submittedAt}</td></tr>
        ${orderNumber ? `<tr><td>Order Number</td><td>${orderNumber}</td></tr>` : ''}
      </table>

      <!-- Client Info -->
      <p class="section-title">Client Details</p>
      <table class="details-table">
        <tr><td>Full Name</td><td>${firstName} ${lastName}</td></tr>
        <tr><td>Email</td><td><a href="mailto:${email}" style="color:#2563eb;">${email}</a></td></tr>
        ${phone ? `<tr><td>Phone</td><td>${phone}</td></tr>` : ''}
      </table>

      <!-- Message -->
      <p class="section-title">Client Message</p>
      <div class="message-box">${message}</div>

      <!-- Actions -->
      <div class="cta-row">
        <a class="cta-btn cta-primary" href="mailto:${email}?subject=Re: Your Query [#${ticketId}] – ${subject}">Reply to Client</a>
        <a class="cta-btn cta-secondary" href="mailto:${email}">Compose New Email</a>
      </div>
    </div>

    <div class="footer">
      <p>This is an automated notification from the ShopEase contact system.</p>
      <p style="margin-top:4px;">&copy; 2026 ShopEase Inc. — Admin Notifications</p>
    </div>
  </div>
</body>
</html>
`,
    text: `NEW QUERY NOTIFICATION — ShopEase Admin

Ticket ID : #${ticketId}
Subject   : ${subject}
Submitted : ${submittedAt}
${orderNumber ? `Order No  : ${orderNumber}\n` : ''}
CLIENT DETAILS
Name  : ${firstName} ${lastName}
Email : ${email}
${phone ? `Phone : ${phone}\n` : ''}
MESSAGE
${message}

Reply to client: ${email}`,
  };
}

module.exports = { clientConfirmationTemplate, adminNotificationTemplate };
