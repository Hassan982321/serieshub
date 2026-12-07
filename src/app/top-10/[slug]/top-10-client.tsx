'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { tmdb, type TmdbTitle, type TmdbResponse } from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";

const tabs = [
  { slug: "best-web-series", label: "Best Web Series" },
  { slug: "action-series", label: "Action Series" },
  { slug: "horror-movies", label: "Horror Movies" },
  { slug: "horror-series", label: "Horror Series" },
  { slug: "bold-web-series", label: "Mature Web Series" },
  { slug: "this-week", label: "Trending This Week" },
  { slug: "trending-movies", label: "Trending Movies" },
  { slug: "top-rated-tv", label: "Top Rated TV" },
  { slug: "top-rated-movies", label: "Top Rated Movies" },
  { slug: "popular-tv", label: "Popular TV" }
];

export function Top10Client({ slug, count = 10 }: { slug: string; count?: number }) {
  const current = tabs.find(tab => tab.slug === slug) || ({ slug, label: ({ "top-series": "Top Series", "top-web-series": "Top Web Series", "top-movies": "Top Movies", "action-series": "Action Series" } as Record<string, string>)[slug] || "Trending This Week" });
  const [items, setItems] = useState<TmdbTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        let endpoint = "trending/all/week";
        let params: Record<string, string | number | undefined> = { language: "en-US", page: 1 };
        if (slug === "best-web-series") endpoint = "tv/top_rated";
        else if (slug === "action-series") { endpoint = "discover/tv"; params = { ...params, with_genres: 10759, sort_by: "vote_average.desc", "vote_count.gte": 100 }; }
        else if (slug === "top-series") endpoint = "tv/top_rated";
        else if (slug === "top-web-series") endpoint = "tv/top_rated";
        else if (slug === "top-movies") endpoint = "movie/top_rated";
        else if (slug === "horror-movies") {
          endpoint = "discover/movie";
          params = { ...params, with_genres: 27, sort_by: "vote_average.desc", "vote_count.gte": 200, include_adult: "false" };
        } else if (slug === "horror-series") {
          endpoint = "search/tv";
          params = { ...params, query: "horror" };
        } else if (slug === "bold-web-series") {
          endpoint = "discover/tv";
          params = { ...params, certification_country: "US", certification: "TV-MA", sort_by: "vote_average.desc", "vote_count.gte": 200 };
        } else if (slug === "trending-movies") endpoint = "trending/movie/week";
        else if (slug === "top-rated-tv") endpoint = "tv/top_rated";
        else if (slug === "top-rated-movies") endpoint = "movie/top_rated";
        else if (slug === "popular-tv") endpoint = "tv/popular";
        const pageCount = Math.ceil(count / 20);
        const responses = await Promise.all(
          Array.from({ length: pageCount }, (_, index) =>
            tmdb<TmdbResponse<TmdbTitle>>(endpoint, { ...params, page: index + 1 })
          )
        );
        const results = responses.flatMap(response => response.results).filter(item => item.media_type !== "person");
        if (live) setItems(results.slice(0, count));
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : "Unable to load live TMDB rankings.");
      } finally {
        if (live) setLoading(false);
      }
    }
    void load();
    return () => { live = false; };
  }, [slug, count]);

  return <main className="page-shell">
    <nav className="detail-breadcrumb"><Link href="/">Home</Link> / Top {count}</nav>
    <header className="directory-heading">
      <div className="section-kicker">SERIESHUB DISCOVERY CHARTS</div>
      <h1 className="page-title">Top {count}: {current.label}</h1>
      <p className="page-description">
        {slug === "horror-movies" ? "Horror films selected from TMDB's horror catalogue and audience-vote data."
          : slug === "horror-series" ? "Horror-related television search results from TMDB. Check each title's genres and details."
          : slug === "bold-web-series" ? "Mature-rated television for adult audiences. Check local age ratings and content guidance."
          : slug === "best-web-series" || slug === "top-series" || slug === "top-web-series" ? "Highly rated television series, ordered using TMDB audience-rating data."
          : slug === "action-series" ? "Action and adventure television series discovered using TMDB genre and audience-vote data."
          : slug === "top-movies" ? "Highly rated movies, ordered using TMDB audience-rating data."
          : "Explore live entertainment rankings and discover what to watch next."}
      </p>
    </header>
    <nav className="directory-filter-row top10-tabs" aria-label="Choose a discovery chart">
      {tabs.map(tab => <Link key={tab.slug} href={`/top/${count}/${tab.slug}/`} aria-current={current.slug === tab.slug ? "page" : undefined}>{tab.label}</Link>)}
    </nav>
    <nav className="directory-filter-row top10-tabs" aria-label="Choose ranking size">
      {[5, 10, 15, 20, 25, 50].map(size => <Link key={size} href={`/top/${size}/${slug}/`} aria-current={count === size ? "page" : undefined}>Top {size}</Link>)}
    </nav>
    {error && <div className="tmdb-warning">{error}</div>}
    {loading ? <div className="tmdb-loading"><span className="loading-pulse"/> Loading titles from TMDB…</div> :
      <><div className="ranking-list">{items.map((item, index) => <div className="ranking-item" key={item.id}>
        <div className="ranking-position">{String(index + 1).padStart(2, "0")}</div>
        <div className="ranking-poster"><TmdbTitleCard item={item}/></div>
        <div className="ranking-live-meta"><strong>{item.name || item.title || "Untitled"}</strong><p>{item.media_type === "movie" ? "Movie" : item.media_type === "tv" ? "TV series" : item.name ? "TV series" : "Movie"} · TMDB score {item.vote_average ? item.vote_average.toFixed(1) : "NR"}</p></div>
      </div>)}</div>{!items.length && !error && <div className="empty-state">No titles returned by TMDB for this chart.</div>}</>}
    <p className="catalogue-note">Rankings and audience scores are supplied by TMDB and may change. TMDB scores are not IMDb scores.</p>
  </main>;
}
