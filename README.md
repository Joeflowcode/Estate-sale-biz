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

**Live site:** https://fir-and-found-estate-sales.netlify.app/  
**Dashboard:** https://app.netlify.com/projects/fir-and-found-estate-sales

Repo includes `netlify.toml` (builds from `website/`, SPA redirects enabled).

```bash
cd website
npm run build
npx netlify-cli deploy --prod --dir=dist --no-build --site fir-and-found-estate-sales
```

For continuous deploys: in the Netlify dashboard, connect this GitHub repo to the existing `fir-and-found-estate-sales` project (base directory is already set via `netlify.toml`).

## Contact form

The walkthrough form uses **Netlify Forms** (`form-name: walkthrough`).

- Submissions appear in Netlify → Project → Forms
- Turn on email alerts under Forms → Form notifications
- Contact email on the site: `joeymcveigh150@gmail.com`

## Before you launch for real

1. Confirm form email notifications in the Netlify dashboard
2. Add your real photos
3. Claim Google Business / EstateSales profiles (LLC is registered)
4. Have an Oregon attorney review your client contract
