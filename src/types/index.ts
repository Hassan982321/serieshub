export interface Person { id?: number; name: string; character?: string; profilePath?: string }
export interface CrewMember { name: string; job?: string; department?: string }
export interface WatchProvider { id: number; name: string; logoPath?: string; type: 'flatrate' | 'free' | 'ads' | 'rent' | 'buy' }
export interface WatchAvailability { region: string; link?: string; providers: WatchProvider[] }
export interface Series {
  id: string; slug: string; title: string; originalTitle?: string; overview: string;
  tagline?: string; posterPath?: string; backdropPath?: string; releaseDate?: string; genres: string[];
  rating?: number; ratingSource?: string; numberOfSeasons?: number; numberOfEpisodes?: number;
  countries?: string[]; languages?: string[]; creators?: string[]; cast?: Person[]; crew?: CrewMember[];
  productionCompanies?: string[]; imageSource?: string; imageLicense?: string; sourceUrl?: string; factCheckedAt?: string; catalogueSource?: string; availabilityRegion?: string; trailerUrl?: string; trailerSource?: string; platform?: string[]; watchUrl?: string; watchProviders?: WatchAvailability;
  featured?: boolean; published: boolean; seoTitle?: string; seoDescription?: string; addedAt?: string;
}
export interface Ranking { id: string; title: string; description: string; series: string[]; updatedAt?: string; source?: string; published: boolean }
export interface Genre { id: string; name: string; description: string }
export interface Platform { id: string; name: string; description?: string; website?: string }
export interface AdPlacement { enabled: boolean; code?: string; desktop?: boolean; mobile?: boolean }
export interface AdConfig { enabled: boolean; placements: Record<string, AdPlacement>; socialBar: AdPlacement }
export interface SiteSettings { name: string; tagline: string; siteUrl: string; logo: string; featuredSeries: string[]; seoTitle: string; seoDescription: string; socialLinks: Record<string,string> }
