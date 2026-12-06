import Link from 'next/link';
import { publishedSeries, rankings, rankingItems, genres, platforms } from '@/lib/content/data';
import { HomeHero } from '@/components/home-hero';
import { SectionRow } from '@/components/section-row';
import { Adsterra, AdsterraBanner, AdsterraNative } from '@/components/adsterra';

export default function Home() {
  const week = rankings.find((item) => item.id === 'this-week' && item.published);
  const weeklyPicks = week ? rankingItems(week) : publishedSeries.slice(0, 6);
  const trending = weeklyPicks.length ? weeklyPicks : publishedSeries.slice(0, 6);
  return <>
    <HomeHero items={trending} />
    <main className="page-shell">
      <AdsterraBanner />
      <SectionRow title="Trending This Week" items={trending} href="/top-10/this-week/" />
      <AdsterraNative />
      {week && <SectionRow title={week.title} items={rankingItems(week).slice(0, 10)} href="/top-10/this-week/" ranked />}
      {rankings.filter((ranking) => ranking.published && ranking.id !== 'this-week' && ranking.id !== 'this-month').map((ranking) =>
        <SectionRow key={ranking.id} title={ranking.title} items={rankingItems(ranking).slice(0, 50)} href={`/top-10/${ranking.id}/`} ranked />
      )}
      <Adsterra placement="ranking" />
      {platforms.map((platform) =>
        <SectionRow key={platform.id} title={`${platform.name} Series`} items={publishedSeries.filter((item) => item.platform?.includes(platform.id))} href={`/platform/${platform.id}/`} />
      )}
      {genres.slice(0, 8).map((genre) =>
        <SectionRow key={genre.id} title={`${genre.name} Series`} items={publishedSeries.filter((item) => item.genres.includes(genre.id)).slice(0, 8)} href={`/genre/${genre.id}/`} />
      )}
      <section className="content-section browse-section">
        <div className="section-heading"><h2>Explore all genres</h2><span className="browse-hint">Choose a genre to see matching series</span></div>
        <div className="genre-grid">{genres.map((genre) =>
          <Link className="genre-tile" href={`/genre/${genre.id}/`} key={genre.id}><h3>{genre.name}</h3><p>{genre.description}</p><span className="tile-arrow">Explore →</span></Link>
        )}</div>
      </section>
      <section className="content-section browse-section">
        <div className="section-heading"><h2>Explore streaming platforms</h2><span className="browse-hint">Select a platform to browse its series</span></div>
        <div className="platform-grid">{platforms.map((platform) =>
          <Link className="genre-tile platform-tile" href={`/platform/${platform.id}/`} key={platform.id}><span className="platform-label">STREAMING PLATFORM</span><h3>{platform.name}</h3><p>{platform.description}</p><span className="tile-arrow">View series →</span></Link>
        )}</div>
      </section>
      <p className="catalogue-note">SeriesHub editorial catalogue. Streaming availability may vary by country; confirm with the official platform.</p>
    </main>
  </>;
}
