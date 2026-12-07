import type { Metadata } from "next";
import { Top10Client } from "@/app/top-10/[slug]/top-10-client";

const counts = [5, 10, 15, 20, 25, 50];
const topics: Record<string, { label: string; description: string; intro: string }> = {
  "best-web-series": { label: "Best Web Series", description: "Discover the best web series to watch, with audience ratings and details.", intro: "Explore highly rated television series and find your next show. Compare audience ratings, release years and story details." },
  "horror-movies": { label: "Horror Movies", description: "Discover horror movies to watch, from supernatural stories to psychological scares.", intro: "Browse horror films featuring supernatural mysteries, psychological tension and frightening stories." },
  "horror-series": { label: "Horror Web Series", description: "Find horror and supernatural web series and television shows to watch.", intro: "Explore horror television featuring supernatural mysteries, haunted places and survival stories." },
  "bold-web-series": { label: "Mature Web Series", description: "Explore mature-rated television series for adult audiences with content guidance.", intro: "Explore mature-themed television series and review each title's story and content information before watching." }
};

export function generateStaticParams() {
  return counts.flatMap(count => Object.keys(topics).map(slug => ({ count: String(count), slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ count: string; slug: string }> }): Promise<Metadata> {
  const { count: rawCount, slug } = await params;
  const count = Number(rawCount);
  const topic = topics[slug];
  if (!topic || !counts.includes(count)) return { title: "Ranking not found", robots: { index: false, follow: true } };
  const title = `Top ${count} ${topic.label}`;
  const description = `Explore ${count} ${topic.label.toLowerCase()} on SeriesHub. ${topic.description}`;
  return {
    title,
    description,
    alternates: { canonical: `/top/${count}/${slug}/` },
    openGraph: { title: `${title} | SeriesHub`, description, url: `/top/${count}/${slug}/`, type: "article" }
  };
}

export default async function TopCountPage({ params }: { params: Promise<{ count: string; slug: string }> }) {
  const { count: rawCount, slug } = await params;
  const count = Number(rawCount);
  const topic = topics[slug];
  if (!topic || !counts.includes(count)) return <main className="page-shell"><h1 className="page-title">Ranking not found</h1></main>;
  return <>
    <Top10Client slug={slug} count={count}/>
    <section className="page-shell" aria-labelledby="ranking-guide-heading">
      <h2 id="ranking-guide-heading" className="subheading">About this Top {count} {topic.label.toLowerCase()} list</h2>
      <p className="page-description">{topic.intro}</p>
      <p className="catalogue-note">This discovery chart uses TMDB catalogue information and audience ratings, which can change over time. It is not an official award or an objective verdict. Check each title&apos;s details and local age guidance before watching.</p>
      <h2 className="subheading">How rankings are selected</h2>
      <p className="page-description">SeriesHub uses available TMDB genre, popularity, certification and audience-vote data according to the selected category. The list is a discovery aid; it does not guarantee streaming availability in your country.</p>
      <p className="catalogue-note">SeriesHub is an independent entertainment discovery guide. It does not host or stream movies or television episodes. Movie and television metadata and images are provided by TMDB; SeriesHub is not endorsed or certified by TMDB. TMDB scores are not IMDb scores.</p>
    </section>
  </>;
}
