'use client';
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Star, Play, ExternalLink } from "lucide-react";
import {
  posterOf, scoreOf, titleOf, yearOfTmdb, tmdb, mediaTypeOf,
  type TmdbTitle, type TmdbWatchProvidersResponse, type TmdbWatchProvider
} from "@/lib/tmdb";
import { TmdbTitleCard } from "@/components/tmdb-title-card";
import { Adsterra, AdsterraSidebar } from "@/components/adsterra";

function DetailsContent() {
  const params = useSearchParams();
  const type = params.get("type") === "movie" ? "movie" : "tv";
  const id = params.get("id");
  const [item, setItem] = useState<TmdbTitle | null>(null);
  const [similar, setSimilar] = useState<TmdbTitle[]>([]);
  const [trailerKey, setTrailerKey] = useState("");
  const [providers, setProviders] = useState<TmdbWatchProvider[]>([]);
  const [providerLink, setProviderLink] = useState("");
  const [providerNote, setProviderNote] = useState("Checking Pakistan streaming availability…");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id || !/^\d+$/.test(id)) { setError("A valid title ID is required."); return; }
    let live = true;
    async function load() {
      try {
        const detail = await tmdb<TmdbTitle>(`${type}/${id}`, { append_to_response: "credits,videos,recommendations,similar", language: "en-US" });
        if (!live) return;
        setItem(detail);
        const videos = detail.videos?.results || [];
        const video = videos.find(v => v.site === "YouTube" && v.type === "Trailer" && v.official)
          || videos.find(v => v.site === "YouTube" && v.type === "Trailer")
          || videos.find(v => v.site === "YouTube");
        setTrailerKey(video?.key || "");
        setSimilar((detail.recommendations?.results || detail.similar?.results || []).slice(0, 10).map(x => ({ ...x, media_type: mediaTypeOf(x) })));
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : "Unable to load this title.");
      }
    }
    void load();
    return () => { live = false; };
  }, [id, type]);

  useEffect(() => {
    if (!id || !/^\d+$/.test(id)) return;
    let live = true;
    tmdb<TmdbWatchProvidersResponse>(`${type}/${id}/watch/providers`)
      .then(data => {
        if (!live) return;
        const region = data.results?.PK;
        if (!region) {
          setProviderNote("No streaming availability is listed for Pakistan on TMDB.");
          return;
        }
        setProviderLink(region.link || "");
        const all = [...(region.flatrate || []), ...(region.free || []), ...(region.ads || []), ...(region.rent || []), ...(region.buy || [])];
        const unique = Array.from(new Map(all.map(provider => [provider.provider_id, provider])).values())
          .sort((a, b) => a.display_priority - b.display_priority);
        setProviders(unique);
        setProviderNote(unique.length ? "Availability in Pakistan · provided by TMDB / JustWatch" : "No streaming providers are currently listed for Pakistan.");
      })
      .catch(() => { if (live) setProviderNote("Streaming availability could not be loaded right now."); });
    return () => { live = false; };
  }, [id, type]);

  if (error) return <main className="page-shell"><div className="empty-state"><h1>Title unavailable</h1><p>{error}</p><Link className="primary-btn" href="/">Back to SeriesHub</Link></div></main>;
  if (!item) return <main className="page-shell"><div className="tmdb-loading">Loading title details…</div></main>;

  const title = titleOf(item);
  const release = item.first_air_date || item.release_date;
  const genres = item.genres?.map(g => g.name) || [];
  const cast = item.credits?.cast?.slice(0, 12) || [];
  const youtubeUrl = trailerKey ? `https://www.youtube.com/watch?v=${trailerKey}` : "";
  const watchUrl = providerLink || "https://www.justwatch.com/pk";

  return <>
    <section className="detail-hero tmdb-detail-hero" style={{ backgroundImage: item.backdrop_path ? `url("${posterOf(item.backdrop_path, "w1280")}")` : undefined }}>
      <div className="detail-shade"/><div className="detail-content">
        {item.poster_path ? <img className="detail-poster" src={posterOf(item.poster_path, "w342")} alt={title + " poster"} width={342} height={513} decoding="async"/> : <div className="detail-poster tmdb-poster-fallback"/>}
        <div className="detail-copy">
          <nav className="detail-breadcrumb"><Link href="/">Home</Link> / {type === "tv" ? "TV Series" : "Movies"}</nav>
          <div className="eyebrow">SeriesHub title guide</div><h1>{title}</h1>
          {item.tagline && <em>{item.tagline}</em>}
          <div className="detail-meta"><span>{yearOfTmdb(item) || "Year unknown"}</span><span className="rating"><Star size={14} fill="currentColor"/> {scoreOf(item)} TMDB</span><span>{genres.join(" · ")}</span></div>
          <p>{item.overview || "No synopsis is available yet."}</p>
          <div className="detail-action-row">
            {trailerKey ? <a className="primary-btn detail-trailer-btn" href="#trailer"><Play size={16} fill="currentColor"/> Watch official trailer</a> : <span className="detail-no-trailer">Official trailer not listed on TMDB.</span>}
            <a className="secondary-btn detail-watch-btn" href={watchUrl} target="_blank" rel="noreferrer"><ExternalLink size={15}/> {providers.length ? `Watch on ${providers[0].provider_name}` : "Check where to watch"}</a>
          </div>
        </div>
      </div>
    </section>
    <div className="ad-horizontal-wrap detail-ad-top"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>
    <div className="detail-page-layout">
    <main className="detail-body">
      <section className="watch-availability">
        <h2 className="subheading">Where to watch in Pakistan</h2>
        <p className="watch-credit">{providerNote}</p>
        {providers.length > 0 && <div className="watch-provider-list">
          {providers.map(provider => <a className="watch-provider provider-link" key={provider.provider_id} href={watchUrl} target="_blank" rel="noreferrer" title={`See ${provider.provider_name} availability`}>
            {provider.logo_path && <img src={posterOf(provider.logo_path, "w92")} alt="" width={38} height={38} loading="lazy" decoding="async"/>}
            <span>{provider.provider_name}</span><small>View availability <ExternalLink size={11}/></small>
          </a>)}
        </div>}
        <p className="watch-credit">Streaming links and provider availability are supplied by TMDB / JustWatch and may change by region.</p>
      </section>
      <div className="ad-horizontal-wrap detail-break-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>

      <h2 className="subheading">Title information</h2>
      <div className="info-grid">
        <div className="info-box"><span>Type</span><strong>{type === "tv" ? "TV Series" : "Movie"}</strong></div>
        <div className="info-box"><span>Release date</span><strong>{release || "Not available"}</strong></div>
        {type === "tv" && <><div className="info-box"><span>Seasons</span><strong>{item.number_of_seasons ?? "Not available"}</strong></div><div className="info-box"><span>Episodes</span><strong>{item.number_of_episodes ?? "Not available"}</strong></div></>}
        <div className="info-box"><span>Status</span><strong>{item.status || "Not available"}</strong></div>
        <div className="info-box"><span>Average episode length</span><strong>{item.episode_run_time?.length ? item.episode_run_time.join(", ") + " min" : "Not available"}</strong></div>
        <div className="info-box"><span>Production</span><strong>{item.production_companies?.map(x => x.name).join(", ") || "Not available"}</strong></div>
        <div className="info-box"><span>Networks</span><strong>{item.networks?.map(x => x.name).join(", ") || "Not available"}</strong></div>
      </div>
      <div className="ad-horizontal-wrap detail-break-ad"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>

      {cast.length > 0 && (
        <>
          <div className="ad-horizontal-wrap detail-cast-ad">
            <span className="ad-label">Advertisement</span>
            <Adsterra placement="homepage" />
          </div>
          <h2 className="subheading">Cast & characters</h2>
          <div className="cast-grid">
            {cast.map((person) => {
              const image = person.profile_path
                ? <img src={posterOf(person.profile_path, "w185")} alt={person.name} width={185} height={247} loading="lazy" decoding="async"/>
                : <div style={{ aspectRatio: "3/4", background: "#292929" }} />;
              return (
                <div className="cast-card" key={person.id}>
                  {image}
                  <div>
                    <strong>{person.name}</strong>
                    <span>{person.character || "Cast member"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {trailerKey && <section className="trailer-section" id="trailer">
        <h2 className="subheading">Official trailer</h2>
        <p className="trailer-description">Watch the available YouTube trailer here without leaving SeriesHub.</p>
        <div className="tmdb-video"><iframe src={`https://www.youtube-nocookie.com/embed/${trailerKey}?rel=0`} title={title + " official trailer"} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy"/></div>
        <a className="secondary-btn trailer-youtube-link" href={youtubeUrl} target="_blank" rel="noreferrer"><Play size={15}/> Open trailer on YouTube</a>
      </section>}

      {similar.length > 0 && <section className="content-section"><div className="section-heading"><h2>More like this</h2></div><div className="poster-rail">{similar.map(x => <TmdbTitleCard key={x.id} item={x}/>)}</div></section>}
      <div className="ad-horizontal-wrap"><span className="ad-label">Advertisement</span><Adsterra placement="homepage" /></div>
      <p className="catalogue-note">Metadata and artwork provided by TMDB. SeriesHub is an independent discovery service and is not endorsed or certified by TMDB.</p>
    </main>
    <aside className="detail-side-ad"><span className="ad-label">Advertisement</span><AdsterraSidebar /></aside>
    </div>
  </>;
}
export default function DetailsPage() {
  return <Suspense fallback={<main className="page-shell"><div className="tmdb-loading">Loading…</div></main>}><DetailsContent/></Suspense>;
}
