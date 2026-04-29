// ============================================================
// server.js — Express server with Nodemailer email handling
// ============================================================
'use strict';

require('dotenv').config();

const express   = require('express');
const nodemailer = require('nodemailer');
const session   = require('express-session');
const crypto    = require('crypto');
const path      = require('path');
const { body, validationResult } = require('express-validator');
const { clientConfirmationTemplate, adminNotificationTemplate } = require('./emailTemplates');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Mock mode detection ──────────────────────────────────────
// If SMTP_HOST is not set (or is the placeholder), use Ethereal — a free
// catch-all test inbox.  No signup needed; credentials are auto-generated.
const MOCK_MODE = !process.env.SMTP_HOST ||
                  process.env.SMTP_HOST === 'smtp.gmail.com' &&
                  process.env.SMTP_PASS  === 'your-16-char-app-password';

// ── Session middleware ───────────────────────────────────────
app.use(session({
  secret:            process.env.SESSION_SECRET || 'shopease-dev-secret-change-in-prod',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,           // not accessible via JS — prevents XSS theft
    secure:   false,          // set true in production behind HTTPS
    maxAge:   8 * 60 * 60 * 1000, // 8 hours
  },
}));

// ── Middleware ───────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Timing-safe string comparison (prevents timing attacks) ──
function safeEqual(a, b) {
  try {
    return crypto.timingSafeEqual(Buffer.from(String(a)), Buffer.from(String(b)));
  } catch { return false; }
}

// ── POST /api/login ──────────────────────────────────────────
app.post('/api/login', [
  body('email').trim().isEmail().toLowerCase(),
  body('password').trim().notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: 'Please enter a valid email and password.' });
  }

  const { email, password } = req.body;
  const validEmail = process.env.APP_USER_EMAIL || 'demo@shopease.com';
  const validPass  = process.env.APP_USER_PASS  || 'demo123';
  const validName  = process.env.APP_USER_NAME  || 'Demo User';

  if (safeEqual(email, validEmail) && safeEqual(password, validPass)) {
    req.session.user = { email: validEmail, name: validName };
    return res.json({ success: true, user: { email: validEmail, name: validName } });
  }

  return res.status(401).json({ success: false, message: 'Invalid email or password.' });
});

// ── POST /api/logout ─────────────────────────────────────────
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
});

// ── Auth guard middleware ───────────────────────────────────
function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  res.status(401).json({ success: false, message: 'Please log in to continue.' });
}

// ── GET /api/auth/status ─────────────────────────────────────
app.get('/api/auth/status', (req, res) => {
  if (req.session && req.session.user) {
    return res.json({ loggedIn: true, user: req.session.user });
  }
  res.json({ loggedIn: false });
});

// ── Transporter factory (called once, result cached) ─────────
let _transporter = null;

