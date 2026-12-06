'use client';
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Star, ExternalLink, Play } from "lucide-react";
import { posterOf, scoreOf, titleOf, yearOfTmdb, tmdb, type TmdbTitle } from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";

function DetailsContent() {
  const params = useSearchParams();
  const type = params.get("type") === "movie" ? "movie" : "tv";
  const id = params.get("id");
  const [item,setItem] = useState<TmdbTitle|null>(null);
  const [similar,setSimilar] = useState<TmdbTitle[]>([]);
  const [trailer,setTrailer] = useState("");
  const [error,setError] = useState("");
  useEffect(() => {
    if (!id || !/^\d+$/.test(id)) { setError("A valid title ID is required."); return; }
    let live = true;
    async function load() {
      try {
        const detail = await tmdb<TmdbTitle>(`${type}/${id}`, { append_to_response: "credits,videos,recommendations,similar", language: "en-US" });
        if (!live) return;
        setItem(detail);
        const video = detail.videos?.results?.find(v => v.site === "YouTube" && v.type === "Trailer") || detail.videos?.results?.find(v => v.site === "YouTube");
        if (video) setTrailer(`https://www.youtube-nocookie.com/embed/${video.key}`);
        setSimilar((detail.recommendations?.results || detail.similar?.results || []).slice(0,10));
      } catch(e) { if(live) setError(e instanceof Error ? e.message : "Unable to load this title."); }
    }
    void load(); return () => { live = false; };
  },[id,type]);
  if (error) return <main className="page-shell"><div className="empty-state"><h1>Title unavailable</h1><p>{error}</p><Link className="primary-btn" href="/">Back to SeriesHub</Link></div></main>;
  if (!item) return <main className="page-shell"><div className="tmdb-loading">Loading title details…</div></main>;
  const title = titleOf(item);
  const release = item.first_air_date || item.release_date;
  const genres = item.genres?.map(g=>g.name) || [];
  const cast = item.credits?.cast?.slice(0,12) || [];
  return <>
    <section className="detail-hero tmdb-detail-hero" style={{backgroundImage:item.backdrop_path?`url("${posterOf(item.backdrop_path,"w1280")}")`:undefined}}>
      <div className="detail-shade"/><div className="detail-content">
        {item.poster_path ? <img className="detail-poster" src={posterOf(item.poster_path)} alt={title+" poster"}/> : <div className="detail-poster tmdb-poster-fallback"/>}
        <div className="detail-copy"><nav className="detail-breadcrumb"><Link href="/">Home</Link> / {type==="tv"?"TV Series":"Movies"}</nav><div className="eyebrow">SeriesHub title guide</div><h1>{title}</h1>{item.tagline&&<em>{item.tagline}</em>}<div className="detail-meta"><span>{yearOfTmdb(item)||"Year unknown"}</span><span className="rating"><Star size={14} fill="currentColor"/> {scoreOf(item)} TMDB</span><span>{genres.join(" · ")}</span></div><p>{item.overview||"No synopsis is available yet."}</p>{trailer&&<a className="primary-btn detail-trailer-btn" href={trailer.replace("embed/","watch?v=")} target="_blank" rel="noreferrer"><Play size={16} fill="currentColor"/> Watch official trailer</a>}</div>
      </div>
    </section>
    <main className="detail-body"><h2 className="subheading">Title information</h2><div className="info-grid"><div className="info-box"><span>Type</span><strong>{type==="tv"?"TV Series":"Movie"}</strong></div><div className="info-box"><span>Release date</span><strong>{release||"Not available"}</strong></div>{type==="tv"&&<><div className="info-box"><span>Seasons</span><strong>{item.number_of_seasons??"Not available"}</strong></div><div className="info-box"><span>Episodes</span><strong>{item.number_of_episodes??"Not available"}</strong></div></>}<div className="info-box"><span>Status</span><strong>{item.status||"Not available"}</strong></div><div className="info-box"><span>Average episode length</span><strong>{item.episode_run_time?.length?item.episode_run_time.join(", ")+" min":"Not available"}</strong></div><div className="info-box"><span>Production</span><strong>{item.production_companies?.map(x=>x.name).join(", ")||"Not available"}</strong></div><div className="info-box"><span>Networks</span><strong>{item.networks?.map(x=>x.name).join(", ")||"Not available"}</strong></div></div>
    {cast.length>0&&<><h2 className="subheading">Cast & characters</h2><div className="cast-grid">{cast.map(person=><div className="cast-card" key={person.id}>{person.profile_path?<img src={posterOf(person.profile_path,"w185")} alt={person.name}/>:<div style={{aspectRatio:"3/4",background:"#292929"}}/>}<div><strong>{person.name}</strong><span>{person.character||"Cast member"}</span></div></div>)}</div></>}
    {trailer&&<><h2 className="subheading">Trailer</h2><div className="tmdb-video"><iframe src={trailer} title={title+" trailer"} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy"/></div></>}
    {similar.length>0&&<section className="content-section"><div className="section-heading"><h2>More like this</h2></div><div className="poster-rail">{similar.map(x=><TmdbTitleCard key={x.id} item={x}/>)}</div></section>}
    <p className="catalogue-note">Metadata and artwork provided by TMDB. SeriesHub is an independent discovery service and is not endorsed or certified by TMDB.</p></main>
  </>;
}
export default function DetailsPage(){return <Suspense fallback={<main className="page-shell"><div className="tmdb-loading">Loading…</div></main>}><DetailsContent/></Suspense>}
