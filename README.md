# SeriesHub

A static-first web-series discovery and editorial ranking website built with Next.js App Router, React, TypeScript and Tailwind CSS. Public content is stored in JSON files. There is no visitor account system and no hosted database.

## Requirements

- Node.js 20.9+ (Node 22 LTS recommended)
- npm
- GitHub account for source control
- Cloudflare account for free Pages hosting
- Optional TMDB API key or read access token for local imports

## Install and run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The public website and `/admin/` interface are available locally.

## Local admin utility

The admin dashboard is a static page, but it cannot write files directly. Start its separate local utility in another terminal:

```bash
npm run admin
```

It binds only to `127.0.0.1` on port `4317`. Then open http://localhost:3000/admin/ and press Connect. Configure TMDB credentials in `.env.local` and restart the utility to enable TMDB search/import.

Supported local utility operations:

- Read and save the allow-listed JSON files under `data/` only.
- Validate JSON before saving.
- Create a timestamped backup in `data/backups/` before overwriting an existing file.
- Export all content as a JSON bundle and import a validated bundle.
- Search TMDB TV results and import selected series as unpublished drafts.

The utility is a trusted local development tool, not a hardened multi-user admin server. Do not expose port 4317 to the internet or run it on a public host. It binds to loopback and only accepts browser requests from the local development origin.

### Editing content

All public content is stored in:

- `data/series.json`
- `data/rankings.json`
- `data/genres.json`
- `data/platforms.json`
- `data/advertisements.json`
- `data/settings.json`

Ranking IDs become routes at `/top-10/{id}/`. Ranking order is the order of slugs in the `series` array. Lists can contain fewer than ten entries while being curated; no list may exceed ten. Rankings are never overwritten by TMDB popularity.

Series must have a unique `slug`, `title`, `genres` array and `published` boolean. Only published series are exported into the generated public pages. A series page route is generated for every published slug at build time.

## Validate and build

```bash
npm run validate
npm run typecheck
npm run lint
npm run build
```

The static website is generated into `out/`. Preview the export with a static server, for example:

```bash
npx serve out
```

## Cloudflare Pages deployment (free)

This project intentionally uses **Next.js static export**, not a Node runtime adapter. This matches Cloudflare's documented Next.js static-site Pages workflow.

1. Create a GitHub repository and push this project.
2. In Cloudflare Dashboard, open **Workers & Pages → Create application → Pages → Connect to Git**.
3. Select your GitHub repository.
4. Set Framework preset to **Next.js (Static HTML Export)**.
5. Set production branch to `main`.
6. Build command: `npx next build`.
7. Build output directory: `out`.
8. Save and deploy. Cloudflare provides a free `*.pages.dev` address.
9. Later, add a custom domain from the Pages project settings if desired.

Each push to the production branch triggers a new build and deployment. Do not configure a Cloudflare Pages Functions backend for this architecture.

### Important static-export constraints

Static export has no runtime Node server. Dynamic routes must be enumerated with `generateStaticParams`. Runtime request-dependent handlers, server actions, filesystem writes, ISR and default Next image optimization are not available. This project pre-generates published series, ranking, genre and platform pages. The admin file writer runs locally, separately from the deployed public site. `next/image` is configured unoptimized so TMDB image URLs can be served directly.

## TMDB

The local admin utility reads `TMDB_API_KEY` or `TMDB_ACCESS_TOKEN` from `.env.local`. Credentials are not prefixed with `NEXT_PUBLIC_` and are never shipped to browser code. Imported metadata is a starting point: verify it, set genres/platforms, and manually add a verified official watch URL before publishing.

TMDB attribution: “This product uses the TMDB API but is not endorsed or certified by TMDB.” Review current TMDB branding and image-use requirements before launch.

## Adsterra

`data/advertisements.json` contains homepage, ranking, detail, between-card and Social Bar placement settings. Ads are disabled by default. Add only the publisher code supplied by your Adsterra account, then enable the relevant placements. Never paste untrusted scripts into the admin JSON. Review Adsterra rules, privacy obligations, cookie/consent requirements and ads.txt instructions for your publisher account before enabling advertising. `public/ads.txt` can be added with the exact seller record Adsterra provides; do not invent one.

## SEO and launch checklist

- Update `siteUrl` in `data/settings.json` to your final `https://...pages.dev` URL after the first deployment, then rebuild and redeploy.
- Review every sample series entry, rating source, platform association and poster/backdrop path.
- Confirm official streaming links manually before adding `watchUrl`.
- Replace the contact-page placeholder with a monitored contact address.
- Review privacy, terms and disclaimer text for your jurisdiction and ad providers.
- Submit `https://YOUR-SITE.pages.dev/sitemap.xml` in Google Search Console and verify the domain/property.
- Verify ownership using the method Google Search Console provides, inspect key URLs, and monitor indexing and Core Web Vitals.
- Add real social links and approved publisher ads only when ready.

## Project map

```text
src/app/                 App Router pages and metadata
src/components/           Shared UI, cards, navigation, ads
src/lib/content/          JSON content accessors
src/lib/tmdb/             TMDB client service
src/types/                TypeScript data contracts
data/                     Editable site content
scripts/admin-server.mjs  Local-only JSON/TMDB utility
scripts/validate-data.mjs Cross-file content validator
public/                   Static assets and headers
```

## Notes

- Sample entries are editorial demonstration content, not a live availability feed.
- Ratings are labelled TMDB unless explicitly sourced otherwise; they are not IMDb ratings.
- Platform labels are discovery hints and may vary by country, date and subscription tier.
- No copyrighted episodes are hosted or embedded by SeriesHub.
