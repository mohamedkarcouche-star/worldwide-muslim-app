
const SHELL='shell-84dd60388262',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-e83e2db594f6b4a97b1f23eae7cd0b5f.js","/worldwide-muslim-app/_expo/static/js/web/[id]-4ff8fe8a5facd35003528e0962723235.js","/worldwide-muslim-app/_expo/static/js/web/__common-e028ae0e4b6d02047af2256d93ff61f5.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-648955b2280d2c528aa1c81ef308058a.js","/worldwide-muslim-app/_expo/static/js/web/_layout-8d26f57f2b7212d2d287c8fd00c6a002.js","/worldwide-muslim-app/_expo/static/js/web/entry-8af9e916f48236f57a49e3a227987698.js","/worldwide-muslim-app/_expo/static/js/web/hadith-7037d999c8e43f56a5aee2c41b611229.js","/worldwide-muslim-app/_expo/static/js/web/index-d4bd777b5d271125045252a40f20b2cb.js","/worldwide-muslim-app/_expo/static/js/web/quran-7c51c23bfc3c9eedef28e8a65795aa7f.js","/worldwide-muslim-app/_expo/static/js/web/settings-4fa0ec1f65b18856f783f25d7de9847b.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-53744ed5edeb4f504f77ab4062a49878.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-c1939996a35783d31b7a1e243578fe2b.js","/worldwide-muslim-app/_expo/static/js/web/ar-d06bf8e0db4d9fbb6cdb4e52f77e7b1c.js","/worldwide-muslim-app/_expo/static/js/web/ar-e786605eab06af0469706b0544f34b5c.js","/worldwide-muslim-app/_expo/static/js/web/en-711f4fdc20d2290651dca78ebf7dcd67.js","/worldwide-muslim-app/_expo/static/js/web/en-957149a937babb929c3d7d334b073bf5.js","/worldwide-muslim-app/_expo/static/js/web/en-97e83b28b0d8c190274a655e86fc2883.js","/worldwide-muslim-app/_expo/static/js/web/fr-ab31f6d19ff3219c5abd380227be6bf8.js","/worldwide-muslim-app/_expo/static/js/web/fr-af993f3303308bd731c02da6ccec122c.js","/worldwide-muslim-app/_expo/static/js/web/fr-cf7675ece729785908a411a33088c605.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-c1939996a35783d31b7a1e243578fe2b.js","/worldwide-muslim-app/_expo/static/js/web/ar-d06bf8e0db4d9fbb6cdb4e52f77e7b1c.js","/worldwide-muslim-app/_expo/static/js/web/ar-e786605eab06af0469706b0544f34b5c.js","/worldwide-muslim-app/_expo/static/js/web/bn-f131bccccb5b7134ad34e2bea1a3ac59.js","/worldwide-muslim-app/_expo/static/js/web/en-711f4fdc20d2290651dca78ebf7dcd67.js","/worldwide-muslim-app/_expo/static/js/web/en-957149a937babb929c3d7d334b073bf5.js","/worldwide-muslim-app/_expo/static/js/web/en-97e83b28b0d8c190274a655e86fc2883.js","/worldwide-muslim-app/_expo/static/js/web/es-55bfec83e80c0bf6a813ee06f9175493.js","/worldwide-muslim-app/_expo/static/js/web/fr-ab31f6d19ff3219c5abd380227be6bf8.js","/worldwide-muslim-app/_expo/static/js/web/fr-af993f3303308bd731c02da6ccec122c.js","/worldwide-muslim-app/_expo/static/js/web/fr-cf7675ece729785908a411a33088c605.js","/worldwide-muslim-app/_expo/static/js/web/id-3099516e7cec6f7e687713edca65dadc.js","/worldwide-muslim-app/_expo/static/js/web/ru-10dc246381da5d14ec069708f3bfdab2.js","/worldwide-muslim-app/_expo/static/js/web/sv-4a8ea448879175e855da2ff22748460a.js","/worldwide-muslim-app/_expo/static/js/web/tr-dac2e84285aa9fdfdd96956f9056ea59.js","/worldwide-muslim-app/_expo/static/js/web/ur-a126bc5eb7f1ea134b449dd828a02c86.js","/worldwide-muslim-app/_expo/static/js/web/zh-49d3c13c0b88f0f4e55f8137bf030b41.js"]);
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
