import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = await fs.readFile(path.join(root, 'admin', 'index.html'), 'utf8');
const match = html.match(/<script>([\\s\\S]*?)<\\/script>/);
if (!match) {
  console.error('Admin Studio script was not found.');
  process.exit(1);
}
try {
  // Compile only; do not execute the browser-only admin script in Node.
  // eslint-disable-next-line no-new-func
  new Function(match[1]);
  console.log('Admin Studio script syntax passed.');
} catch (error) {
  console.error('Admin Studio script syntax failed:', error);
  process.exit(1);
}
