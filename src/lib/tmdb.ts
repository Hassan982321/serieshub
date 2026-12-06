export const TMDB_IMAGE = "https://image.tmdb.org/t/p/";

export type TmdbGenre = { id: number; name: string };
export type TmdbTitle = {
  id: number;
  media_type?: "tv" | "movie" | "person";
  name?: string;
  title?: string;
  original_name?: string;
  original_title?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  profile_path?: string | null;
  first_air_date?: string;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  genres?: TmdbGenre[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  status?: string;
  tagline?: string;
  networks?: { id: number; name: string; logo_path?: string | null }[];
  production_companies?: { id: number; name: string; logo_path?: string | null }[];
  credits?: { cast?: { id: number; name: string; character?: string; profile_path?: string | null }[] };
  videos?: { results?: { id: string; key: string; name: string; site: string; type: string; official?: boolean }[] };
  recommendations?: { results?: TmdbTitle[] };
  similar?: { results?: TmdbTitle[] };
};
export type TmdbResponse<T> = { page: number; total_pages: number; total_results: number; results: T[] };
export type TmdbWatchProvider = {
  provider_id: number;
  provider_name: string;
  logo_path: string;
  display_priority: number;
};
export type TmdbWatchRegion = {
  link?: string;
  flatrate?: TmdbWatchProvider[];
  rent?: TmdbWatchProvider[];
  buy?: TmdbWatchProvider[];
  free?: TmdbWatchProvider[];
  ads?: TmdbWatchProvider[];
};
export type TmdbWatchProvidersResponse = {
  id: number;
  results: Record<string, TmdbWatchRegion>;
};

export function titleOf(item: TmdbTitle) { return item.name || item.title || item.original_name || item.original_title || "Untitled"; }
export function yearOfTmdb(item: TmdbTitle) { return (item.first_air_date || item.release_date || "").slice(0, 4); }
export function posterOf(path?: string | null, size = "w500") { return path ? TMDB_IMAGE + size + path : ""; }
export function scoreOf(item: TmdbTitle) { return item.vote_average ? item.vote_average.toFixed(1) : "NR"; }
export function mediaTypeOf(item: TmdbTitle): "tv" | "movie" {
  if (item.media_type === "tv" || item.media_type === "movie") return item.media_type;
  return item.name || item.first_air_date ? "tv" : "movie";
}

export async function tmdb<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const url = new URL("/api/tmdb/" + path.replace(/^\/+/, ""), window.location.origin);
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  const response = await fetch(url.toString());
  if (!response.ok) {
    const data = await response.json().catch(() => ({})) as { status_message?: string; error?: string };
    throw new Error(data.status_message || data.error || "Unable to load titles from TMDB.");
  }
  return response.json() as Promise<T>;
}
