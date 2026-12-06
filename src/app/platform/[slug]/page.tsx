import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { platforms, publishedSeries } from '@/lib/content/data';
import { SectionRow } from '@/components/section-row';

export function generateStaticParams() { return platforms.map((platform) => ({ slug: platform.id })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const platform = platforms.find((item) => item.id === slug);
  return { title: `${platform?.name ?? 'Streaming'} Series`, description: platform?.description, alternates: { canonical: `/platform/${slug}/` } };
}
export default async function PlatformPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const platform = platforms.find((item) => item.id === slug);
  if (!platform) notFound();
  const items = publishedSeries.filter((series) => series.platform?.includes(slug));
  return <main className="page-shell">
    <header className="directory-heading">
      <div className="section-kicker">Browse streaming platforms</div>
      <h1 className="page-title">{platform.name} Series</h1>
      <p className="page-description">{platform.description} Availability varies by country and subscription. Confirm availability with the official service.</p>
    </header>
    <nav className="directory-filter-row" aria-label="Choose a streaming platform">
      {platforms.map((item) => <Link key={item.id} href={`/platform/${item.id}/`} aria-current={item.id === slug ? 'page' : undefined}>{item.name}</Link>)}
    </nav>
    <h2 className="directory-results-heading">Series associated with {platform.name} <span className="catalogue-note">({items.length} published)</span></h2>
    {items.length ? <SectionRow title={`Series on ${platform.name}`} items={items} /> : <div className="empty-state">No published series associated with this platform yet.</div>}
  </main>;
}
