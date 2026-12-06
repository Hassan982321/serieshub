# Content publishing workflow

1. Run `npm run admin` and `npm run dev` in separate terminals.
2. Open the local SeriesHub content studio and connect to the local utility.
3. Add or edit series manually using verified sources.
4. Review the title, synopsis, genres, country, cast, rating source, season count, artwork source and platform associations.
5. Use a poster or backdrop only when it is the correct artwork and its source permits your intended use. Record the source and licence/permission notes in your content records or artwork source log.
6. Add an official trailer URL only after confirming that it belongs to the selected series.
7. Add an official watch URL only after confirming the destination and regional availability. Never link to unofficial episode piracy sites.
8. Set `published: true` only after the entry has been reviewed.
9. Edit `rankings.json` independently. Label hand-curated lists as SeriesHub editorial selections; do not describe them as official platform or live popularity charts. Lists can contain up to 50 entries.
10. Save, then run `npm run validate`, `npm run typecheck`, `npm run lint` and `npm run build`.
11. Commit and push to GitHub. Cloudflare Pages builds and publishes the updated static site.

Changing JSON alone does not update the deployed website. A new static build and deployment are required.

## Existing catalogue intake

The JSON catalogue currently includes 244 entries. Ten are published starter profiles; 234 are unpublished title-intake drafts drawn from official browse/catalogue pages. These drafts intentionally have no invented synopsis, rating, season count, poster, trailer or platform/watch association. Use the source URL and catalogue note stored on each record to research the individual title, then complete and review the remaining fields in SeriesHub Studio before publishing.

## Data integrity

- Never invent ratings, release dates, cast, creators, episode counts, trailers, posters or platform availability.
- Leave unavailable facts blank or mark them as unverified.
- Record ranking update dates and the editorial source.
- Availability can vary by country and over time; include a region when known.
