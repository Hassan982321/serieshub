import Link from "next/link";
import { Top10Client } from "@/app/top-10/[slug]/top-10-client";

export function TopTopicPage({ slug, title, intro, guidance }: {
  slug: string;
  title: string;
  intro: string;
  guidance: string;
}) {
  const siteUrl = 'https://serieshub.awan530fa.workers.dev';
  const structuredData = { '@context': 'https://schema.org', '@graph': [ { '@type': 'CollectionPage', name: title, description: intro, url: `${siteUrl}/${slug}/`, isPartOf: { '@type': 'WebSite', name: 'SeriesHub', url: `${siteUrl}/` } }, { '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` }, { '@type': 'ListItem', position: 2, name: title, item: `${siteUrl}/${slug}/` } ] } ] };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <Top10Client slug={slug} count={20} />
    <section className="page-shell" aria-labelledby="topic-guide-heading">
      <h2 id="topic-guide-heading" className="subheading">About {title.toLowerCase()} on SeriesHub</h2>
      <p className="page-description">{intro}</p>
      <p className="catalogue-note">{guidance}</p>
      <h2 className="subheading">How these titles are selected</h2>
      <p className="page-description">Explore the story, genres, release year and audience score before choosing what to watch. Rankings and scores are based on TMDB catalogue information and may change as new audience votes are submitted. Check official streaming providers for availability in your country.</p>
      <nav aria-label="Related entertainment guides">
        <h2 className="subheading">Explore more SeriesHub guides</h2>
        <ul>
          <li><Link href="/top-series/">Top TV series</Link></li>
          <li><Link href="/top-web-series/">Top web series</Link></li>
          <li><Link href="/top-movies/">Top movies</Link></li>
          <li><Link href="/top-action-series/">Top action series</Link></li>
          <li><Link href="/top-10/horror-movies/">Top horror movies</Link></li>
          <li><Link href="/top-10/horror-series/">Top horror series</Link></li>
        </ul>
      </nav>
      <p className="catalogue-note">SeriesHub is an independent entertainment discovery guide. It does not host or stream movies or television episodes. Metadata and images are provided by TMDB; SeriesHub is not endorsed or certified by TMDB.</p>
    </section>
  </>;
}
