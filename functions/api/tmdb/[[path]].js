const ALLOWED_PREFIXES = ["trending/", "tv/", "movie/", "search/", "discover/", "genre/", "watch/providers", "configuration"];

export async function onRequest({ request, env }) {
  const token = env.TMDB_READ_ACCESS_TOKEN;
  if (!token) return Response.json({ error: "TMDB is not configured. Add TMDB_READ_ACCESS_TOKEN in Cloudflare Pages environment variables." }, { status: 503 });

  const incoming = new URL(request.url);
  const path = incoming.pathname.replace(/^\/api\/tmdb\/?/, "");
  if (!path || path.split("/").some((part) => !part || part === "." || part === "..") ||
      !ALLOWED_PREFIXES.some((prefix) => path.startsWith(prefix))) {
    return Response.json({ error: "TMDB endpoint is not allowed." }, { status: 400 });
  }

  const target = new URL("https://api.themoviedb.org/3/" + path);
  for (const [key, value] of incoming.searchParams) target.searchParams.set(key, value);

  try {
    const upstream = await fetch(target, {
      headers: { Authorization: "Bearer " + token, Accept: "application/json" },
      cf: { cacheTtl: 300, cacheEverything: true }
    });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": upstream.ok ? "public, max-age=300, s-maxage=300" : "no-store",
        "x-content-type-options": "nosniff"
      }
    });
  } catch {
    return Response.json({ error: "TMDB is temporarily unavailable." }, { status: 502 });
  }
}
