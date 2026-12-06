
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { URL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, 'data');
const adminDir = path.join(root, 'admin');
const backupDir = path.join(dataDir, 'backups');

const port = Number(process.env.ADMIN_PORT || 4317);

const allowed = new Set([
  'series.json',
  'rankings.json',
  'genres.json',
  'platforms.json',
  'advertisements.json',
  'settings.json'
]);

// Load environment variables from project root.
for (const envFile of ['.env.local', '.env']) {
  try {
    const raw = await fs.readFile(path.join(root, envFile), 'utf8');

    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(
        /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/
      );

      if (match && process.env[match[1]] === undefined) {
        process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
      }
    }
  } catch {}
}

const mime = {
  'content-type': 'application/json; charset=utf-8',
  'access-control-allow-origin': 'http://localhost:3000',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type'
};

function send(res, status, obj) {
  res.writeHead(status, mime);
  res.end(JSON.stringify(obj));
}

async function readBody(req) {
  let raw = '';

  for await (const chunk of req) {
    raw += chunk;

    if (raw.length > 5_000_000) {
      throw new Error('Payload too large');
    }
  }

  return JSON.parse(raw);
}

// Validate JSON data.
function validate(name, value) {
  if (!allowed.has(name)) {
    throw new Error('File not allowed');
  }

  if (
    !Array.isArray(value) &&
    (!value || typeof value !== 'object')
  ) {
    throw new Error('JSON root must be an object or array');
  }

  if (name === 'series.json') {
    if (!Array.isArray(value)) {
      throw new Error('Series must be an array');
    }

    const slugs = new Set();

    for (const s of value) {
      if (
        !s.slug ||
        !s.title ||
        !Array.isArray(s.genres) ||
        typeof s.published !== 'boolean'
      ) {
        throw new Error(
          'Each series needs slug, title, genres array and published boolean'
        );
      }

      if (slugs.has(s.slug)) {
        throw new Error(`Duplicate series slug: ${s.slug}`);
      }

      slugs.add(s.slug);
    }
  }

  if (name === 'rankings.json') {
    if (!Array.isArray(value)) {
      throw new Error('Rankings must be an array');
    }

    for (const r of value) {
      if (!r.id || !r.title || !Array.isArray(r.series)) {
        throw new Error(
          'Each ranking needs id, title and series array'
        );
      }

      if (r.series.length > 10) {
        throw new Error(`Ranking ${r.id} has more than 10 positions`);
      }
    }
  }

  return true;
}

// Save JSON and create a backup of the previous version.
async function save(name, value) {
  validate(name, value);

  await fs.mkdir(backupDir, { recursive: true });

  const file = path.join(dataDir, name);

  try {
    const old = await fs.readFile(file, 'utf8');

    await fs.writeFile(
      path.join(backupDir, `${name}.${Date.now()}.bak`),
      old
    );
  } catch {}

  await fs.writeFile(
    file,
    JSON.stringify(value, null, 2) + '\n',
    'utf8'
  );
}

// Read all allowed content files.
async function readAllFiles() {
  const files = {};

  for (const name of allowed) {
    files[name] = JSON.parse(
      await fs.readFile(path.join(dataDir, name), 'utf8')
    );
  }

  return files;
}

// TMDB helper.
function getTmdbCredentials() {
  const token = process.env.TMDB_ACCESS_TOKEN;
  const key = process.env.TMDB_API_KEY;

  if (!token && !key) {
    throw new Error(
      'Add TMDB_ACCESS_TOKEN or TMDB_API_KEY to .env.local and restart the admin utility.'
    );
  }

  return {
    token,
    key,
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  };
}

async function tmdbGet(url, credentials) {
  const response = await fetch(url, {
    headers: credentials.headers
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.status_message || 'TMDB request failed');
  }

  return json;
}


const tmdbGenreMap = {
  'action & adventure': 'action',
  action: 'action',
  comedy: 'comedy',
  crime: 'crime',
  drama: 'drama',
  mystery: 'mystery',
  'sci-fi & fantasy': 'science-fiction',
  'science fiction': 'science-fiction',
  fantasy: 'fantasy',
  horror: 'horror',
  thriller: 'thriller',
  animation: 'animation',
  documentary: 'documentary',
  family: 'family',
  kids: 'kids',
  reality: 'reality',
  western: 'western',
  'war & politics': 'war-politics',
  soap: 'soap'
};

