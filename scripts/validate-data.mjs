import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = async (name) => JSON.parse(await fs.readFile(path.join(root, 'data', name), 'utf8'));
const [series, rankings, genres, platforms, settings] = await Promise.all(
  ['series.json', 'rankings.json', 'genres.json', 'platforms.json', 'settings.json'].map(read)
);

const errors = [];
const slugs = new Set();
const ids = new Set();

for (const item of series) {
  if (!item.id || !item.slug || !item.title || !Array.isArray(item.genres) || typeof item.published !== 'boolean') {
    errors.push(`Invalid series record: ${item.title || item.id || '(untitled)'}`);
    continue;
  }
  if (slugs.has(item.slug)) errors.push(`Duplicate series slug: ${item.slug}`);
  if (ids.has(item.id)) errors.push(`Duplicate series id: ${item.id}`);
  slugs.add(item.slug);
  ids.add(item.id);

  if (item.rating !== undefined && (typeof item.rating !== 'number' || item.rating < 0 || item.rating > 10)) {
    errors.push(`${item.slug}: rating must be between 0 and 10`);
  }
  for (const field of ['sourceUrl', 'watchUrl', 'trailerUrl', 'imageSource']) {
    if (item[field] && !/^https:\/\//i.test(item[field])) errors.push(`${item.slug}: ${field} must use HTTPS`);
  }
  for (const field of ['posterPath', 'backdropPath']) {
    if (item[field] && !(item[field].startsWith('/') || /^https:\/\//i.test(item[field]))) {
      errors.push(`${item.slug}: ${field} must be a local path or HTTPS URL`);
    }
  }
  if (item.published && (!item.overview || item.overview.length < 35)) {
    errors.push(`${item.slug}: published synopsis is too short to be useful`);
  }
}

const genreIds = new Set(genres.map((item) => item.id));
for (const item of series) for (const genre of item.genres) {
  if (!genreIds.has(genre)) errors.push(`${item.slug}: unknown genre ${genre}`);
}
const platformIds = new Set(platforms.map((item) => item.id));
for (const item of series) for (const platform of item.platform || []) {
  if (!platformIds.has(platform)) errors.push(`${item.slug}: unknown platform ${platform}`);
}

for (const ranking of rankings) {
  if (!ranking.id || !ranking.title || !Array.isArray(ranking.series)) {
    errors.push('Invalid ranking record');
    continue;
  }
  if (ranking.series.length > 50) errors.push(`${ranking.id}: more than 50 positions`);
  for (const slug of ranking.series) if (!slugs.has(slug)) errors.push(`${ranking.id}: unknown series slug ${slug}`);
  if (ranking.updatedAt && Number.isNaN(Date.parse(ranking.updatedAt))) errors.push(`${ranking.id}: invalid updatedAt date`);
}
if (!settings.siteUrl.startsWith('https://')) errors.push('settings.siteUrl must be HTTPS');

if (errors.length) {
  console.error('Content validation failed:\n' + errors.map((error) => '- ' + error).join('\n'));
  process.exit(1);
}

const published = series.filter((item) => item.published).length;
const drafts = series.length - published;
console.log(`Content validation passed: ${series.length} series (${published} published, ${drafts} drafts), ${rankings.length} ranking lists, ${genres.length} genres, ${platforms.length} platforms.`);
