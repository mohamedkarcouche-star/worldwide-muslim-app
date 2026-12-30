// Exporte la version web puis la rend installable et utilisable hors ligne.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const base = (process.env.WEB_BASE ?? '').replace(/\/$/, '');
const dist = new URL('../dist', import.meta.url).pathname;
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--clear', '--output-dir', dist], { stdio: 'inherit', env: { ...process.env, WEB_BASE: base } });

// Le nom change avec le dessin : les téléphones ne gardent pas l'ancienne icône en mémoire.
const iconFile = new URL('../assets/icon.png', import.meta.url);
const icon = `icon-${createHash('md5').update(readFileSync(iconFile)).digest('hex').slice(0, 8)}.png`;
copyFileSync(iconFile, join(dist, icon));
writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify({
  name: 'Worldwide Muslim App', short_name: 'Muslim App', start_url: `${base}/`, scope: `${base}/`, id: `${base}/`,
  display: 'standalone', background_color: '#1A1240', theme_color: '#1A1240',
  icons: [{ src: `${base}/${icon}`, sizes: '1024x1024', type: 'image/png', purpose: 'any' }],
}));

const boot = `
// Refuse d'être affichée dans la page d'un autre site (faux boutons par-dessus l'app).
if(self!==top)document.documentElement.style.display='none';
if('serviceWorker'in navigator)addEventListener('load',function(){
  navigator.serviceWorker.register('${base}/sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(r){r.active.postMessage('warm')}).catch(function(){});
});
`;
// Le navigateur n'exécute que les fichiers de l'app et ne parle qu'aux adresses listées ici.
const policy = [
  "default-src 'none'", `script-src 'self' 'sha256-${createHash('sha256').update(boot).digest('base64')}'`, "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self' data:", "media-src 'self' data: blob: https://everyayah.com",
  "connect-src 'self' data: blob: https://raw.githubusercontent.com", "worker-src 'self'", "manifest-src 'self'", "base-uri 'none'", "form-action 'none'",
].join('; ');
const head = `
<link rel="manifest" href="${base}/manifest.webmanifest">
<link rel="apple-touch-icon" href="${base}/${icon}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Muslim App">
<style>body{background:#F1EEF8}@media(prefers-color-scheme:dark){body{background:#120D26}}</style>
<script>${boot}</script>
`;
const indexPath = join(dist, 'index.html');
let html = readFileSync(indexPath, 'utf8');
if (!/<meta name="viewport"[^>]*>/.test(html) || !html.includes('</head>')) throw new Error('index.html inattendu');
html = html.replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">').replace(/<meta charset="utf-8" ?\/>/, `$&\n<meta http-equiv="Content-Security-Policy" content="${policy}">\n<meta name="referrer" content="no-referrer">`).replace('</head>', () => `${head}</head>`);
if (!html.includes('Content-Security-Policy')) throw new Error('protection absente');
writeFileSync(indexPath, html);
copyFileSync(indexPath, join(dist, '404.html')); // GitHub Pages : liens directs vers un écran
writeFileSync(join(dist, '.nojekyll'), ''); // sinon le dossier _expo est ignoré

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const files = walk(dist).map((f) => relative(dist, f).split(sep).join('/')).filter((f) => !/^(404\.html|index\.html|\.nojekyll|metadata\.json|sw\.js)$|\.map$/.test(f));
const text = (f) => /\/(ar|fr|en|es|tr|id|ur|ru|bn|zh|sv)-[0-9a-f]+\.js$/.exec(f)?.[1];
const shell = files.filter((f) => !text(f) && /\.(js|css|ttf|ico|webmanifest)$|^icon-\w+\.png$/.test(f));
const data = files.filter((f) => ['ar', 'fr', 'en'].includes(text(f)));
const version = createHash('sha256').update(html + shell.join()).digest('hex').slice(0, 12);
const urls = (list) => JSON.stringify(list.map((f) => new URL(`${base}/${f}`, 'https://x').pathname));

writeFileSync(join(dist, 'sw.js'), `
const SHELL='shell-${version}',DATA='data',HOME='${base}/';
const shell=${urls(shell)};
const warm=${urls(data)};
const known=new Set(${urls(files.filter(text))});
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll([HOME,...shell].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  let update=false;
  for(const k of await caches.keys())if(k.startsWith('shell-')&&k!==SHELL){update=true;await caches.delete(k);}
  const c=await caches.open(DATA);
  for(const r of await c.keys())if(!known.has(new URL(r.url).pathname))await c.delete(r);
  await self.clients.claim();
  // Mise à jour : recharge l'app ouverte pour montrer la nouvelle version tout de suite.
  if(update)for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{});
})()));
// Textes du Coran et des hadiths : téléchargés en arrière-plan, repris à chaque ouverture s'il en manque.
self.addEventListener('message',e=>{if(e.data==='warm')e.waitUntil((async()=>{
  const c=await caches.open(DATA);
  for(const u of warm)if(!await c.match(u))await c.add(u).catch(()=>{});
})())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(HOME)||/\\.(mp3|wav)$/.test(u.pathname))return;
  if(e.request.mode==='navigate'){e.respondWith(caches.match(HOME).then(r=>r||fetch(e.request)));return;}
  e.respondWith(caches.match(u.pathname).then(hit=>hit||fetch(e.request).then(r=>{
    if(r.ok&&known.has(u.pathname)){const copy=r.clone();e.waitUntil(caches.open(DATA).then(c=>c.put(e.request,copy)));}
    return r;
  })));
});
`);
console.log(`Prêt : ${shell.length} fichiers d'application, ${data.length} textes hors ligne.`);
