import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { genres, publishedSeries } from '@/lib/content/data';
import { SectionRow } from '@/components/section-row';

export function generateStaticParams() { return genres.map((genre) => ({ slug: genre.id })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const genre = genres.find((item) => item.id === slug);
  return { title: `${genre?.name ?? 'Genre'} Web Series`, description: genre?.description, alternates: { canonical: `/genre/${slug}/` } };
}
export default async function GenrePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const genre = genres.find((item) => item.id === slug);
  if (!genre) notFound();
  const items = publishedSeries.filter((series) => series.genres.includes(slug));
  return <main className="page-shell">
    <header className="directory-heading">
      <div className="section-kicker">Explore genres</div>
      <h1 className="page-title">{genre.name} Web Series</h1>
      <p className="page-description">{genre.description} Browse series guides, available ratings, cast information and official streaming destinations.</p>
    </header>
    <nav className="directory-filter-row" aria-label="Choose a genre">
      {genres.map((item) => <Link key={item.id} href={`/genre/${item.id}/`} aria-current={item.id === slug ? 'page' : undefined}>{item.name}</Link>)}
    </nav>
    <h2 className="directory-results-heading">{genre.name} series <span className="catalogue-note">({items.length} published)</span></h2>
    {items.length ? <SectionRow title={`Popular ${genre.name} series`} items={items} /> : <div className="empty-state">No published series in this genre yet.</div>}
  </main>;
}
