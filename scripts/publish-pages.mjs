// Copies the single-file build + recordings into docs/ (GitHub Pages: main /docs).
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const docs = path.join(root, 'docs');
const release = path.resolve(root, '../hebrew-kids-app-release');
fs.mkdirSync(path.join(docs, 'audio'), { recursive: true });
fs.copyFileSync(path.join(release, 'hebrew-kids-app.html'), path.join(docs, 'index.html'));
const swSrc = fs.readFileSync(path.join(root, 'scripts/pages-sw.js'), 'utf8');
const swVer = Date.now().toString(36);
fs.writeFileSync(path.join(docs, 'sw.js'), swSrc.replaceAll('__SW_VER__', swVer));
const src = path.join(root, 'public/audio');
const want = new Set(fs.readdirSync(src).filter((f) => f.endsWith('.mp3')));
for (const f of fs.readdirSync(path.join(docs, 'audio'))) if (!want.has(f)) fs.unlinkSync(path.join(docs, 'audio', f));
for (const f of want) fs.copyFileSync(path.join(src, f), path.join(docs, 'audio', f));
// the release folder gets the recordings too (open hebrew-kids-app.html next to its audio/ folder)
fs.mkdirSync(path.join(release, 'audio'), { recursive: true });
for (const f of want) fs.copyFileSync(path.join(src, f), path.join(release, 'audio', f));
if (fs.existsSync(path.join(src, 'manifest.json'))) {
  fs.copyFileSync(path.join(src, 'manifest.json'), path.join(docs, 'audio', 'manifest.json'));
  fs.copyFileSync(path.join(src, 'manifest.json'), path.join(release, 'audio', 'manifest.json'));
}
console.log(`✓ docs/index.html + docs/sw.js + ${want.size} recordings`);
