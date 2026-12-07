# SeriesHub

A cinematic, responsive movie and TV discovery website built with Next.js, React and TypeScript. The public catalogue is fetched live from TMDB; there is no admin dashboard, manual publishing workflow, visitor login or database.

## Features

- Live weekly trending TV and movies on the homepage
- Popular and top-rated TV sections
- TMDB-powered movie/TV search
- Browse by live TMDB genres
- Title details: synopsis, artwork, rating, release date, seasons, episodes, cast, production and trailers
- Similar-title recommendations
- Five-minute edge caching through a Cloudflare Pages Function
- Responsive dark streaming-service-inspired interface

## Stack

- Next.js 15 static export
- React 19 and TypeScript
- Cloudflare Pages Free + Pages Functions
- TMDB API v3
- Adsterra placements (optional)

## Run locally

Install dependencies:

```powershell
npm install
```

The full TMDB integration needs the Cloudflare Pages Function. Create a root-level `.dev.vars` file (never commit it) containing:

```dotenv
TMDB_READ_ACCESS_TOKEN=your_new_tmdb_read_access_token
```

Then build and run through Wrangler:

```powershell
npm run build
npx wrangler pages dev out
```

Open the local URL printed by Wrangler. `npm run dev` runs Next.js without the Pages Function, so TMDB requests will not be available in that mode.

## Deploy to Cloudflare Pages Free

- Framework preset: **Next.js (Static HTML Export)**
- Build command: `npm run build`
- Build output directory: `out`
- Production branch: `main`

After connecting the GitHub repository, add `TMDB_READ_ACCESS_TOKEN` as a **Secret** in Cloudflare Pages → Settings → Variables and Secrets, then redeploy.

The API token is used only by `functions/api/tmdb/[[path]].js`; it is not sent to the browser. The function only allows the TMDB endpoints needed by the website and caches successful responses for five minutes.

## TMDB and ratings

TMDB supplies the metadata, posters, backdrops, genres, cast, trailers and scores. Scores are labelled **TMDB**, not IMDb. Add the required TMDB attribution and verify current TMDB API terms and commercial-use requirements before monetizing the site with advertisements. SeriesHub is not endorsed or certified by TMDB.

## Project map

- `src/app/` — public pages
- `src/components/` — shared UI and TMDB title cards
- `src/lib/tmdb.ts` — browser-side TMDB data types and API helper
- `functions/api/tmdb/[[path]].js` — secure Cloudflare Pages API proxy
- `data/advertisements.json` — optional Adsterra configuration
- `public/` — static assets

SeriesHub provides discovery information and does not host copyrighted episodes.
