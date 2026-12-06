'use client';
import Link from "next/link";
import { Star } from "lucide-react";
import { posterOf, scoreOf, titleOf, yearOfTmdb, type TmdbTitle } from "@/lib/tmdb";

export function TmdbTitleCard({ item, rank }: { item: TmdbTitle; rank?: number }) {
  const type = item.name || item.first_air_date ? "tv" : "movie";
  return <article className="series-card tmdb-card">
    <Link href={`/details/?type=${type}&id=${item.id}`} className="poster-wrap" aria-label={`View ${titleOf(item)}`}>
      {rank !== undefined && <span className="rank-number">{String(rank).padStart(2, "0")}</span>}
      {item.poster_path ? <img className="poster-img" src={posterOf(item.poster_path)} alt={`${titleOf(item)} poster`} loading="lazy"/> : <span className="tmdb-poster-fallback">SERIESHUB</span>}
      <span className="poster-overlay"><span>View details</span></span>
    </Link>
    <div className="card-info">
      <Link href={`/details/?type=${type}&id=${item.id}`} className="card-title">{titleOf(item)}</Link>
      <div className="card-meta"><span>{yearOfTmdb(item) || "Year unknown"}</span><span className="rating"><Star size={12} fill="currentColor"/> {scoreOf(item)} <small>TMDB</small></span></div>
    </div>
  </article>;
}
