import type { Metadata } from "next";
import { TopTopicPage } from "@/components/top-topic-page";

export const metadata: Metadata = {
  title: "Top TV Series to Watch | Best Series",
  description: "Discover top TV series to watch, compare audience ratings, genres, release years and story details on SeriesHub.",
  alternates: { canonical: "/top-series/" },
  openGraph: { title: "Top TV Series to Watch | SeriesHub", description: "Discover popular and highly rated TV series.", url: "/top-series/", type: "article" }
};

export default function Page() {
  return <TopTopicPage slug="top-series" title="Top TV Series" intro="Looking for top series to watch? Explore highly rated television shows across drama, crime, fantasy, science fiction and more. Compare audience scores and story details to find your next series." guidance="This discovery chart uses TMDB top-rated television data. Scores and ordering can change and are not IMDb ratings." />;
}
