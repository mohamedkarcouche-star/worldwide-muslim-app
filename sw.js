
const SHELL='shell-07e25c4e13e1',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-6b25db18a671453322aed36d14d60806.js","/worldwide-muslim-app/_expo/static/js/web/[id]-949b2bfd94ab322e4043eb280b9122eb.js","/worldwide-muslim-app/_expo/static/js/web/__common-5dcbeba3731df80a68edcceb22512798.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-0ee0b6887a7b8600b74290bb3bc6d2ff.js","/worldwide-muslim-app/_expo/static/js/web/_layout-8c348406ff929feed2ed9240abf8608a.js","/worldwide-muslim-app/_expo/static/js/web/calendar-491fe003f299c3709128e5ba49c494e2.js","/worldwide-muslim-app/_expo/static/js/web/entry-0fb1a71568f506249259ddf315bea4b0.js","/worldwide-muslim-app/_expo/static/js/web/hadith-52f627f98227903e9256be286e671d68.js","/worldwide-muslim-app/_expo/static/js/web/index-3dfa47c3563e00481d0982e99d91f339.js","/worldwide-muslim-app/_expo/static/js/web/quran-6b41685acf02af8ca90f24c5cda09c35.js","/worldwide-muslim-app/_expo/static/js/web/scenery-e790fcb88e961311534d9cea5b5b907b.js","/worldwide-muslim-app/_expo/static/js/web/screen-4d9392e5bc0f6cb340426dde03297911.js","/worldwide-muslim-app/_expo/static/js/web/settings-9e683e660c3f416c9e396b71ec1dc97d.js","/worldwide-muslim-app/_expo/static/js/web/share-581f5e35e0bb51245fac9090d3bef48b.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-994429429947751504e6f207df28ca9d.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon-dc65bd6e.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-45f88ee7988d526c59b15bd77bd9b659.js","/worldwide-muslim-app/_expo/static/js/web/ar-c85e667cd26e0f8d3d9eb5db05d076cd.js","/worldwide-muslim-app/_expo/static/js/web/ar-ee83b0dcd53a29ce906eb818365656ed.js","/worldwide-muslim-app/_expo/static/js/web/en-5376e1ce449d30a1af25b895c394c413.js","/worldwide-muslim-app/_expo/static/js/web/en-e72fc8e97fd1e9e47caf2571932e095e.js","/worldwide-muslim-app/_expo/static/js/web/en-ef4b287c062cca0c7b357349194ad835.js","/worldwide-muslim-app/_expo/static/js/web/fr-0b9c3393261b875dafca93f3960f333d.js","/worldwide-muslim-app/_expo/static/js/web/fr-739e5d36707b894d16ba38228af9c0bc.js","/worldwide-muslim-app/_expo/static/js/web/fr-ace78d7fae02746d8b522a245910b4c1.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-45f88ee7988d526c59b15bd77bd9b659.js","/worldwide-muslim-app/_expo/static/js/web/ar-c85e667cd26e0f8d3d9eb5db05d076cd.js","/worldwide-muslim-app/_expo/static/js/web/ar-ee83b0dcd53a29ce906eb818365656ed.js","/worldwide-muslim-app/_expo/static/js/web/bn-5eef41ed73cfcad6e6dab8f6085d8d33.js","/worldwide-muslim-app/_expo/static/js/web/en-5376e1ce449d30a1af25b895c394c413.js","/worldwide-muslim-app/_expo/static/js/web/en-e72fc8e97fd1e9e47caf2571932e095e.js","/worldwide-muslim-app/_expo/static/js/web/en-ef4b287c062cca0c7b357349194ad835.js","/worldwide-muslim-app/_expo/static/js/web/es-1a64bfa3973ba05bd042fc149ab9cb98.js","/worldwide-muslim-app/_expo/static/js/web/fr-0b9c3393261b875dafca93f3960f333d.js","/worldwide-muslim-app/_expo/static/js/web/fr-739e5d36707b894d16ba38228af9c0bc.js","/worldwide-muslim-app/_expo/static/js/web/fr-ace78d7fae02746d8b522a245910b4c1.js","/worldwide-muslim-app/_expo/static/js/web/id-cf7cd6bc7cda98e966efd15e6e5e3d3e.js","/worldwide-muslim-app/_expo/static/js/web/ru-42c58ce3654225717c92934170d9e373.js","/worldwide-muslim-app/_expo/static/js/web/sv-ade9474e7f601c740e4e9e2afa8ed15f.js","/worldwide-muslim-app/_expo/static/js/web/tr-87b0f9461a39eb744f3b0cd283b17744.js","/worldwide-muslim-app/_expo/static/js/web/ur-f1fade3755f1b39054f57be8e332a2cb.js","/worldwide-muslim-app/_expo/static/js/web/zh-6e33d701611762c3a05c6418c28d5cec.js"]);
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
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(HOME)||/\.(mp3|wav)$/.test(u.pathname))return;
  if(e.request.mode==='navigate'){e.respondWith(caches.match(HOME).then(r=>r||fetch(e.request)));return;}
  e.respondWith(caches.match(u.pathname).then(hit=>hit||fetch(e.request).then(r=>{
    if(r.ok&&known.has(u.pathname)){const copy=r.clone();e.waitUntil(caches.open(DATA).then(c=>c.put(e.request,copy)));}
    return r;
  })));
});
