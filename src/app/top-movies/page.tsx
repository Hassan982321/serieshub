import type { Metadata } from "next";
import { TopTopicPage } from "@/components/top-topic-page";

export const metadata: Metadata = {
  title: "Top Movies to Watch | Best Movies",
  description: "Discover top movies to watch, compare audience ratings, genres, release years and plot details on SeriesHub.",
  alternates: { canonical: "/top-movies/" },
  openGraph: { title: "Top Movies to Watch | SeriesHub", description: "Explore highly rated movies across genres.", url: "/top-movies/", type: "article" }
};

export default function Page() {
  return <TopTopicPage slug="top-movies" title="Top Movies" intro="Searching for top movies to watch? Discover highly rated films across action, thriller, horror, drama, science fiction and other genres. Compare story summaries, release years and audience ratings." guidance="This chart uses TMDB top-rated movie data. Audience scores and ordering may change; these are not IMDb ratings." />;
}
