import type { Metadata } from 'next';
import DetailsClient from './details-client';

export const metadata: Metadata = {
  title: 'Title Details',
  description: 'Explore movie and television title information on SeriesHub.',
  robots: { index: false, follow: true },
};

export default function DetailsPage() {
  return <DetailsClient />;
}
