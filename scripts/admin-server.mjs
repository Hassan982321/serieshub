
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

    // Import TV series details from TMDB.
    if (url.pathname === '/api/tmdb-import' && req.method === 'POST') {
      const { id } = await readBody(req);

      if (!id || !Number.isInteger(Number(id))) {
        throw new Error('A valid TMDB series ID is required');
      }

      const credentials = getTmdbCredentials();
      const base = `https://api.themoviedb.org/3/tv/${Number(id)}`;

      const query = credentials.key
        ? `?api_key=${encodeURIComponent(credentials.key)}`
        : '';

      const [d, credits, videos] = await Promise.all([
        tmdbGet(`${base}${query}`, credentials),
        tmdbGet(`${base}/credits${query}`, credentials),
        tmdbGet(`${base}/videos${query}`, credentials)
      ]);

      const slug = d.name
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const trailer = videos.results?.find(
        v => v.site === 'YouTube' && v.type === 'Trailer'
      );

      const item = {
        id: `tmdb-${id}`,
        tmdbId: Number(id),
        slug,
        title: d.name,
        originalTitle: d.original_name,
        overview: d.overview || '',
        tagline: d.tagline || '',
        posterPath: d.poster_path,
        backdropPath: d.backdrop_path,
        releaseDate: d.first_air_date,
        genres: (d.genres || []).map(g =>
          g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        ),
        rating: d.vote_average,
        ratingSource: 'TMDB',
        numberOfSeasons: d.number_of_seasons,
        numberOfEpisodes: d.number_of_episodes,
        countries: d.origin_country || [],
        languages: [d.original_language || ''].filter(Boolean),
        creators: (d.created_by || []).map(x => x.name),
        cast: (credits.cast || []).slice(0, 20).map(x => ({
          id: x.id,
          name: x.name,
          character: x.character,
          profilePath: x.profile_path
        })),
        crew: (credits.crew || [])
          .filter(x =>
            ['Director', 'Writer', 'Executive Producer'].includes(x.job)
          )
          .slice(0, 20)
          .map(x => ({
            name: x.name,
            job: x.job,
            department: x.department
          })),
        productionCompanies: (d.production_companies || []).map(x => x.name),
        trailerUrl: trailer
          ? `https://www.youtube.com/watch?v=${trailer.key}`
          : undefined,
        platform: [],
        featured: false,
        published: false
      };

      return send(res, 200, { item });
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
