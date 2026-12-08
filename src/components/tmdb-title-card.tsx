'use client';
import Link from "next/link";
import { Star } from "lucide-react";
import { mediaTypeOf, posterOf, scoreOf, titleOf, yearOfTmdb, type TmdbTitle } from "@/lib/tmdb";

export function TmdbTitleCard({ item, rank }: { item: TmdbTitle; rank?: number }) {
  const type = mediaTypeOf(item);
  const detailsHref = `/details/?type=${type}&id=${item.id}`;
  return <article className="series-card tmdb-card">
    <Link href={detailsHref} className="poster-wrap" aria-label={`View ${titleOf(item)}`}>
      {rank !== undefined && <span className="rank-number">{String(rank).padStart(2, "0")}</span>}
      {item.poster_path ? <img className="poster-img" src={posterOf(item.poster_path, "w342")} alt={`${titleOf(item)} poster`} width={342} height={513} loading="lazy" decoding="async"/> : <span className="tmdb-poster-fallback">SERIESHUB</span>}
      <span className="poster-overlay"><span>View details</span></span>
    </Link>
    <div className="card-info">
      <Link href={detailsHref} className="card-title">{titleOf(item)}</Link>
      <div className="card-meta"><span>{yearOfTmdb(item) || "Year unknown"}</span><span className="rating"><Star size={12} fill="currentColor"/> {scoreOf(item)} <small>TMDB</small></span></div>
    </div>
  </article>;
}
