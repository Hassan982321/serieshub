'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { tmdb, type TmdbGenre, type TmdbTitle, type TmdbResponse } from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";

function BrowseContent() {
  const params = useSearchParams();
  const type = params.get("type") === "movie" ? "movie" : "tv";
  const genre = params.get("genre") || "";
  const [genres, setGenres] = useState<TmdbGenre[]>([]);
  const [items, setItems] = useState<TmdbTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const requestKeyRef = useRef("");

  useEffect(() => {
    let live = true;
    tmdb<{ genres: TmdbGenre[] }>(`genre/${type}/list`, { language: "en-US" })
      .then(data => { if (live) setGenres(data.genres || []); })
      .catch(e => { if (live) setError(e instanceof Error ? e.message : "Unable to load genres."); });
    return () => { live = false; };
  }, [type]);

  const loadPage = useCallback(async (pageNumber: number, replace = false) => {
    const key = `${type}:${genre}`;
    if (loadingRef.current || (!replace && !hasMoreRef.current)) return;
    loadingRef.current = true;
    setLoading(true);
    setError("");
    try {
      const data = await tmdb<TmdbResponse<TmdbTitle>>(`discover/${type}`, {
        language: "en-US",
        sort_by: "popularity.desc",
        include_adult: "false",
        page: pageNumber,
        with_genres: genre || undefined
      });
      if (requestKeyRef.current !== key) return;
      setItems(current => replace ? data.results : [...current, ...data.results]);
      setPage(data.page);
      setTotalPages(Math.min(data.total_pages || 1, 500));
      hasMoreRef.current = data.page < Math.min(data.total_pages || 1, 500);
    } catch (e) {
      if (requestKeyRef.current === key) setError(e instanceof Error ? e.message : "Unable to load titles.");
    } finally {
      if (requestKeyRef.current === key) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, [type, genre]);

  useEffect(() => {
    const key = `${type}:${genre}`;
    requestKeyRef.current = key;
    loadingRef.current = false;
    hasMoreRef.current = true;
    setItems([]);
    setPage(0);
    setTotalPages(1);
    void loadPage(1, true);
  }, [type, genre, loadPage]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting) && !loadingRef.current && hasMoreRef.current) {
        void loadPage(page + 1 || 2);
      }
    }, { rootMargin: "500px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadPage, page, items.length]);

  const active = genres.find(x => String(x.id) === genre);
  return <main className="page-shell">
    <header className="directory-heading">
      <div className="section-kicker">Explore TMDB catalogue</div>
      <h1 className="page-title">{active ? active.name + " " + (type === "tv" ? "TV Shows" : "Movies") : "Browse " + (type === "tv" ? "TV Shows" : "Movies")}</h1>
      <p className="page-description">Discover titles from TMDB. More results load automatically as you scroll.</p>
    </header>
    <nav className="directory-filter-row" aria-label="Choose catalogue">
      <Link href="/browse/?type=tv" aria-current={type === "tv" ? "page" : undefined}>TV Shows</Link>
      <Link href="/browse/?type=movie" aria-current={type === "movie" ? "page" : undefined}>Movies</Link>
    </nav>
    <nav className="directory-filter-row" aria-label="Filter by genre">
      <Link href={`/browse/?type=${type}`} aria-current={!genre ? "page" : undefined}>All genres</Link>
      {genres.map(g => <Link key={g.id} href={`/browse/?type=${type}&genre=${g.id}`} aria-current={genre === String(g.id) ? "page" : undefined}>{g.name}</Link>)}
    </nav>
    <h2 className="directory-results-heading">{items.length ? `Showing ${items.length} titles` : "TMDB catalogue"}</h2>
    {error && <div className="tmdb-warning">{error}</div>}
    {items.length > 0 && <div className="poster-grid">{items.map(item => <TmdbTitleCard key={`${type}-${item.id}`} item={{ ...item, media_type: type }}/>)}</div>}
    {loading && <div className="tmdb-loading"><span className="loading-pulse"/> Loading {page > 0 ? "more" : "titles"}…</div>}
    {!loading && !items.length && !error && <div className="empty-state">No titles found in this category.</div>}
    {!loading && page >= totalPages && items.length > 0 && <p className="catalogue-note">You have reached the end of the available TMDB results.</p>}
    <div ref={sentinelRef} className="browse-scroll-sentinel" aria-hidden="true"/>
  </main>;
}
export default function BrowsePage() {
  return <Suspense fallback={<main className="page-shell"><div className="tmdb-loading">Loading catalogue…</div></main>}><BrowseContent/></Suspense>;
}
