import Link from 'next/link';
import { Play, Info, ArrowRight } from 'lucide-react';
import { publishedSeries, rankings, rankingItems, genres, platforms, settings } from '@/lib/content/data';
import { SectionRow } from '@/components/section-row';
import { Adsterra, AdsterraBanner, AdsterraNative } from '@/components/adsterra';

export default function Home(){
 const featured=publishedSeries.find(x=>settings.featuredSeries.includes(x.slug))??publishedSeries.find(x=>x.featured)??publishedSeries[0];
 const week=rankings.find(x=>x.id==='this-week');
 const trending=publishedSeries.slice(0,6);
 return <>
  <section className="hero" style={{backgroundImage:featured?.backdropPath ? `linear-gradient(90deg,#080808 0%,rgba(8,8,8,.92) 30%,rgba(8,8,8,.42) 70%,rgba(8,8,8,.35)),linear-gradient(0deg,#0b0b0b 0%,transparent 35%),url('https://image.tmdb.org/t/p/original${featured.backdropPath}')` : undefined}}>
   <div className="hero-content">
    <div className="eyebrow">Discover your next obsession</div>
    <h1>{featured?.title??'Stories worth staying in for.'}</h1>
    <p>{featured?.overview??'Discover standout series, explore streaming platforms and find your next favourite show.'}</p>
    <div className="hero-meta">{featured?.rating!=null&&<span>★ {featured.rating.toFixed(1)} TMDB</span>}{featured?.releaseDate&&<span>{featured.releaseDate.slice(0,4)}</span>}<span>{featured?.genres.slice(0,2).join(' · ')}</span></div>
    {featured&&<Link href={`/series/${featured.slug}/`} className="primary-btn"><Info size={17}/> Explore series</Link>}
    {featured?.trailerUrl&&<Link href={`/series/${featured.slug}/#trailer`} className="secondary-btn"><Play size={16} fill="currentColor"/> Watch trailer</Link>}
   </div>
   <div className="hero-indicator"><span/> FEATURED SERIES</div>
  </section>
  <main className="page-shell">
   <AdsterraBanner/>
   <SectionRow title="Trending This Week" items={trending} href="/top-10/this-week/"/>
   <AdsterraNative/>
   {week&&<SectionRow title="Top 10 Series This Week" items={rankingItems(week).slice(0,10)} href="/top-10/this-week/" ranked/>}
   {rankings.filter(r=>r.published&&r.id!=="this-week"&&r.id!=="this-month").map(r=><SectionRow key={r.id} title={r.title} items={rankingItems(r).slice(0,10)} href={`/top-10/${r.id}/`} ranked/>)}
   <Adsterra placement="ranking"/>
   {platforms.map(platform=><SectionRow key={platform.id} title={`${platform.name} Series`} items={publishedSeries.filter(item=>item.platform?.includes(platform.id))} href={`/platform/${platform.id}/`}/>)}
   {genres.slice(0,8).map(genre=><SectionRow key={genre.id} title={`${genre.name} Series`} items={publishedSeries.filter(item=>item.genres.includes(genre.id)).slice(0,8)} href={`/genre/${genre.id}/`}/>)}
   <section className="content-section browse-section">
    <div className="section-heading"><h2>Explore all genres</h2><span className="browse-hint">Choose a genre to see matching series</span></div>
    <div className="genre-grid">{genres.map(g=><Link className="genre-tile" href={`/genre/${g.id}/`} key={g.id}><h3>{g.name}</h3><p>{g.description}</p><span className="tile-arrow">Explore <ArrowRight size={14}/></span></Link>)}</div>
   </section>
   <section className="content-section browse-section">
    <div className="section-heading"><h2>Explore streaming platforms</h2><span className="browse-hint">Select a platform to browse its series</span></div>
    <div className="platform-grid">{platforms.map(p=><Link className="genre-tile platform-tile" href={`/platform/${p.id}/`} key={p.id}><span className="platform-label">STREAMING PLATFORM</span><h3>{p.name}</h3><p>{p.description}</p><span className="tile-arrow">View series <ArrowRight size={14}/></span></Link>)}</div>
   </section>
   <p className="tmdb-credit">This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability may vary by country.</p>
  </main>
 </>;
}
