import type { Metadata } from "next";
import { TopTopicPage } from "@/components/top-topic-page";

export const metadata: Metadata = {
  title: "Top Web Series to Watch | Best Web Series",
  description: "Find top web series to watch, with ratings, genres, release years and story details. Explore web series on SeriesHub.",
  alternates: { canonical: "/top-web-series/" },
  openGraph: { title: "Top Web Series to Watch | SeriesHub", description: "Explore highly rated web series and TV shows.", url: "/top-web-series/", type: "article" }
};

export default function Page() {
  return <TopTopicPage slug="top-web-series" title="Top Web Series" intro="Explore top web series and binge-worthy television shows from different genres. Discover popular stories, compare audience ratings and check release information before choosing what to watch." guidance="TMDB catalogue data does not always distinguish streaming originals from traditional television. This page uses highly rated TV-series listings as a broad web-series discovery guide; scores are TMDB scores, not IMDb ratings." />;
}