function platformSlug(name) {
  const aliases = [
    [/^netflix$/i, 'netflix'],
    [/amazon|prime video/i, 'amazon-prime'],
    [/disney\s*\+|disney plus/i, 'disney-plus'],
    [/^(hbo|max)(\\s|$)/i, 'hbo-max'],
    [/apple tv/i, 'apple-tv']
  ];
  const match = aliases.find(([pattern]) => pattern.test(name));
  return match ? match[1] : name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function syncPlatformCatalog(series) {
  const file = path.join(dataDir, 'platforms.json');
  const platforms = JSON.parse(await fs.readFile(file, 'utf8'));
  const known = new Set(platforms.map(item => item.id));
  for (const item of series) {
    for (const provider of item.watchProviders?.providers || []) {
      const id = platformSlug(provider.name);
      if (!id || known.has(id)) continue;
      platforms.push({
        id,
        name: provider.name,
        description: 'Verified streaming availability in Pakistan.'
      });
      known.add(id);
    }
  }
  await save('platforms.json', platforms);
}

async function importTmdbSeries(id, credentials) {
  const base = `https://api.themoviedb.org/3/tv/${Number(id)}`;
  const query = credentials.key ? `?api_key=${encodeURIComponent(credentials.key)}` : '';
  const region = 'PK';
  const [d, credits, videos, providerData] = await Promise.all([
    tmdbGet(`${base}${query}`, credentials),
    tmdbGet(`${base}/credits${query}`, credentials),
    tmdbGet(`${base}/videos${query}`, credentials),
    tmdbGet(`${base}/watch/providers${query}`, credentials)
  ]);
  const regional = providerData.results?.[region] || null;
  const providerGroups = ['flatrate', 'free', 'ads', 'rent', 'buy'];
  const watchProviders = regional ? {
    region,
    link: regional.link || '',
    providers: providerGroups.flatMap(type => (regional[type] || []).map(provider => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logoPath: provider.logo_path,
      type
    })))
  } : { region, link: '', providers: [] };
  const verifiedPlatforms = [...new Set(watchProviders.providers.map(provider => platformSlug(provider.name)))];
  const slug = d.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const trailer = videos.results?.find(v => v.site === 'YouTube' && v.type === 'Trailer')
    || videos.results?.find(v => v.site === 'YouTube' && v.type === 'Teaser');
  const genres = [...new Set((d.genres || []).map(g => tmdbGenreMap[g.name.toLowerCase()]).filter(Boolean))];
  return {
    id: `tmdb-${id}`, tmdbId: Number(id), slug, title: d.name,
    originalTitle: d.original_name, overview: d.overview || '', tagline: d.tagline || '',
    posterPath: d.poster_path, backdropPath: d.backdrop_path, releaseDate: d.first_air_date,
    genres, rating: d.vote_average, ratingSource: 'TMDB', voteCount: d.vote_count || 0,
    popularity: d.popularity || 0, numberOfSeasons: d.number_of_seasons,
    numberOfEpisodes: d.number_of_episodes, countries: d.origin_country || [],
    languages: [d.original_language || ''].filter(Boolean),
    creators: (d.created_by || []).map(x => x.name),
    cast: (credits.cast || []).slice(0, 20).map(x => ({id:x.id,name:x.name,character:x.character,profilePath:x.profile_path})),
    crew: (credits.crew || []).filter(x => ['Director','Writer','Executive Producer'].includes(x.job)).slice(0,20).map(x => ({name:x.name,job:x.job,department:x.department})),
    productionCompanies: (d.production_companies || []).map(x => x.name),
    trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : undefined,
    watchProviders, watchUrl: watchProviders.link || undefined,
    platform: verifiedPlatforms, featured: false, published: true, tmdbUpdatedAt: new Date().toISOString()
  };
}

