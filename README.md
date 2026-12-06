# SeriesHub

A static-first series discovery and editorial ranking website built with Next.js App Router, React, TypeScript and Tailwind CSS. Public content is stored in JSON files; there is no visitor account system or hosted database.

## Requirements

- Node.js 20.9+ (Node 22 LTS recommended)
- npm
- GitHub account
- Cloudflare account for Pages hosting

## Install and run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Local content studio

SeriesHub content is managed locally. Start the local file utility in a second terminal:

```bash
npm run admin
```

Open http://127.0.0.1:4317. The utility binds to loopback only; never expose port 4317 to the public internet.

The local studio can read, validate, save, back up, export and import the JSON content files. Changes are written to your local project. Run a new build and push the updated files to GitHub to publish them.

## Catalogue status

The current intake catalogue contains 244 records: 10 existing published entries and 234 draft title records collected from official Netflix, HBO Max, Prime Video and Apple TV catalogue pages. Drafts are intentionally unpublished until an editor adds a proper synopsis, genre, verified release details, licensed artwork, official trailer and region-specific watch availability. The catalogue source note and source page are stored with each draft. These are title-intake records, not 234 fully researched show profiles.

## Content files

- `data/series.json` — series metadata, draft title intake, artwork source/licensing notes, trailers and watch links
- `data/rankings.json` — editorial rankings (up to 50 titles per list)
- `data/genres.json` — genre directory
- `data/platforms.json` — streaming platform directory
- `data/advertisements.json` — Adsterra placement configuration
- `data/settings.json` — site identity and SEO settings

Use only verified facts. Do not invent ratings, credits, trailers, images or regional platform availability. Record artwork source and licensing notes when adding images. Keep records unpublished until their details and artwork are individually reviewed. Rankings curated by the team must be labelled as SeriesHub editorial selections, not official platform charts.

## Validate and build

```bash
npm run validate
npm run typecheck
npm run lint
npm run build
```

The static website is generated into `out/`. Preview it locally with a static server, for example:

```bash
npx serve out
```

## Cloudflare Pages Free deployment

This project intentionally uses **Next.js static export** and does not require a Node runtime adapter.

1. Push the project to GitHub.
2. In Cloudflare Dashboard, open **Workers & Pages → Create application → Pages → Connect to Git**.
3. Select this repository and production branch `main`.
4. Framework preset: **Next.js (Static HTML Export)**.
5. Build command: `npx next build`.
6. Build output directory: `out`.
7. Save and deploy. Cloudflare provides a free `*.pages.dev` address.
8. Add a custom domain later from the Pages project settings if desired.

Every push to the production branch triggers a deployment. The local content studio is not deployed and cannot edit the published site directly; content changes require a new static build and deployment.

### Static-export constraints

Static export has no runtime Node server. Dynamic routes must be generated with `generateStaticParams`. Runtime request-dependent handlers, server actions, filesystem writes and ISR are not available on the exported site. The project pre-generates published series, ranking, genre and platform pages. Next Image is configured with `unoptimized: true` for static hosting.

## Adsterra

Ad placements are configured in `data/advertisements.json` and are disabled by default. Paste only the exact publisher code supplied by your Adsterra account and enable placements after reviewing Adsterra's publisher rules, privacy and consent obligations, and ads.txt requirements.

Ad code is public browser code when deployed; never put passwords, API secrets or private account credentials in an ad snippet or static JSON. Do not invent an ads.txt seller record: use the exact record supplied by Adsterra. Check the current Cloudflare Pages terms and Adsterra policies before monetizing.

## SEO and launch checklist

- Set `siteUrl` in `data/settings.json` to the final HTTPS Pages URL.
- Review all series details, ratings and sources before publishing.
- Confirm every poster/backdrop is the correct title's artwork and that its use is permitted.
- Confirm official trailers and regional watch links.
- Replace placeholder contact details and review privacy, terms and disclaimer pages.
- Submit `/sitemap.xml` in Google Search Console.

## Project map

```text
src/app/                 App Router pages and metadata
src/components/          Shared UI, cards, navigation and ads
src/lib/content/         JSON content accessors
src/types/               TypeScript data contracts
data/                    Editable site content
admin/                   Local content studio interface
scripts/admin-server.mjs Local-only JSON utility
scripts/validate-data.mjs Cross-file content validator
public/                  Static assets and headers
```

## Notes

- Sample entries are editorial catalogue content, not a live availability feed.
- Ratings must identify their source.
- Platform availability can vary by country, date and subscription tier.
- SeriesHub does not host copyrighted episodes.
