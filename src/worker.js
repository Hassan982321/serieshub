
const ALLOWED_PREFIXES = [
    "trending/",
    "tv/",
    "movie/",
    "search/",
    "discover/",
    "genre/",
    "watch/providers",
    "configuration"
  ];
  
  export default {
    async fetch(request, env) {
      const url = new URL(request.url);
  
      if (url.pathname.startsWith("/api/tmdb/")) {
        const token = env.TMDB_READ_ACCESS_TOKEN;
  
        if (!token) {
          return Response.json(
            { error: "TMDB token is not configured." },
            { status: 503 }
          );
        }
  
        const path = url.pathname.replace(/^\/api\/tmdb\/?/, "");
  
        if (
          !path ||
          path.split("/").some(p => !p || p === "." || p === "..") ||
          !ALLOWED_PREFIXES.some(prefix => path.startsWith(prefix))
        ) {
          return Response.json(
            { error: "TMDB endpoint is not allowed." },
            { status: 400 }
          );
        }
  
        const target = new URL(
          "https://api.themoviedb.org/3/" + path
        );
  
        url.searchParams.forEach((value, key) => {
          target.searchParams.set(key, value);
        });
  
        try {
          const response = await fetch(target, {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json"
            }
          });
  
          return new Response(response.body, {
            status: response.status,
            headers: {
              "content-type": "application/json; charset=utf-8",
              "cache-control": response.ok
                ? "public, max-age=300"
                : "no-store"
            }
          });
        } catch {
          return Response.json(
            { error: "TMDB is temporarily unavailable." },
            { status: 502 }
          );
        }
      }
  
      return env.ASSETS.fetch(request);
    }
  };
  