# Content publishing workflow

1. Run `npm run admin` and `npm run dev` in separate terminals.
2. Open `/admin/` and connect to the local utility.
3. Add a series manually or search/import it from TMDB. TMDB imports are drafts.
4. Review title, synopsis, genres, country, cast, rating source, season count and platform.
5. Add `watchUrl` only after manually confirming the official streaming destination. Never use unofficial episode sites.
6. Set `published: true` when the entry is reviewed.
7. Edit `rankings.json` independently. Keep the order you want; the first slug is rank 01. Use no more than ten positions.
8. Save, then run `npm run validate`, `npm run typecheck` and `npm run build`.
9. Commit and push to GitHub. Cloudflare Pages builds and publishes the updated static site.

Changing JSON alone does not change the already deployed website. A new static build and deployment are required.
