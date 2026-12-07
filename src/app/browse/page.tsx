import type { Metadata } from 'next';
import BrowseClient from './browse-client';

export const metadata: Metadata = {
  title: 'Browse TV Shows & Movies',
  description: 'Explore television series and movies by genre, popularity and discovery categories. Find cast details, ratings and official viewing information on SeriesHub.',
  alternates: { canonical: '/browse/' },
};

export default function BrowsePage() {
  return <>
    <BrowseClient />
    <section className="page-shell" aria-labelledby="browse-guide-heading">
      <h2 id="browse-guide-heading" className="subheading">Explore movies and TV shows</h2>
      <p className="page-description">Use the catalogue filters to discover films and television series by format and genre. Each title guide can help you compare its synopsis, release information, cast, ratings and available viewing destinations. Streaming availability can vary by country and subscription, so always confirm details with the official provider.</p>
    </section>
  </>;
}
