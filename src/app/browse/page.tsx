'use client';
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { tmdb, type TmdbGenre, type TmdbTitle, type TmdbResponse } from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";
function BrowseContent() {
 const params=useSearchParams(); const type=params.get("type")==="movie"?"movie":"tv"; const genre=params.get("genre")||"";
 const [genres,setGenres]=useState<TmdbGenre[]>([]); const [items,setItems]=useState<TmdbTitle[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
 useEffect(()=>{let live=true;tmdb<{genres:TmdbGenre[]}>(`genre/${type}/list`,{language:"en-US"}).then(x=>{if(live)setGenres(x.genres)}).catch(e=>{if(live)setError(e instanceof Error?e.message:"Unable to load genres")});return()=>{live=false}},[type]);
 useEffect(()=>{let live=true;setLoading(true);tmdb<TmdbResponse<TmdbTitle>>(`discover/${type}`,{language:"en-US",sort_by:"popularity.desc",include_adult:"false",page:1,with_genres:genre||undefined}).then(x=>{if(live)setItems(x.results)}).catch(e=>{if(live)setError(e instanceof Error?e.message:"Unable to load titles")}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[type,genre]);
 const active=genres.find(x=>String(x.id)===genre);
 return <main className="page-shell"><header className="directory-heading"><div className="section-kicker">Explore TMDB catalogue</div><h1 className="page-title">{active?active.name+" "+(type==="tv"?"TV Shows":"Movies"):"Browse "+(type==="tv"?"TV Shows":"Movies")}</h1><p className="page-description">Discover popular titles, explore genres and open detailed cast, season and trailer information.</p></header><nav className="directory-filter-row"><Link href="/browse/?type=tv" aria-current={type==="tv"?"page":undefined}>TV Shows</Link><Link href="/browse/?type=movie" aria-current={type==="movie"?"page":undefined}>Movies</Link></nav><nav className="directory-filter-row" aria-label="Filter by genre"><Link href={`/browse/?type=${type}`} aria-current={!genre?"page":undefined}>All genres</Link>{genres.map(g=><Link key={g.id} href={`/browse/?type=${type}&genre=${g.id}`} aria-current={genre===String(g.id)?"page":undefined}>{g.name}</Link>)}</nav>{error&&<div className="empty-state">{error}</div>}{loading?<div className="tmdb-loading">Loading titles…</div>:items.length?<div className="poster-grid">{items.map(item=><TmdbTitleCard key={item.id} item={item}/>)}</div>:<div className="empty-state">No titles found in this category.</div>}</main>;
}
export default function BrowsePage(){return <Suspense fallback={<main className="page-shell"><div className="tmdb-loading">Loading catalogue…</div></main>}><BrowseContent/></Suspense>}
