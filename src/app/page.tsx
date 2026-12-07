import type { Metadata } from 'next';
import { TmdbHome } from '@/components/tmdb-home';
import { AdsterraBanner } from '@/components/adsterra';

export const metadata: Metadata = {
  title: 'Trending TV Shows & Movies',
  description: 'Discover trending TV shows and movies, explore popular series, compare TMDB ratings and find official streaming destinations with SeriesHub.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Trending TV Shows & Movies | SeriesHub',
    description: 'Discover trending TV shows and movies, explore popular series and find official streaming destinations.',
    url: '/',
    type: 'website',
  },
};

export default function Home() {
  return <>
    <TmdbHome />
    <AdsterraBanner />
    <section className="page-shell" aria-labelledby="serieshub-intro-heading">
      <h2 id="serieshub-intro-heading" className="subheading">Discover TV shows and movies with SeriesHub</h2>
      <p className="page-description">SeriesHub is an entertainment discovery guide for people deciding what to watch next. Explore trending television series and movies, browse popular genres, compare audience ratings and read title guides with story summaries, release information and cast details.</p>
      <p className="page-description">Looking for something specific? Browse the catalogue by TV show or movie, explore curated genre and streaming-platform collections, or visit our Top 10 charts for current entertainment trends. Where available, title guides link to official trailers and streaming availability information. Availability can vary by country and subscription, so confirm viewing options with the provider.</p>
      <p className="catalogue-note">SeriesHub is an independent discovery website. Movie and television metadata and artwork are provided by TMDB; SeriesHub is not endorsed or certified by TMDB.</p>
    </section>
  </>;
}
