// Renames the single-file build output and checks it has no external references.
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve('../hebrew-kids-app-release');
const src = path.join(dir, 'index.html');
const dst = path.join(dir, 'hebrew-kids-app.html');
fs.renameSync(src, dst);
const html = fs.readFileSync(dst, 'utf8');
const markup = html.replace(/<script[\s\S]*?<\/script>/g, '');
const ext = [...markup.matchAll(/(?:src|href)=["'](?!data:|#|https?:)([^"']+)["']/g)].map((m) => m[1]);
const urls = [...html.matchAll(/url\((?!["']?(?:data:|#|https?:))([^)]+)\)/g)].map((m) => m[1]);
if (ext.length || urls.length) {
  console.error('External references left in single file:', ext, urls);
  process.exit(1);
}
if (/registerSW/.test(html)) console.warn('warning: PWA registerSW code present');
console.log(`✓ ${dst} (${(fs.statSync(dst).size / 1024 / 1024).toFixed(2)} MB, fully self-contained)`);
