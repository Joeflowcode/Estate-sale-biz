# SWEEP — weekend estate sale driving order

Phone-first web app for resellers and shoppers. Type a starting address (or use device location), pick a hunt list, and get a **FIRST → NEXT → LAST** driving order for a weekend of estate sales — plus garage / flea / moving listings when those are in the data.

It is a route brain, not a listing scraper, and not a moving company.

## Run it

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

### Salem demo (seed weekend)

1. Tap **Salem demo** (fills `1980 Madras St SE, Salem, OR 97306`, Aug 15–16 2026, electronics + vintage clothes) or type that address yourself.
2. Leave listings on **Demo JSON**.
3. Tap **Plot first → last**.

Expected Saturday order from Madras:

1. Independence Pickin (noon last call)
2. Lion Heart (1pm last call)
3. All Things South
4. J House South
5. M&E
6. J House East
7. Fairgrounds flea (finish)

**All Things West** is a Sunday leftover (jewelry; off the Saturday sweep). **Half-day mode** skips Independence (far early-close outlier). Inferred inventory tags are marked `inferred`. Each stop has hours, close time, a one-line why, tap-to-Maps, and there is one multi-stop Maps link for the whole run.

```bash
npm test   # locks the Salem order
npm run build
```

## Any US city

There is no production scraper of estatesales.net, Facebook, or Craigslist.

| Source | What it is |
| --- | --- |
| **Demo JSON** | Bundled Salem, OR listings for Aug 15–16 2026 only |
| **Paste list** | Your own weekend list (`Name \| street address \| Sat 9-3 Sun 9-2 \| tags`) |
| **Feed stub** | Empty slot for a *licensed* listing API — not wired, not scraped |

Addresses are never invented. Pasted rows without a street address are dropped.

## How the order is built

1. Filter to the date window and hunt-list categories (inferred tags still match).
2. Saturday-only / last-call stops are **anchors**, sorted by earliest close.
3. Stops that sit on the way to the next early close are kept (no backtracking just to honor a clock).
4. Sales also open later in the window that would break that sweep become **Sunday leftovers**.
5. **Half-day** drops far, early-close outliers so a short day stays in the local cluster.

Routing uses street geocodes (Census in production via `/api/geocode`, Photon fallback) and haversine drive estimates. Turn-by-turn lives in Google / Apple / OSM Maps URLs — no paid Maps key required.

## Deploy (Netlify)

This is a Vite SPA. `netlify.toml` publishes `dist`, proxies `/api/geocode` to a Census geocoder function, and sends client routes to `index.html`.

## Stack

Vite + React + TypeScript. No accounts.
