
const SHELL='shell-c669a1ba0f6a',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-4c63663ce1080967502b1456ed06324d.js","/worldwide-muslim-app/_expo/static/js/web/[id]-20bfb14d144a90ae1d09224cd2ba7764.js","/worldwide-muslim-app/_expo/static/js/web/__common-780b3cd62b2c06260e70dbd961b10e4c.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-21bd72a3fdb84f3e06134ebbb0f34d80.js","/worldwide-muslim-app/_expo/static/js/web/_layout-648955b2280d2c528aa1c81ef308058a.js","/worldwide-muslim-app/_expo/static/js/web/entry-046618900b1370998816f62ac11ae1fa.js","/worldwide-muslim-app/_expo/static/js/web/hadith-7037d999c8e43f56a5aee2c41b611229.js","/worldwide-muslim-app/_expo/static/js/web/index-8718ddd421b54bd788bec6719d6d09e6.js","/worldwide-muslim-app/_expo/static/js/web/quran-92388a5a68c83be9f3ad789b821a7caa.js","/worldwide-muslim-app/_expo/static/js/web/settings-6626ccaf38ba2a262c9b7f72ba117151.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-e96f2f8b9bd56f2283d995ec4e3b4fb8.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon-dc65bd6e.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-19e2b3e8ae26d46cb914afff93518d5e.js","/worldwide-muslim-app/_expo/static/js/web/ar-4d0e464f0cab846f7f289e59016578ae.js","/worldwide-muslim-app/_expo/static/js/web/ar-62a14f4a4722350ce397d25898705a1e.js","/worldwide-muslim-app/_expo/static/js/web/en-598ce2debd278ac6746861d2db36e7f8.js","/worldwide-muslim-app/_expo/static/js/web/en-5a8f45885f7c8bc683173235ea991dc6.js","/worldwide-muslim-app/_expo/static/js/web/en-ac5144f6a1cdfd0f67ec8b5432a71794.js","/worldwide-muslim-app/_expo/static/js/web/fr-23e3ef51ccbc899f5fb6fbc723dd69fd.js","/worldwide-muslim-app/_expo/static/js/web/fr-674dfe346c9ea9fff60d57d5dcb758f9.js","/worldwide-muslim-app/_expo/static/js/web/fr-de973c64783037ce9f92d4aa5070fb5d.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-19e2b3e8ae26d46cb914afff93518d5e.js","/worldwide-muslim-app/_expo/static/js/web/ar-4d0e464f0cab846f7f289e59016578ae.js","/worldwide-muslim-app/_expo/static/js/web/ar-62a14f4a4722350ce397d25898705a1e.js","/worldwide-muslim-app/_expo/static/js/web/bn-02c64ba7e1ce4456caac8721884bb799.js","/worldwide-muslim-app/_expo/static/js/web/en-598ce2debd278ac6746861d2db36e7f8.js","/worldwide-muslim-app/_expo/static/js/web/en-5a8f45885f7c8bc683173235ea991dc6.js","/worldwide-muslim-app/_expo/static/js/web/en-ac5144f6a1cdfd0f67ec8b5432a71794.js","/worldwide-muslim-app/_expo/static/js/web/es-febdf72a6837f0dbd71c47b166ddb0d1.js","/worldwide-muslim-app/_expo/static/js/web/fr-23e3ef51ccbc899f5fb6fbc723dd69fd.js","/worldwide-muslim-app/_expo/static/js/web/fr-674dfe346c9ea9fff60d57d5dcb758f9.js","/worldwide-muslim-app/_expo/static/js/web/fr-de973c64783037ce9f92d4aa5070fb5d.js","/worldwide-muslim-app/_expo/static/js/web/id-9339afe0ce59c5b44731248de1ed4a2d.js","/worldwide-muslim-app/_expo/static/js/web/ru-779954d523f6ea3582f54c44605a5d27.js","/worldwide-muslim-app/_expo/static/js/web/sv-cfd8e1643378d4c52da0df3f34db3328.js","/worldwide-muslim-app/_expo/static/js/web/tr-7c674bce7453ff422ba30d5c623ee7f1.js","/worldwide-muslim-app/_expo/static/js/web/ur-c0fbe78efba7afad58689479970ca496.js","/worldwide-muslim-app/_expo/static/js/web/zh-531e6945f8bc576031b004514c0bdc7e.js"]);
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