// Admin HTTP server.
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, mime);
    return res.end();
  }

  try {
    const url = new URL(req.url, 'http://localhost');

    // Serve admin dashboard.
    if (
      req.method === 'GET' &&
      (url.pathname === '/' || url.pathname === '/index.html')
    ) {
      const html = await fs.readFile(
        path.join(adminDir, 'index.html'),
        'utf8'
      );

      res.writeHead(200, {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store'
      });

      return res.end(html);
    }

    // Health check.
    if (url.pathname === '/api/health' && req.method === 'GET') {
      return send(res, 200, {
        ok: true,
        localOnly: true
      });
    }

    // Read all JSON files.
    if (url.pathname === '/api/files' && req.method === 'GET') {
      const files = await readAllFiles();
      return send(res, 200, { files });
    }

    // Save one JSON file.
    if (url.pathname === '/api/save' && req.method === 'POST') {
      const { name, value } = await readBody(req);

      await save(name, value);

      return send(res, 200, {
        ok: true,
        message: `${name} saved. Backup created when previous file existed.`
      });
    }

    // Export all content.
    if (url.pathname === '/api/export' && req.method === 'GET') {
      const files = await readAllFiles();

      res.writeHead(200, {
        'content-type': 'application/json',
        'content-disposition':
          'attachment; filename="serieshub-content-export.json"'
      });

      return res.end(
        JSON.stringify({
          version: 1,
          exportedAt: new Date().toISOString(),
          files
        }, null, 2)
      );
    }

    // Import content.
    if (url.pathname === '/api/import' && req.method === 'POST') {
      const payload = await readBody(req);

      if (
        !payload.files ||
        typeof payload.files !== 'object' ||
        Array.isArray(payload.files)
      ) {
        throw new Error('Import must contain a files object');
      }

      // Validate everything before saving anything.
      for (const [name, value] of Object.entries(payload.files)) {
        validate(name, value);
      }

      for (const [name, value] of Object.entries(payload.files)) {
        await save(name, value);
      }

      return send(res, 200, {
        ok: true,
        message: 'Import validated and saved. Backups created.'
      });
    }

    // Search TV series on TMDB.
    if (url.pathname === '/api/tmdb-search' && req.method === 'GET') {
      const query = url.searchParams.get('q');

      if (!query) {
        return send(res, 400, {
          error: 'Search query required'
        });
      }

      const credentials = getTmdbCredentials();

      const endpoint =
        `https://api.themoviedb.org/3/search/tv?query=${encodeURIComponent(query)}` +
        `&include_adult=false&language=en-US&page=1` +
        (credentials.key
          ? `&api_key=${encodeURIComponent(credentials.key)}`
          : '');

      const json = await tmdbGet(endpoint, credentials);

      return send(res, 200, {
        results: json.results || []
      });
    }

    // Discover current TV catalogue and official TMDB charts.
    if (url.pathname === '/api/tmdb-discover' && req.method === 'GET') {
      const credentials = getTmdbCredentials();
      const kind = url.searchParams.get('kind') || 'weekly';
      const page = Math.max(1, Math.min(500, Number(url.searchParams.get('page') || 1)));
      const genre = url.searchParams.get('genre');
      let endpoint;
      if (kind === 'weekly') endpoint = 'https://api.themoviedb.org/3/trending/tv/week';
      else if (kind === 'popular') endpoint = 'https://api.themoviedb.org/3/tv/popular';
      else if (kind === 'top-rated') endpoint = 'https://api.themoviedb.org/3/discover/tv?sort_by=vote_average.desc&vote_count.gte=500';
      else if (kind === 'genre' && genre) {
        const genreIds = {action:'10759',comedy:'35',crime:'80',drama:'18',fantasy:'10765',mystery:'9648','science-fiction':'10765',animation:'16',documentary:'99',family:'10751',kids:'10762',reality:'10764',western:'37','war-politics':'10768',soap:'10766'};
        if (!genreIds[genre]) throw new Error('This genre has no direct TMDB TV genre filter. Use the local genre ranking after importing more series.');
        endpoint = 'https://api.themoviedb.org/3/discover/tv?sort_by=vote_average.desc&vote_count.gte=100&with_genres='+genreIds[genre];
      } else throw new Error('Unsupported discovery category');
      const params = new URLSearchParams({language:'en-US',page:String(page),include_adult:'false'});
      if (credentials.key) params.set('api_key',credentials.key);
      const data = await tmdbGet(endpoint + (endpoint.includes('?') ? '&' : '?') + params.toString(), credentials);
      return send(res,200,{kind,page,total_pages:data.total_pages||1,total_results:data.total_results||0,results:data.results||[]});
    }

    // Import a batch of real TMDB TV records into the local catalogue.
    if (url.pathname === '/api/tmdb-import-many' && req.method === 'POST') {
      const { ids, rankingId, rankingTitle, rankingDescription } = await readBody(req);
      if (!Array.isArray(ids) || !ids.length || ids.length > 20) throw new Error('Choose between 1 and 20 series per import batch');
      const credentials = getTmdbCredentials();
      const imported = [];
      for (let i=0;i<ids.length;i+=3) {
        const batch = await Promise.all(ids.slice(i,i+3).map(id=>importTmdbSeries(id,credentials)));
        imported.push(...batch);
      }
      const existing = JSON.parse(await fs.readFile(path.join(dataDir,'series.json'),'utf8'));
      const byTmdbId = new Map(existing.map(s=>[Number(s.tmdbId),s]));
      const bySlug = new Map(existing.map(s=>[s.slug,s]));
      const usedSlugs = new Set(existing.map(s=>s.slug));
      for (const item of imported) {
        const old = byTmdbId.get(item.tmdbId) || bySlug.get(item.slug);
        if (old) Object.assign(old,item,{slug:old.slug,platform:item.platform||[],published:true});
        else {
          if (usedSlugs.has(item.slug)) item.slug = `${item.slug}-${item.tmdbId}`;
          usedSlugs.add(item.slug);
          existing.push(item);
        }
      }
      await save('series.json',existing);
      await syncPlatformCatalog(existing);
      if (rankingId) {
        const rankingFile = path.join(dataDir,'rankings.json');
        const rankings = JSON.parse(await fs.readFile(rankingFile,'utf8'));
        const idsForRanking = imported.slice(0,10).map(s=>existing.find(entry=>Number(entry.tmdbId)===s.tmdbId)?.slug || s.slug);
        const idx = rankings.findIndex(r=>r.id===rankingId);
        const rank = {id:rankingId,title:rankingTitle||'Top 10 '+rankingId,description:rankingDescription||'Ranked using TMDB data. Updated '+new Date().toISOString().slice(0,10)+'.',series:idsForRanking,published:true,updatedAt:new Date().toISOString(),source:'TMDB'};
        if (idx>=0) rankings[idx]={...rankings[idx],...rank};
        else rankings.push(rank);
        await save('rankings.json',rankings);
      }
      return send(res,200,{ok:true,imported:imported.length,totalSeries:existing.length,items:imported.map(s=>({id:s.tmdbId,title:s.title,slug:s.slug}))});
    }

    // Refresh every already-imported TMDB series with current metadata, trailers and Pakistan availability.
    if (url.pathname === '/api/tmdb-sync-all' && req.method === 'POST') {
      const credentials = getTmdbCredentials();
      const existing = JSON.parse(await fs.readFile(path.join(dataDir, 'series.json'), 'utf8'));
      const targets = existing.filter(item => Number.isInteger(Number(item.tmdbId)) && Number(item.tmdbId) > 0);
      const refreshed = [];
      for (let i = 0; i < targets.length; i += 3) {
        const batch = await Promise.all(targets.slice(i, i + 3).map(item => importTmdbSeries(item.tmdbId, credentials)));
        for (const item of batch) {
          const current = existing.find(entry => Number(entry.tmdbId) === item.tmdbId);
          if (!current) continue;
          const preserved = {
            slug: current.slug,
            featured: current.featured || false,
            published: current.published,
            seoTitle: current.seoTitle,
            seoDescription: current.seoDescription
          };
          Object.assign(current, item, preserved);
          refreshed.push({ title: current.title, providers: current.watchProviders?.providers?.length || 0 });
        }
      }
      await save('series.json', existing);
      await syncPlatformCatalog(existing);
      return send(res, 200, {
        ok: true,
        refreshed: refreshed.length,
        totalSeries: existing.length,
        region: 'PK',
        items: refreshed
      });
    }

    // Import one TV series with full TMDB details.
    if (url.pathname === '/api/tmdb-import' && req.method === 'POST') {
      const { id } = await readBody(req);
      if (!id || !Number.isInteger(Number(id))) throw new Error('A valid TMDB series ID is required');
      const item = await importTmdbSeries(id,getTmdbCredentials());
      return send(res,200,{item});
    }

    // Unknown route.
    return send(res, 404, {
      error: 'Not found'
    });

  } catch (error) {
    return send(res, 400, {
      error: error.message || 'Request failed'
    });
  }
});

// Start server on localhost only.
server.listen(port, '127.0.0.1', () => {
  console.log(
    `SeriesHub local admin utility: http://127.0.0.1:${port} (localhost only)`
  );
});
