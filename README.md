# Fir & Found Estate Sales

Couple-run estate sale company starter kit for Oregon — full business plan + marketing website.

## What's included

| Path | Purpose |
|---|---|
| `docs/BUSINESS_PLAN.md` | Complete Oregon-focused business plan |
| `docs/LAUNCH_CHECKLIST.md` | Week-one action checklist |
| `website/` | Vite + React marketing site |

## Brand

**Fir & Found Estate Sales** — Portland metro & Willamette Valley.

## Run the website locally

```bash
cd website
npm install
npm run dev
```

Production build:

```bash
cd website
npm run build
npm run preview
```

## Site map

- `/` — Home
- `/services` — Services & pricing
- `/sales` — Upcoming sales
- `/about` — Couple / company story
- `/plan` — Business plan summary
- `/contact` — Walkthrough request form

## Deploy (Netlify)

Repo includes `netlify.toml` (builds from `website/`, SPA redirects enabled).

```bash
cd website
npm run build
npx netlify-cli deploy --prod --dir=dist --no-build
```

For continuous deploys: claim the site in Netlify, connect this GitHub repo, and set the build base directory to `website`.

## Before you launch for real

1. Replace `hello@firandfound.example` with your real email
2. Connect the contact form to Formspree, Basin, Netlify Forms, or your backend
3. Add your real photos
4. Claim Google Business / EstateSales profiles (LLC is registered)
5. Have an Oregon attorney review your client contract
