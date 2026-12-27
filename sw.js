
const SHELL='shell-4fa2974f582e',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-03320b39261966f5cf76214e39baf27b.js","/worldwide-muslim-app/_expo/static/js/web/[id]-451c7c837c33db0540f58a263e6f53a3.js","/worldwide-muslim-app/_expo/static/js/web/__common-830e23109a6d083abdeb54ac44330f25.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-19e7cfebf4847ee47dc1b02d306fd76e.js","/worldwide-muslim-app/_expo/static/js/web/_layout-e49609d58bba156e70d2797e486bfd2e.js","/worldwide-muslim-app/_expo/static/js/web/entry-2060df810b3ccc99f2e5b61d5d9d8ddb.js","/worldwide-muslim-app/_expo/static/js/web/hadith-8313099a55ad3a975827b25775a740ad.js","/worldwide-muslim-app/_expo/static/js/web/index-0e6ced68175dfdd9fb8a7d534336f330.js","/worldwide-muslim-app/_expo/static/js/web/quran-6135030b8be3a5fb388589cec26cb4a2.js","/worldwide-muslim-app/_expo/static/js/web/scenery-19f6ee0f41a638da99a278278b955010.js","/worldwide-muslim-app/_expo/static/js/web/screen-ea94f96465c99c1c1b42d248edf517f2.js","/worldwide-muslim-app/_expo/static/js/web/settings-89346a157b5b5db58514a0f13a2f357c.js","/worldwide-muslim-app/_expo/static/js/web/share-3b91ba0375ab028538f4b9cd63c9c596.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-e963943e767c37d9a71bc409f1898177.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon-dc65bd6e.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-2da0a496c1249ecd8eeaccb055247e59.js","/worldwide-muslim-app/_expo/static/js/web/ar-63e95480b1b06736f5130fad04349726.js","/worldwide-muslim-app/_expo/static/js/web/ar-e157d68e0f6ef0e411f7ce7151bde082.js","/worldwide-muslim-app/_expo/static/js/web/en-577837eb83958d50a40fa76d819ee498.js","/worldwide-muslim-app/_expo/static/js/web/en-785e818a061533b614149d6ae9761f4b.js","/worldwide-muslim-app/_expo/static/js/web/en-c31fd8000f608c63ef8aca2a9cbbec7a.js","/worldwide-muslim-app/_expo/static/js/web/fr-4bdd69694c11f7d9aa71e7067ac18465.js","/worldwide-muslim-app/_expo/static/js/web/fr-a44e531b27b5c675d641661d7ac250ee.js","/worldwide-muslim-app/_expo/static/js/web/fr-fa36e37a77776e50637f303353b9bd52.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-2da0a496c1249ecd8eeaccb055247e59.js","/worldwide-muslim-app/_expo/static/js/web/ar-63e95480b1b06736f5130fad04349726.js","/worldwide-muslim-app/_expo/static/js/web/ar-e157d68e0f6ef0e411f7ce7151bde082.js","/worldwide-muslim-app/_expo/static/js/web/bn-0f571d21cf7ff952a6e46abeef07790d.js","/worldwide-muslim-app/_expo/static/js/web/en-577837eb83958d50a40fa76d819ee498.js","/worldwide-muslim-app/_expo/static/js/web/en-785e818a061533b614149d6ae9761f4b.js","/worldwide-muslim-app/_expo/static/js/web/en-c31fd8000f608c63ef8aca2a9cbbec7a.js","/worldwide-muslim-app/_expo/static/js/web/es-e7b897a636c63b61a29588ddab8907ab.js","/worldwide-muslim-app/_expo/static/js/web/fr-4bdd69694c11f7d9aa71e7067ac18465.js","/worldwide-muslim-app/_expo/static/js/web/fr-a44e531b27b5c675d641661d7ac250ee.js","/worldwide-muslim-app/_expo/static/js/web/fr-fa36e37a77776e50637f303353b9bd52.js","/worldwide-muslim-app/_expo/static/js/web/id-ca4c700db1bafed4a91d45f1382216f4.js","/worldwide-muslim-app/_expo/static/js/web/ru-88f307fc93185ad549c4f52489cd615c.js","/worldwide-muslim-app/_expo/static/js/web/sv-504c3a8f8c8d225d827cd09fa4bbac6c.js","/worldwide-muslim-app/_expo/static/js/web/tr-e86abe72f7fb504f7759abce6293a5ab.js","/worldwide-muslim-app/_expo/static/js/web/ur-e931dcbdfb2a0ad9f1a345211dc42e6d.js","/worldwide-muslim-app/_expo/static/js/web/zh-de20ae4cf030478c146b424324a5063f.js"]);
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
