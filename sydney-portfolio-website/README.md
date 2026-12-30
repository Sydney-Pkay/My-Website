# Sydney Kwesi Nyarko, PMP® — Portfolio Website

A multi-page personal portfolio: static HTML/CSS/JS frontend with an optional
Node.js (Express) backend for the contact form. Ready to push to GitHub and
deploy on GitHub Pages, or run with the backend on any Node host.

## Pages

| Tab | File | Content |
| --- | --- | --- |
| Home | `index.html` | Hero, key metrics, services overview |
| Services | `services.html` | Four service areas in detail |
| Projects | `projects.html` | OpenEMB, AssignmentX, MPAP case studies |
| About | `about.html` | Bio, affiliations, at-a-glance facts |
| Credentials | `credentials.html` | Certifications, programs, training, awards |
| Contact | `contact.html` | Contact details + message form |

Shared assets: `css/tailwind.css` (compiled Tailwind), `css/styles.css`
(custom styles), `js/main.js` (theme toggle, mobile menu, scroll reveals,
contact form), `js/lucide.min.js` (vendored icons — no CDN needed).

## Option A — Static hosting (GitHub Pages)

No build step is required; the compiled CSS is committed.

1. Create a new GitHub repository and push this folder:
   ```bash
   git init
   git add .
   git commit -m "Portfolio website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo>.git
   git push -u origin main
   ```
2. In the repo: **Settings → Pages → Source: Deploy from a branch →
   Branch: `main` / `/ (root)` → Save**.
3. Your site goes live at `https://<your-username>.github.io/<repo>/`.

On static hosting there is no server, so the contact form automatically
shows a "email me directly" fallback with a pre-addressed mailto link.
If you prefer a working form on GitHub Pages, sign up for a form service
(e.g. Formspree) and point the `fetch('api/contact', …)` call in
`js/main.js` at your form endpoint.

## Option B — Run with the backend (contact form works)

Requires Node.js 18+.

```bash
npm install
npm start          # http://localhost:3000
```

The backend (`server/server.js`):

- serves the site and handles `POST /api/contact`
- validates fields, drops honeypot spam, rate-limits (5 messages/hour/IP)
- stores every submission in `server/submissions.json` (gitignored)
- optionally emails you each submission via SMTP

To enable email notifications, copy `.env.example` to `.env` and fill in
`CONTACT_TO_EMAIL` and the `SMTP_*` values, then restart.

Deploy the backend on any Node host (Render, Railway, Fly.io, a VPS):
start command `npm start`, no build step needed.

## Rebuilding the CSS

Tailwind is precompiled into `css/tailwind.css`. If you change classes in
the HTML or `js/main.js`, rebuild with:

```bash
npm install
npm run build:css
```

## Customizing

- **Photos**: the images in `assets/img/` (portrait and project scenes)
  are realistic AI-generated placeholders. Replace them with real photos
  using the same filenames — no code changes needed.
- **Colors/fonts**: edit `tailwind.config.js`, then rebuild the CSS.
- **Content**: each page is plain HTML — edit the relevant file directly.
- **Contact details**: search for `nyarko.sydney1@gmail.com` and the phone
  number across the HTML files and `js/main.js`.

## Notes

- Dark mode follows the system preference and can be toggled; the choice
  is remembered in `localStorage`.
- `404.html` is used automatically by GitHub Pages and by the backend.
- Google Fonts (Inter) is the only external runtime dependency.
