import type { Metadata } from 'next';
import Link from 'next/link';
import { TmdbHome } from '@/components/tmdb-home';
import { Adsterra } from '@/components/adsterra';

export const metadata: Metadata = {
  title: { absolute: 'SeriesHub – Discover Trending TV Shows & Movies' },
  description: 'Discover trending TV shows and movies, explore popular series, compare TMDB ratings and find official streaming destinations with SeriesHub.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'SeriesHub – Discover Trending TV Shows & Movies',
    description: 'Discover trending TV shows and movies, explore popular series and find official streaming destinations.',
    url: '/',
    type: 'website',
  },
};

export default function Home() {
  return <>
    <TmdbHome />
    <section className="page-shell" aria-labelledby="serieshub-intro-heading">
      <h2 id="serieshub-intro-heading" className="subheading">Discover TV shows and movies with SeriesHub</h2>
      <div className="ad-horizontal-wrap home-seo-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>
      <p className="page-description">SeriesHub is an entertainment discovery guide for people deciding what to watch next. Explore trending television series and movies, browse popular genres, compare audience ratings and read title guides with story summaries, release information and cast details.</p>
      <p className="page-description">Looking for something specific? Browse the catalogue by TV show or movie, explore curated genre and streaming-platform collections, or visit our Top 10 charts for current entertainment trends. Where available, title guides link to official trailers and streaming availability information. Availability can vary by country and subscription, so confirm viewing options with the provider.</p>
      <nav aria-label="Popular SeriesHub guides" className="seo-topic-links">
        <h2 className="subheading">Explore popular movie and TV guides</h2>
        <div className="ad-horizontal-wrap home-seo-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>
        <ul>
          <li><Link href="/top-web-series/">Top web series to watch</Link></li>
          <li><Link href="/top-series/">Top TV series and best shows</Link></li>
          <li><Link href="/top-movies/">Top movies across genres</Link></li>
          <li><Link href="/top-action-series/">Top action series and adventure shows</Link></li>
          <li><Link href="/top-10/horror-movies/">Best horror movies</Link></li>
          <li><Link href="/top-10/horror-series/">Horror web series and TV shows</Link></li>
          <li><Link href="/top-10/best-web-series/">10 best web series</Link></li>
        </ul>
      </nav>
      <div className="ad-horizontal-wrap home-seo-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>
      <section aria-labelledby="serieshub-method-heading">
        <h2 id="serieshub-method-heading" className="subheading">How SeriesHub helps you choose</h2>
        <p className="page-description">Start with a genre or a curated chart, then compare each title&apos;s synopsis, release year, cast and audience score. Use the details page to explore trailers and check the official streaming service for current availability in your region.</p>
        <p className="page-description">Our charts are discovery tools based on TMDB catalogue information, popularity and audience votes where available. Scores can change over time and are not IMDb ratings. We aim to make it easier to compare titles rather than promise that a single ranking is right for everyone.</p>
      </section>
      <p className="catalogue-note">SeriesHub is an independent discovery website. Movie and television metadata and artwork are provided by TMDB; SeriesHub is not endorsed or certified by TMDB.</p>
    </section>
  </>;
}
