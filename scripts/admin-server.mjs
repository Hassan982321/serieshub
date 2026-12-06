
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

      if (r.series.length > 50) {
        throw new Error(`Ranking ${r.id} has more than 50 positions`);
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
