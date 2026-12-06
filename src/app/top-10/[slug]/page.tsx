import type { Metadata } from "next";
import { rankings } from "@/lib/content/data";
import { Top10Client } from "./top-10-client";

const liveSlugs = ["this-week", "trending-movies", "top-rated-tv", "top-rated-movies", "popular-tv"];
export function generateStaticParams() {
  return Array.from(new Set([...liveSlugs, ...rankings.filter(item => item.published).map(item => item.id)])).map(slug => ({ slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const label = liveSlugs.includes(slug) ? slug.replaceAll("-", " ") : "Top 10";
  return { title: label, description: "Live entertainment rankings powered by TMDB.", alternates: { canonical: `/top-10/${slug}/` } };
}
export default async function RankingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Top10Client slug={slug}/>;
}
