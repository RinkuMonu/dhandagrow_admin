# DhandaGrow Admin OS

Next.js admin console for the DhandaGrow platform. It includes business accounts, subscriptions and billing, AI tools, marketing campaigns, lead inquiries, blog/CMS, security events, and system settings.

## Local development

Copy the example environment file, then start the Next.js app:

    Copy-Item .env.example .env.local
    npm install
    npm run dev

The current npm script serves the app at http://localhost:3001.

## Demo access

In development, the seeded account is admin@dhandagrow.com. The demo password is DhandaGrow@2026! and the OTP is 654321 unless overridden in .env.local. The login page only shows the demo helper in development.

## Modules

- Overview: account revenue records, businesses, AI requests and audit events
- Businesses and users: directory, filters, account creation and updates
- Plans and billing: plan configuration and seeded transactions
- AI engine: model status and usage metrics
- Campaigns: multi-channel campaigns and performance summaries
- Leads CRM: inquiry pipeline and contact actions
- Blog and CMS: draft and published articles
- Security center: login rate limiting, in-process IP blocks, password updates and audit events
- System settings: administrative preferences and a demo metadata export

## Security and data limits

JWT cookies are HttpOnly and use Secure in production. Production startup requires a random JWT_SECRET of at least 32 characters and an ADMIN_INITIAL_PASSWORD. ADMIN_2FA_CODE is a fixed-code scaffold, not TOTP; configure a real OTP provider before production. The database, rate limiter, IP blocklist, and audit log are in-memory sample implementations, so edits reset on server restart and do not persist across instances. Seed data and placeholder integration settings are for local demonstration only; connect persistent storage and real billing/social providers before handling live accounts.
