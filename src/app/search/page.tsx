import type { Metadata } from 'next';
import SearchClient from './search-client';

export const metadata: Metadata = {
  title: 'Search Movies & TV Shows',
  description: 'Search the SeriesHub entertainment catalogue for movies and television series.',
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return <SearchClient />;
}
