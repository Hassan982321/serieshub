'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Info, Play, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Series } from '@/types';
import { imageUrl, yearOf } from '@/lib/content/data';

export function HomeHero({ items }: { items: Series[] }) {
  const slides = items.filter((item) => item.published).slice(0, 10);
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 3000);
    return () => window.clearInterval(timer);
  }, [slides.length]);
  if (!slides.length) return null;
  const item = slides[active];
  const artwork = item.backdropPath || item.posterPath;
  return (
    <section className="home-hero" aria-label="Featured series">
      {artwork ? <Image key={artwork} src={imageUrl(artwork, 'w780')} alt="" fill priority sizes="100vw" className="home-hero-image" /> : null}
      <div className="home-hero-shade" />
      <div className="home-hero-content" key={item.id}>
        <div className="eyebrow">This week on SeriesHub · Featured {active + 1} of {slides.length}</div>
        <h1>{item.title}</h1>
        <p>{item.overview}</p>
        <div className="hero-meta">
          {item.rating != null && <span className="rating"><Star size={14} fill="currentColor" /> {item.rating.toFixed(1)} <small>{item.ratingSource || 'Rating'}</small></span>}
          {item.releaseDate && <span>{yearOf(item.releaseDate)}</span>}
          <span>{item.genres.slice(0, 2).join(' · ')}</span>
        </div>
        <div className="home-hero-actions">
          <Link href={`/series/${item.slug}/`} className="primary-btn"><Info size={17} /> Explore series</Link>
          {item.trailerUrl && <Link href={`/series/${item.slug}/#trailer`} className="secondary-btn"><Play size={16} fill="currentColor" /> Watch trailer</Link>}
        </div>
      </div>
      {slides.length > 1 && <div className="home-hero-controls">
        <button type="button" aria-label="Previous featured series" onClick={() => setActive((active - 1 + slides.length) % slides.length)}><ChevronLeft size={18}/></button>
        <div className="home-hero-dots">{slides.map((slide, index) => <button key={slide.id} type="button" aria-label={`Show ${slide.title}`} aria-current={index === active ? 'true' : undefined} className={index === active ? 'active' : ''} onClick={() => setActive(index)} />)}</div>
        <button type="button" aria-label="Next featured series" onClick={() => setActive((active + 1) % slides.length)}><ChevronRight size={18}/></button>
      </div>}
      <div className="hero-indicator"><span/> WEEKLY PICKS</div>
    </section>
  );
}
