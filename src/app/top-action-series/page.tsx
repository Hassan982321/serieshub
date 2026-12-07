import type { Metadata } from "next";
import { TopTopicPage } from "@/components/top-topic-page";

export const metadata: Metadata = {
  title: "Top Action Series to Watch | Best Action TV Shows",
  description: "Explore top action series and action TV shows with adventure, thrilling stories, audience ratings and details on SeriesHub.",
  alternates: { canonical: "/top-action-series/" },
  openGraph: { title: "Top Action Series to Watch | SeriesHub", description: "Discover action and adventure television series.", url: "/top-action-series/", type: "article" }
};

export default function Page() {
  return <TopTopicPage slug="action-series" title="Top Action Series" intro="Find action series packed with adventure, suspense, missions and high-stakes stories. Explore action and adventure television shows, compare audience ratings and discover your next binge-watch." guidance="Titles are discovered using TMDB's action and adventure TV genre data and audience votes. Genre labels and scores can vary by title and may change over time." />;
}
