
const SHELL='shell-70bf93ec9095',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-b329511b88cc413a1354fd8eeed5f3cf.js","/worldwide-muslim-app/_expo/static/js/web/[id]-e52b97d2c11d90e62c76efe256a58ac1.js","/worldwide-muslim-app/_expo/static/js/web/__common-59d693782bede8b251c834507ea82939.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-16eecf713af636a48a2bd626d2c47043.js","/worldwide-muslim-app/_expo/static/js/web/_layout-8bf063ddb402d026dab49159c4836d2e.js","/worldwide-muslim-app/_expo/static/js/web/entry-8f0e1e02f50faf919bba9ef6e1e7d2fd.js","/worldwide-muslim-app/_expo/static/js/web/hadith-28019ef8d74c07d4f424952b6d01b031.js","/worldwide-muslim-app/_expo/static/js/web/index-40b219eb43f85ac4c6602be017098d29.js","/worldwide-muslim-app/_expo/static/js/web/quran-6632d27d1073c1423eeb48c0959d5ed7.js","/worldwide-muslim-app/_expo/static/js/web/settings-5dcd6a10a1b920f76fe5e67e5feaef1f.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-7f4cdc59fa58192272a12e11721a7087.js","/worldwide-muslim-app/_expo/static/js/web/ar-c9837bd21098658dd22101efc4344af8.js","/worldwide-muslim-app/_expo/static/js/web/ar-f8957ea95a4a87aa725deb02bf9c343f.js","/worldwide-muslim-app/_expo/static/js/web/en-4428d0e1654f9ce6165332bef4356941.js","/worldwide-muslim-app/_expo/static/js/web/en-5bc99c4e92adc7f08b0f7cc02336b374.js","/worldwide-muslim-app/_expo/static/js/web/en-c5546136ed02fffc5f1f7c90bb4f29bd.js","/worldwide-muslim-app/_expo/static/js/web/fr-50fa6a0dd55e23832108ea267b6080ff.js","/worldwide-muslim-app/_expo/static/js/web/fr-79657db145669f3946627ed33ef1fed5.js","/worldwide-muslim-app/_expo/static/js/web/fr-e3d465af3fcd1de1ef85f0d20d0e6019.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-7f4cdc59fa58192272a12e11721a7087.js","/worldwide-muslim-app/_expo/static/js/web/ar-c9837bd21098658dd22101efc4344af8.js","/worldwide-muslim-app/_expo/static/js/web/ar-f8957ea95a4a87aa725deb02bf9c343f.js","/worldwide-muslim-app/_expo/static/js/web/bn-7285493e12c857e2b31fae9b63a6a1bb.js","/worldwide-muslim-app/_expo/static/js/web/en-4428d0e1654f9ce6165332bef4356941.js","/worldwide-muslim-app/_expo/static/js/web/en-5bc99c4e92adc7f08b0f7cc02336b374.js","/worldwide-muslim-app/_expo/static/js/web/en-c5546136ed02fffc5f1f7c90bb4f29bd.js","/worldwide-muslim-app/_expo/static/js/web/es-48ea13c855f7ebc8073504ac415cdecc.js","/worldwide-muslim-app/_expo/static/js/web/fr-50fa6a0dd55e23832108ea267b6080ff.js","/worldwide-muslim-app/_expo/static/js/web/fr-79657db145669f3946627ed33ef1fed5.js","/worldwide-muslim-app/_expo/static/js/web/fr-e3d465af3fcd1de1ef85f0d20d0e6019.js","/worldwide-muslim-app/_expo/static/js/web/id-fb91f50e9fbb7d43938101cc6bee88cc.js","/worldwide-muslim-app/_expo/static/js/web/ru-9e9e4f593aa2aa5ff60a58b2df8c6818.js","/worldwide-muslim-app/_expo/static/js/web/sv-9e467de6bd12483d5e5f3456a369d9a0.js","/worldwide-muslim-app/_expo/static/js/web/tr-4ea350afcce29773f5fd2f1d2a9af6f9.js","/worldwide-muslim-app/_expo/static/js/web/ur-bc9294c938a90371e745750514f360ad.js","/worldwide-muslim-app/_expo/static/js/web/zh-752d222184dfd177b1efcb6460464144.js"]);
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll([HOME,...shell].map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('shell-')&&k!==SHELL)await caches.delete(k);
  const c=await caches.open(DATA);
  for(const r of await c.keys())if(!known.has(new URL(r.url).pathname))await c.delete(r);
  await self.clients.claim();
})()));
// Textes du Coran et des hadiths : téléchargés en arrière-plan, repris à chaque ouverture s'il en manque.
self.addEventListener('message',e=>{if(e.data==='warm')e.waitUntil((async()=>{
  const c=await caches.open(DATA);
  for(const u of warm)if(!await c.match(u))await c.add(u).catch(()=>{});
})())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(HOME))return;
  if(e.request.mode==='navigate'){e.respondWith(caches.match(HOME).then(r=>r||fetch(e.request)));return;}
  e.respondWith(caches.match(u.pathname).then(hit=>hit||fetch(e.request).then(r=>{
    if(r.ok&&known.has(u.pathname)){const copy=r.clone();e.waitUntil(caches.open(DATA).then(c=>c.put(e.request,copy)));}
    return r;
  })));
});