async function getTransporter() {
  if (_transporter) return _transporter;

  if (MOCK_MODE) {
    // Auto-create a disposable Ethereal test account
    const testAccount = await nodemailer.createTestAccount();
    console.log('\n📬 MOCK MODE — using Ethereal test inbox');
    console.log(`   User : ${testAccount.user}`);
    console.log(`   Pass : ${testAccount.pass}`);
    console.log('   Preview URL will be printed after each send.\n');

    _transporter = nodemailer.createTransport({
      host:   'smtp.ethereal.email',
      port:   587,
      secure: false,
      family: 4,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } else {
    _transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST,
      port:   Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      family: 4,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Verify real SMTP connection
    _transporter.verify((err) => {
      if (err) {
        console.warn('⚠️  SMTP connection failed:', err.message);
        console.warn('   Check your .env SMTP settings.');
      } else {
        console.log('✅ SMTP transporter ready');
      }
    });
  }

  return _transporter;
}

// ── Ticket ID generator ──────────────────────────────────────
function generateTicketId() {
  const ts     = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${ts}-${random}`;
}

// ── Input validation rules ───────────────────────────────────
const contactValidators = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('First name is required.')
    .isLength({ max: 60 }).withMessage('First name too long.')
    .escape(),
  body('lastName')
    .trim()
    .notEmpty().withMessage('Last name is required.')
    .isLength({ max: 60 }).withMessage('Last name too long.')
    .escape(),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please enter a valid email address.')
    .toLowerCase(),
  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[\d\s\+\-\(\)]{7,20}$/).withMessage('Invalid phone number format.')
    .escape(),
  body('orderNumber')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 40 }).withMessage('Order number too long.')
    .escape(),
  body('subject')
    .trim()
    .notEmpty().withMessage('Subject is required.')
    .isIn([
      'Order Status',
      'Return & Refund',
      'Product Inquiry',
      'Payment Issue',
      'Shipping & Delivery',
      'Account Support',
      'Other',
    ]).withMessage('Invalid subject selected.')
    .escape(),
  body('message')
    .trim()
    .notEmpty().withMessage('Message is required.')
    .isLength({ min: 10, max: 1000 }).withMessage('Message must be between 10 and 1000 characters.')
    .escape(),
];

// ── POST /api/contact ────────────────────────────────────────
app.post('/api/contact', requireAuth, contactValidators, async (req, res) => {
  // 1. Validate inputs
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: errors.array()[0].msg,
      errors:  errors.array(),
    });
  }

  const { firstName, lastName, email, phone, orderNumber, subject, message } = req.body;

  const ticketId    = generateTicketId();
  const submittedAt = new Date().toLocaleString('en-US', {
    timeZone:    'America/New_York',
    dateStyle:   'long',
    timeStyle:   'short',
  });

  // 2. Build email content
  const clientEmail = clientConfirmationTemplate({
    firstName, lastName, subject, message, orderNumber, phone, ticketId, submittedAt,
  });

  const adminEmail = adminNotificationTemplate({
    firstName, lastName, email, phone, subject, message, orderNumber, ticketId, submittedAt,
  });

  // 3. Send both emails concurrently
  try {
    const t       = await getTransporter();
    const fromAddr = process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@shopease.com';
    const adminTo  = process.env.ADMIN_EMAIL || 'admin@shopease.com';

    const [clientInfo, adminInfo] = await Promise.all([
      // Confirmation → client
      t.sendMail({
        from:    `"ShopEase Support" <${fromAddr}>`,
        to:      email,
        subject: clientEmail.subject,
        html:    clientEmail.html,
        text:    clientEmail.text,
      }),

      // Notification → admin
      t.sendMail({
        from:    `"ShopEase Contact Form" <${fromAddr}>`,
        to:      adminTo,
        replyTo: email,
        subject: adminEmail.subject,
        html:    adminEmail.html,
        text:    adminEmail.text,
      }),
    ]);

    console.log(`📨 Emails sent for ticket #${ticketId} — client: ${email}`);

    // In mock mode print Ethereal preview URLs so you can inspect the emails
    if (MOCK_MODE) {
      console.log('   👤 Client email preview :', nodemailer.getTestMessageUrl(clientInfo));
      console.log('   🔑 Admin  email preview :', nodemailer.getTestMessageUrl(adminInfo));
    }

    return res.status(200).json({
      success:  true,
      message:  'Query submitted successfully. A confirmation has been sent to your email.',
      ticketId,
      ...(MOCK_MODE && {
        _mockPreviews: {
          clientEmail: nodemailer.getTestMessageUrl(clientInfo),
          adminEmail:  nodemailer.getTestMessageUrl(adminInfo),
        },
      }),
    });
  } catch (err) {
    console.error('❌ Email send error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Your query was received but we could not send a confirmation email. Our team will still follow up.',
    });
  }
});

// ── Catch-all → serve index.html ─────────────────────────────
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 ShopEase contact server running at http://localhost:${PORT}`);
});
