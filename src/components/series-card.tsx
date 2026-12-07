'use client';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import type { Series } from '@/types';
import { imageUrl, yearOf } from '@/lib/content/data';
export function SeriesCard({ item, rank }: { item: Series; rank?: number }) {
 return <motion.article className="series-card group" initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.15}} transition={{duration:0.28}}>
  <Link href={`/series/${item.slug}/`} className="poster-wrap" aria-label={`View ${item.title}`}>
   {rank !== undefined && <span className="rank-number">{String(rank).padStart(2,'0')}</span>}
   <Image src={imageUrl(item.posterPath)} alt={`${item.title} poster`} fill sizes="(max-width: 640px) 42vw, (max-width: 1024px) 22vw, 180px" className="poster-img" />
   <span className="poster-overlay"><span>View details</span></span>
  </Link>
  <div className="card-info"><Link href={`/series/${item.slug}/`} className="card-title">{item.title}</Link><div className="card-meta"><span>{yearOf(item.releaseDate)}</span>{item.rating != null && <span className="rating"><Star size={12} fill="currentColor"/> {item.ratingSource?.toLowerCase().includes('imdb') ? 'IMDb ' : ''}{item.rating.toFixed(1)}</span>}</div><div className="card-genre">{item.genres.slice(0,2).join(' · ')}</div></div>
 </motion.article>
}
