'use client';
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { tmdb, type TmdbTitle, type TmdbResponse } from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";
function SearchContent() {
 const params=useSearchParams(); const [query,setQuery]=useState(params.get("q")||""); const [submitted,setSubmitted]=useState(params.get("q")||"");
 const [results,setResults]=useState<TmdbTitle[]>([]); const [loading,setLoading]=useState(false); const [error,setError]=useState("");
 useEffect(()=>{if(!submitted.trim()){setResults([]);return;}let live=true;setLoading(true);setError("");tmdb<TmdbResponse<TmdbTitle & {media_type?:string}>>("search/multi",{query:submitted,include_adult:"false",language:"en-US",page:1}).then(data=>{if(live)setResults(data.results.filter(x=>x.media_type!=="person"));}).catch(e=>{if(live)setError(e instanceof Error?e.message:"Search failed.");}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;}},[submitted]);
 return <main className="page-shell"><div className="section-kicker">Find your next watch</div><h1 className="page-title">Search movies & series</h1><form className="search-box" onSubmit={e=>{e.preventDefault();setSubmitted(query.trim());}}><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search any movie or TV series…" aria-label="Search movies and TV series"/><button type="submit"><Search size={16}/> Search</button>{query&&<button type="button" onClick={()=>{setQuery("");setSubmitted("");}} aria-label="Clear search"><X size={16}/></button>}</form>{submitted&&<p className="page-description">{loading?"Searching TMDB…":results.length+" result(s) for “"+submitted+"”"}</p>}{error&&<div className="empty-state">{error}</div>}{loading&&<div className="tmdb-loading">Searching the TMDB catalogue…</div>}{!loading&&!error&&results.length>0&&<div className="poster-grid">{results.map(item=><TmdbTitleCard key={item.id+":"+(item.name?"tv":"movie")} item={item}/>)}</div>}{!loading&&!error&&submitted&&results.length===0&&<div className="empty-state">No matches found. Try another title.</div>}{!submitted&&<div className="empty-state">Search across the TMDB movie and television catalogue.</div>}</main>;
}
export default function SearchPage(){return <Suspense fallback={<main className="page-shell"><div className="tmdb-loading">Loading search…</div></main>}><SearchContent/></Suspense>}
