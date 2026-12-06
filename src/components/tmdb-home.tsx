'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Info, Star, ChevronRight } from "lucide-react";
import { posterOf, scoreOf, titleOf, yearOfTmdb, tmdb, type TmdbTitle, type TmdbResponse } from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";

type Row = { title: string; items: TmdbTitle[]; href?: string };
export function TmdbHome() {
  const [hero, setHero] = useState<TmdbTitle | null>(null);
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
        const featured = trending.results.find(x => x.backdrop_path && x.overview) || trending.results[0] || null;
        setHero(featured);
        setRows([
          { title: "Trending This Week", items: trending.results, href: "/search/" },
          { title: "Popular TV Shows", items: popular.results },
          { title: "Top Rated Series", items: topRated.results },
          { title: "Trending Movies", items: movies.results },
          { title: "On Air Now", items: airing.results }
        ]);
      } catch (e) { if (live) setError(e instanceof Error ? e.message : "Could not load TMDB data."); }
      finally { if (live) setBusy(false); }
    }
    void load();
    return () => { live = false; };
  }, []);
  if (busy) return <main className="page-shell"><div className="tmdb-loading"><span className="loading-pulse"/> Loading trending entertainment from TMDB…</div></main>;
  if (error && !hero && !rows.length) return <main className="page-shell"><div className="empty-state"><h2>Could not load SeriesHub</h2><p>{error}</p><p>Check that TMDB_READ_ACCESS_TOKEN is configured in Cloudflare Pages.</p></div></main>;
  const kind = hero?.name || hero?.first_air_date ? "tv" : "movie";
  return <>
    {hero && <section className="home-hero tmdb-hero" style={{ backgroundImage: hero.backdrop_path ? `linear-gradient(90deg,#08090d 0%,rgba(8,9,13,.82) 38%,rgba(8,9,13,.15) 100%),linear-gradient(0deg,#08090d,transparent 48%),url("${posterOf(hero.backdrop_path,"w1280")}")` : undefined }}>
      <div className="home-hero-content"><div className="eyebrow"> <span className="live-dot"/> Trending on TMDB this week</div><h1>{titleOf(hero)}</h1><p>{hero.overview}</p><div className="hero-meta"><span className="rating"><Star size={14} fill="currentColor"/> {scoreOf(hero)} <small>TMDB</small></span><span>{yearOfTmdb(hero)}</span><span>{kind === "tv" ? "TV Series" : "Movie"}</span></div><div className="home-hero-actions"><Link className="primary-btn" href={`/details/?type=${kind}&id=${hero.id}`}><Info size={17}/> Explore title</Link><Link className="secondary-btn" href="/search/"><Play size={16}/> Discover more</Link></div></div>
    </section>}
    <main className="page-shell">
      {error && <p className="tmdb-warning">{error}</p>}
      {rows.map(row => <section className="content-section" key={row.title}><div className="section-heading"><h2>{row.title}</h2>{row.href && <Link className="view-all" href={row.href}>Explore <ChevronRight size={15}/></Link>}</div><div className="poster-rail">{row.items.slice(0,20).map((item,index)=><TmdbTitleCard key={item.id} item={item} rank={row.title==="Trending This Week"?index+1:undefined}/>)}</div></section>)}
      <p className="catalogue-note">Entertainment metadata and artwork supplied by TMDB. Ratings displayed here are TMDB user scores, not IMDb ratings.</p>
    </main>
  </>;
}
