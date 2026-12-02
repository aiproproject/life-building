# LIFE BUILDING website and admin CMS

Bilingual (Arabic/English) site for Life Building engineering consultancy, with an admin panel.
Plain Node.js (18+), no npm dependencies, no build step.

## Run

```bash
node server.js
# site:  http://localhost:4173
# admin: http://localhost:4173/admin
```

## Layout

| Path | Purpose |
| --- | --- |
| `server.js`, `lib/` | HTTP server, API, auth, mail, SEO pages (`lib/bake.js` pre-renders content for crawlers) |
| `index.html`, `about.html`, `offers.html`, `offer.html`, `project.html`, `careers.html` | Public pages |
| `app.js` | Home page logic. Other pages use their own `*.js` |
| `styles.css`, `theme.css`, `project.css`, `careers.css`, `assistant.css` | Styles. `theme.css` loads last and wins |
| `motion.js` | Scroll reveal between sections. Skipped when reduced motion is on |
| `assistant.js` | Chatbot widget |
| `admin.html`, `admin.js`, `admin.css` | Admin panel |
| `data/site-content.json` | Seed content. Live edits override it until the server restarts |
| `render.yaml` | Free Render deploy. `render-paid.yaml` adds a persistent disk (about 7.25 USD/month) |

## Environment variables

| Name | Purpose |
| --- | --- |
| `PORT` | Port (Render sets it) |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | First-run admin account (password 8+ chars) |
| `SESSION_SECRET` | Signs admin sessions (16+ chars). Generated if missing |
| `DATA_DIR` | Folder for data. Point it at a persistent disk |
| `MAIL_PROVIDER`, `MAIL_TO`, `MAIL_CC`, `RESEND_API_KEY`, `SMTP_*` | Inquiry email |
| `INQUIRY_WEBHOOK_URL` | Extra copy of every inquiry (Apps Script or any webhook) |
| `AI_ENABLED`, `AI_MODELS`, `AI_BASE_URL`, `AI_API_KEY` | Optional chatbot AI backend |

## Render Free limits

- Restarts wipe `data/` and uploads: inquiries, admin edits, users.
- SMTP is blocked, so mail uses Resend. The free sender only delivers to the Resend account owner until a domain is verified.

## Security

- Passwords: scrypt with salt. Sessions: HMAC-signed, 7 days, revoked on logout.
- CSRF token on admin writes. Login attempts are rate limited per IP.
- Uploads are checked by file signature, stored outside the public path, size capped.
- Only allow-listed file types are served. Security headers and a strict CSP are set on every response.

## Contact link rules

- Tap the number: `tel:` call. Tap the round icon: WhatsApp (`wa.me`). Landlines show a phone icon that also calls.
- All round icons use one class, `.lb-ico`, so look and color stay the same everywhere.

## Release

Edit, bump `?v=` in the HTML files, add new files to the `Dockerfile` COPY lines, add a `CHANGELOG.md` entry, push to `main`. Render deploys automatically.
