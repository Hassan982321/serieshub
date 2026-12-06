# Cloudflare Pages quick deployment

| Setting | Value |
|---|---|
| Provider | Cloudflare Pages |
| Framework preset | Next.js (Static HTML Export) |
| Production branch | `main` |
| Build command | `npx next build` |
| Build output directory | `out` |
| Runtime database | None |
| Custom domain | Optional, later |

The site uses `output: 'export'` and does not require the Cloudflare Next.js Workers adapter. Read the Cloudflare Pages static Next.js guide and the Next.js static export guide before changing this deployment architecture.
