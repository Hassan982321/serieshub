import type { Metadata } from "next";
import { rankings } from "@/lib/content/data";
import { Top10Client } from "./top-10-client";

const landingPages: Record<string, { title: string; description: string; intro: string; guidance: string }> = {
  "best-web-series": {
    title: "10 Best Web Series to Watch",
    description: "Explore 10 highly rated web series worth watching. Compare TMDB audience scores, release years and story details with SeriesHub.",
    intro: "Looking for the best web series to watch? Explore a regularly refreshed selection of highly rated television series, with audience scores, release information and story details to help you choose your next show.",
    guidance: "This chart uses TMDB audience ratings and vote volume as a discovery guide. Ratings and rankings can change as viewers submit new votes; they are not an official award or a SeriesHub claim that one show is objectively best."
  },
  "horror-movies": {
    title: "10 Best Horror Movies",
    description: "Discover horror movies to watch, from supernatural stories to psychological scares. Compare TMDB audience ratings and movie details.",
    intro: "Searching for a horror movie? Browse a selection of horror films with supernatural mysteries, psychological tension and frightening stories. Compare audience ratings, release years and movie details before choosing what to watch.",
    guidance: "Movies are discovered using TMDB horror-genre data and audience votes. The list is a changing discovery chart, not a guarantee that every film suits every viewer. Check local age ratings and content guidance before watching."
  },
  "horror-series": {
    title: "Best Horror Web Series and TV Shows",
    description: "Find horror and supernatural TV series to watch, including eerie mysteries, haunted stories and survival horror. Explore ratings and details.",
    intro: "Explore horror web series and television shows featuring supernatural mysteries, haunted places, unsettling secrets and survival stories. SeriesHub highlights horror-related shows to help you find your next chilling watch.",
    guidance: "This discovery list is based on TMDB search and catalogue information. Genre labels and audience ratings may vary by title and region; check each show's details before watching."
  },
  "bold-web-series": {
    title: "Mature-Rated Web Series for Adult Audiences",
    description: "Explore mature-rated TV series for adult audiences. Check story details, audience ratings and content guidance before watching.",
    intro: "Looking for mature-themed web series? Explore television shows classified for adult audiences, including intense drama, crime, action and complex relationships. Review each title's story and content information before deciding what to watch.",
    guidance: "This page uses mature television classifications as a discovery filter. It is not an explicit-content catalogue or an endorsement. Age classifications and streaming availability differ by country; viewers should check local guidance and provider details."
  }
};

const liveSlugs = ["this-week", "trending-movies", "top-rated-tv", "top-rated-movies", "popular-tv", ...Object.keys(landingPages)];

export function generateStaticParams() {
  return Array.from(new Set([...liveSlugs, ...rankings.filter(item => item.published).map(item => item.id)])).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = landingPages[slug];
  const label = page?.title || (liveSlugs.includes(slug) ? slug.replace(/-/g, " ") : "Top 10");
  return {
    title: label,
    description: page?.description || "Explore entertainment rankings, audience ratings and recommendations with SeriesHub.",
    alternates: { canonical: `/top-10/${slug}/` },
    openGraph: { title: `${label} | SeriesHub`, description: page?.description || "Explore entertainment rankings with SeriesHub.", url: `/top-10/${slug}/`, type: "article" },
    twitter: { card: 'summary_large_image', title: `${label} | SeriesHub`, description: page?.description || 'Explore entertainment rankings with SeriesHub.' }
  };
}

export default async function RankingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = landingPages[slug];
  const label = page?.title || slug.replace(/-/g, ' ');
  const structuredData = { '@context': 'https://schema.org', '@graph': [ { '@type': 'CollectionPage', name: page?.title || label, description: page?.description || 'Explore entertainment rankings, audience ratings and recommendations with SeriesHub.', url: `https://serieshub.awan530fa.workers.dev/top-10/${slug}/`, isPartOf: { '@type': 'WebSite', name: 'SeriesHub', url: 'https://serieshub.awan530fa.workers.dev/' } }, { '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://serieshub.awan530fa.workers.dev/' }, { '@type': 'ListItem', position: 2, name: 'Top 10', item: 'https://serieshub.awan530fa.workers.dev/top-10/' }, { '@type': 'ListItem', position: 3, name: page?.title || label, item: `https://serieshub.awan530fa.workers.dev/top-10/${slug}/` } ] } ] };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <Top10Client slug={slug}/>
    {page && <section className="page-shell" aria-labelledby="ranking-guide-heading">
      <h2 id="ranking-guide-heading" className="subheading">About this {page.title.toLowerCase()} guide</h2>
      <p className="page-description">{page.intro}</p>
      <p className="catalogue-note">{page.guidance}</p>
      <h2 className="subheading">How to choose what to watch</h2>
      <p className="page-description">Compare the story summary, genre, release year and audience score rather than relying on a ranking alone. Ratings are supplied by TMDB and can change over time. Follow the title details for more information and check the official streaming provider for current availability in your country.</p>
      <p className="catalogue-note">SeriesHub is an independent entertainment discovery guide. It does not host or stream movies or television episodes. Movie and television metadata and images are provided by TMDB; SeriesHub is not endorsed or certified by TMDB.</p>
    </section>}
  </>;
}
