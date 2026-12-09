'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Info, Star, ChevronRight, ChevronLeft } from "lucide-react";
import { mediaTypeOf, posterOf, scoreOf, titleOf, yearOfTmdb, tmdb, type TmdbTitle, type TmdbResponse } from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";
import { Adsterra, AdsterraSidebar } from "@/components/adsterra";

type Row = { title: string; items: TmdbTitle[]; href?: string };
export function TmdbHome() {
  const [slides, setSlides] = useState<TmdbTitle[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const [trending, popular, topRated, movies, airing] = await Promise.all([
          tmdb<TmdbResponse<TmdbTitle>>("trending/tv/week", { language: "en-US", page: 1 }),
          tmdb<TmdbResponse<TmdbTitle>>("tv/popular", { language: "en-US", page: 1 }),
          tmdb<TmdbResponse<TmdbTitle>>("tv/top_rated", { language: "en-US", page: 1 }),
          tmdb<TmdbResponse<TmdbTitle>>("trending/movie/week", { language: "en-US", page: 1 }),
          tmdb<TmdbResponse<TmdbTitle>>("tv/on_the_air", { language: "en-US", page: 1 })
        ]);
        if (!live) return;
        const featured = trending.results.filter(x => x.backdrop_path && x.overview).slice(0, 8);
        setSlides(featured.length ? featured : trending.results.slice(0, 8));
        setRows([
          { title: "Trending This Week", items: trending.results, href: "/top-10/this-week/" },
          { title: "Popular TV Shows", items: popular.results, href: "/browse/?type=tv" },
          { title: "Top Rated Series", items: topRated.results, href: "/top-10/top-rated-tv/" },
          { title: "Trending Movies", items: movies.results, href: "/top-10/trending-movies/" },
          { title: "On Air Now", items: airing.results, href: "/browse/?type=tv" }
        ]);
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : "Could not load TMDB data.");
      } finally {
        if (live) setBusy(false);
      }
    }
    void load();
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setActiveSlide(current => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (busy) return <><div className="ad-horizontal-wrap home-top-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div><section className="home-hero tmdb-hero home-hero-placeholder" aria-label="Loading featured TV shows and movies"><div className="home-hero-content"><div className="eyebrow">SERIESHUB DISCOVERY</div><h1>Discover Trending TV Shows &amp; Movies</h1><p>Loading trending entertainment from TMDB…</p></div></section></>;
  if (error && !slides.length && !rows.length) return <main className="page-shell"><div className="empty-state"><h2>Could not load SeriesHub</h2><p>{error}</p><p>Check that TMDB_READ_ACCESS_TOKEN is configured in your local .dev.vars file.</p></div></main>;

  const hero = slides[activeSlide] || null;
  const kind = hero ? mediaTypeOf(hero) : "tv";
  const moveSlide = (direction: number) => setActiveSlide(current => (current + direction + slides.length) % slides.length);

  return <>
    <div className="ad-horizontal-wrap home-top-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>
    {hero && <section className="home-hero tmdb-hero" style={{ backgroundImage: hero.backdrop_path ? `linear-gradient(90deg,#08090d 0%,rgba(8,9,13,.82) 38%,rgba(8,9,13,.15) 100%),linear-gradient(0deg,#08090d,transparent 48%),url("${posterOf(hero.backdrop_path,"w1280")}")` : undefined }}>
      <div className="home-hero-content" key={hero.id}>
        <div className="eyebrow"><span className="live-dot"/> Trending on TMDB this week</div>
        <h1>Discover Trending TV Shows &amp; Movies</h1><h2 className="tmdb-featured-title">{titleOf(hero)}</h2>
        <p>{hero.overview || "Discover trending entertainment on SeriesHub."}</p>
        <div className="hero-meta"><span className="rating"><Star size={14} fill="currentColor"/> {scoreOf(hero)} <small>TMDB</small></span><span>{yearOfTmdb(hero)}</span><span>{kind === "tv" ? "TV Series" : "Movie"}</span></div>
        <div className="home-hero-actions"><Link className="primary-btn" href={`/details/?type=${kind}&id=${hero.id}`}><Info size={17}/> Explore title</Link><Link className="secondary-btn" href="/search/"><Play size={16}/> Discover more</Link></div>
      </div>
      {slides.length > 1 && <div className="home-hero-controls" aria-label="Featured titles carousel">
        <button className="hero-arrow" type="button" aria-label="Previous featured title" onClick={() => moveSlide(-1)}><ChevronLeft size={19}/></button>
        <span className="hero-slide-count"><strong>{String(activeSlide + 1).padStart(2, "0")}</strong><span>/</span>{String(slides.length).padStart(2, "0")}</span>
        <div className="home-hero-dots" role="group" aria-label="Choose featured title">{slides.map((slide,index)=><button type="button" key={slide.id} aria-label={`Show featured title ${index + 1}`} aria-current={index === activeSlide ? "true" : undefined} className={index === activeSlide ? "active" : ""} onClick={() => setActiveSlide(index)}/>)}</div>
        <button className="hero-arrow" type="button" aria-label="Next featured title" onClick={() => moveSlide(1)}><ChevronRight size={19}/></button>
      </div>}
    </section>}
    <main className="page-shell home-content-layout">
      <div className="home-content-main">
        <div className="ad-horizontal-wrap home-hero-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>
        {error && <p className="tmdb-warning">{error}</p>}
        {rows.map((row, index) => <div key={row.title}><section className="content-section"><div className="section-heading"><h2>{row.title}</h2>{row.href && <Link className="view-all" href={row.href}>Explore <ChevronRight size={15}/></Link>}</div><div className="poster-rail">{row.items.slice(0,20).map((item,itemIndex)=><TmdbTitleCard key={item.id} item={item} rank={row.title === "Trending This Week" ? itemIndex + 1 : undefined}/>)}</div></section>{index < rows.length - 1 && <div className="ad-horizontal-wrap home-category-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>}</div>)}
        <p className="catalogue-note">Entertainment metadata and artwork supplied by TMDB. Ratings displayed here are TMDB user scores, not IMDb ratings.</p>
      </div>
      <aside className="home-side-ad"><span className="ad-label">Advertisement</span><AdsterraSidebar /></aside>
    </main>
  </>;
}
