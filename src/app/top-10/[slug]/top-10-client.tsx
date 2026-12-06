'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { tmdb, type TmdbTitle, type TmdbResponse } from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";

const tabs = [
  { slug: "this-week", label: "Trending This Week" },
  { slug: "trending-movies", label: "Trending Movies" },
  { slug: "top-rated-tv", label: "Top Rated TV" },
  { slug: "top-rated-movies", label: "Top Rated Movies" },
  { slug: "popular-tv", label: "Popular TV" }
];

export function Top10Client({ slug }: { slug: string }) {
  const current = tabs.find(tab => tab.slug === slug) || tabs[0];
  const [items, setItems] = useState<TmdbTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const endpoint = slug === "trending-movies" ? "trending/movie/week"
          : slug === "top-rated-tv" ? "tv/top_rated"
          : slug === "top-rated-movies" ? "movie/top_rated"
          : slug === "popular-tv" ? "tv/popular"
          : "trending/all/week";
        const response = await tmdb<TmdbResponse<TmdbTitle>>(endpoint, { language: "en-US", page: 1 });
        if (live) setItems(response.results.filter(item => item.media_type !== "person").slice(0, 10));
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : "Unable to load live TMDB rankings.");
      } finally {
        if (live) setLoading(false);
      }
    }
    void load();
    return () => { live = false; };
  }, [slug]);

  return <main className="page-shell">
    <nav className="detail-breadcrumb"><Link href="/">Home</Link> / Top 10</nav>
    <header className="directory-heading">
      <div className="section-kicker">LIVE TMDB CHARTS</div>
      <h1 className="page-title">{current.label}</h1>
      <p className="page-description">Live rankings from TMDB. These positions are based on TMDB trending, popularity or user-rating data—not manually entered SeriesHub lists.</p>
    </header>
    <nav className="directory-filter-row top10-tabs" aria-label="Choose a live chart">
      {tabs.map(tab => <Link key={tab.slug} href={`/top-10/${tab.slug}/`} aria-current={current.slug === tab.slug ? "page" : undefined}>{tab.label}</Link>)}
    </nav>
    {error && <div className="tmdb-warning">{error}</div>}
    {loading ? <div className="tmdb-loading"><span className="loading-pulse"/> Loading live TMDB chart…</div> :
      <><div className="ranking-list">{items.map((item, index) => <div className="ranking-item" key={item.id}>
        <div className="ranking-position">{String(index + 1).padStart(2, "0")}</div>
        <div className="ranking-poster"><TmdbTitleCard item={item}/></div>
        <div className="ranking-live-meta"><strong>{item.name || item.title || "Untitled"}</strong><p>{item.media_type === "movie" ? "Movie" : item.media_type === "tv" ? "TV series" : item.name ? "TV series" : "Movie"} · TMDB score {item.vote_average ? item.vote_average.toFixed(1) : "NR"}</p></div>
      </div>)}</div>{!items.length && !error && <div className="empty-state">No titles returned by TMDB for this chart.</div>}</>}
    <p className="catalogue-note">Rankings refresh from TMDB when this page loads. TMDB scores are not IMDb scores.</p>
  </main>;
}
