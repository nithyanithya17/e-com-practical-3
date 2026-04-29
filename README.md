# 🛍️ ShopEase — Contact Form with Email Notifications

A Node.js/Express application that handles customer contact form submissions and automatically sends two emails:

- **Client confirmation** — a styled HTML email with a unique ticket ID so the customer knows their query was received
- **Admin notification** — a detailed email with the client's info and a one-click reply link so the store owner can respond immediately

---

## 📁 Project Structure

```
e-com/
├── public/
│   ├── index.html        # Contact form UI
│   ├── style.css         # Responsive styles
│   └── script.js         # Client-side validation & fetch
├── server.js             # Express server + Nodemailer route
├── emailTemplates.js     # HTML email templates (client & admin)
├── package.json
├── .env.example          # Environment variable template (safe to commit)
├── .env                  # Your actual credentials  ← DO NOT commit
├── .gitignore
└── README.md
```

---

## 🚀 How to Run

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- A Gmail (or other SMTP) account

---

### Step 1 — Install dependencies

> Dependencies are already installed if `node_modules/` exists. Skip if so.

```bash
npm install
```

---

### Step 2 — Create your `.env` file

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Mac / Linux:**
```bash
cp .env.example .env
```

Then open `.env` and fill in your values:

```env
PORT=3000

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-gmail@gmail.com
SMTP_PASS=your-app-password

SMTP_FROM=ShopEase Support <your-gmail@gmail.com>
ADMIN_EMAIL=admin@yourstore.com
```

> **Gmail — App Password setup (required):**
> 1. Go to [myaccount.google.com](https://myaccount.google.com) → **Security**
> 2. Enable **2-Step Verification** if not already on
> 3. Search for **"App Passwords"** → choose app: *Mail*, device: *Other* → click **Generate**
> 4. Copy the 16-character password into `SMTP_PASS` (no spaces)

---

### Step 3 — Start the server

**Development** (auto-restarts on file save):
```bash
npm run dev
```

**Production:**
```bash
npm start
```

You should see:
```
✅ SMTP transporter ready
🚀 ShopEase contact server running at http://localhost:3000
```

---

### Step 4 — Open the form

Navigate to **http://localhost:3000** in your browser, fill in the contact form, and submit.

**What happens:**
1. The server validates and sanitises all inputs
2. A **confirmation email** is sent to the client's inbox
3. A **notification email** is sent to `ADMIN_EMAIL` with a one-click reply link

---

## 📧 Email Flow

```
Client submits form
      │
      ▼
  POST /api/contact  (Express + express-validator)
      │
      ├──► Nodemailer ──► Client email
      │                   "✅ We received your query – [#TICKET-ID]"
      │
      └──► Nodemailer ──► Admin email
                          "🔔 New Client Query [#TICKET-ID] – Subject"
```

---

## 🔒 Security Notes

- Input is validated and sanitised server-side with `express-validator`
- Request body is capped at 10 KB to prevent payload attacks
- `.env` is excluded from version control via `.gitignore`
- Never commit real credentials — use App Passwords, not account passwords

---

## � Supported SMTP Providers

| Provider   | `SMTP_HOST`               | `SMTP_PORT` | `SMTP_SECURE` |
|------------|---------------------------|-------------|---------------|
| Gmail      | `smtp.gmail.com`          | `587`       | `false`       |
| Outlook    | `smtp-mail.outlook.com`   | `587`       | `false`       |
| Yahoo      | `smtp.mail.yahoo.com`     | `587`       | `false`       |
| SendGrid   | `smtp.sendgrid.net`       | `587`       | `false`       |
| Mailgun    | `smtp.mailgun.org`        | `587`       | `false`       |

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---------|-----|
| `SMTP connection failed` on startup | Check `.env` values; ensure App Password is correct |
| Emails land in spam | Use a verified sender domain; add SPF/DKIM records |
| `Cannot GET /` | Make sure you're in the `e-com/` folder when running `npm start` |
| Port already in use | Change `PORT=3001` in `.env` |
| Gmail "Less secure app" error | Use an **App Password** — do not use your real password |

