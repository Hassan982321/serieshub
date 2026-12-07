# SeriesHub — Cloudflare Pages deployment

SeriesHub is a static-exported Next.js client website with one Cloudflare Pages Function that securely proxies TMDB API requests. There is **no admin dashboard, database, or visitor account system**.

## Cloudflare Pages settings

| Setting | Value |
|---|---|
| Provider | Cloudflare Pages Free |
| Framework preset | Next.js (Static HTML Export) |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `out` |

## Add the TMDB token securely

1. Open Cloudflare Dashboard → **Workers & Pages** → your SeriesHub Pages project.
2. Open **Settings → Variables and Secrets**.
3. Add a secret named `TMDB_READ_ACCESS_TOKEN`.
4. Paste your TMDB Read Access Token as the secret value and save.
5. Trigger a new deployment.

Do not use a `NEXT_PUBLIC_` variable for the token. The token must never be committed to GitHub or placed in browser JavaScript. The `functions/api/tmdb/[[path]].js` Pages Function adds the authorization header and caches successful GET responses for five minutes.

## Local development / preview

Next's standalone `npm run dev` does not execute Cloudflare Pages Functions. To test the complete TMDB integration locally:

1. Create a local file named `.dev.vars` in the project root (it is gitignored).
2. Add `TMDB_READ_ACCESS_TOKEN=your_new_token` to that file.
3. Run:

```powershell
npm install
npm run build
npx wrangler pages dev out
```

Open the local URL printed by Wrangler. Never commit `.dev.vars`.

## TMDB attribution

SeriesHub uses the TMDB API for movie and TV metadata, ratings, artwork, genres, cast and videos. Display the required TMDB attribution/logo and review TMDB's current API terms and commercial-use requirements before enabling advertisements. TMDB ratings are not IMDb ratings. SeriesHub is not endorsed or certified by TMDB.

## Adsterra

Ad placements remain separate from TMDB. Only enable Adsterra after checking its publisher policies, privacy/consent obligations and ads.txt requirements. Do not put private credentials in ad snippets or static files.
