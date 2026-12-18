// Writes src/content/versions.json: a short content hash per file in public/content.
// The app adds it to each content URL (?v=hash), so when a Bible or book file changes,
// installed copies are replaced instead of staying stale in offline storage.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('public/content');
const out = {};
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  out[f] = crypto.createHash('sha1').update(fs.readFileSync(path.join(dir, f))).digest('hex').slice(0, 10);
}
fs.writeFileSync(path.resolve('src/content/versions.json'), JSON.stringify(out, null, 2) + '\n');
console.log('content versions:', out);
