// 只給「預覽版」用：把 BASE_PATH=/__B__ 建出來的絕對路徑改成相對路徑，
// 目錄連結補上 index.html，讓網站放在任何資料夾都能點。部署 GitHub Pages 用不到它。
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';

const dist = new URL('../dist', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

let n = 0;
for (const file of walk(dist).filter((f) => f.endsWith('.html'))) {
  const depth = relative(dist, dirname(file)).split(sep).filter(Boolean).length;
  const rel = depth ? '../'.repeat(depth) : './';
  const html = readFileSync(file, 'utf8').replace(/\/__B__(\/[^"'&\s<>()]*)/g, (_, p) => {
    const path = p.slice(1);
    return rel + (p.endsWith('/') ? path + 'index.html' : path);
  });
  writeFileSync(file, html);
  n++;
}
console.log('relativized', n, 'pages');
