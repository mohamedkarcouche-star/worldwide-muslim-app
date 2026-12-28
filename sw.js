
const SHELL='shell-6d7e8193e7b2',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-458e784cbbecd8e46a0a0854799639c1.js","/worldwide-muslim-app/_expo/static/js/web/[id]-472dd770f91a8fe6b7d89b51d4c986b0.js","/worldwide-muslim-app/_expo/static/js/web/__common-32e2741f5ec89146cfa0278e47791b49.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-589ce0201335cc31178dc7edc1748c42.js","/worldwide-muslim-app/_expo/static/js/web/_layout-753f2ca5acc0af7a950c9f91d8fa6c4b.js","/worldwide-muslim-app/_expo/static/js/web/calendar-4b841ba955a26dce4258fad9b813d9e4.js","/worldwide-muslim-app/_expo/static/js/web/entry-0628716354a43ed8f57f0f2ba609484c.js","/worldwide-muslim-app/_expo/static/js/web/hadith-07ac251b4553d24aadf2688918d9f76b.js","/worldwide-muslim-app/_expo/static/js/web/index-a40bc59a90211dc052d2d4a16734f0bc.js","/worldwide-muslim-app/_expo/static/js/web/quran-8ed5463242510b83ed6c4f2262ac4c2b.js","/worldwide-muslim-app/_expo/static/js/web/scenery-5716f01899d421050a9fe5f814b07003.js","/worldwide-muslim-app/_expo/static/js/web/screen-eafa2d114a7e90fea31d073ee7f2b51d.js","/worldwide-muslim-app/_expo/static/js/web/settings-6ea753044a8db1b432e7e954c6ea93df.js","/worldwide-muslim-app/_expo/static/js/web/share-438ad7a7510aa5be0ab11fc8237826c0.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-66375199e68492965dd1833c7e500573.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon-dc65bd6e.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-3de54a2ea801d661322a76a25e0ba6ed.js","/worldwide-muslim-app/_expo/static/js/web/ar-513b1feae1704626d08f0e656612a7be.js","/worldwide-muslim-app/_expo/static/js/web/ar-d0764ef20f5bdd93f1773f21fe51164d.js","/worldwide-muslim-app/_expo/static/js/web/en-63fbb53d9c178a55ce11dba6adb0d28c.js","/worldwide-muslim-app/_expo/static/js/web/en-75fca5541bb10262222a8af1d42f79f9.js","/worldwide-muslim-app/_expo/static/js/web/en-d6696b4752e416b4ef81c09bdf944799.js","/worldwide-muslim-app/_expo/static/js/web/fr-48d3fe7479c5d4196dd8fd922d5baac9.js","/worldwide-muslim-app/_expo/static/js/web/fr-5c06a47d4cf8928e2686544bf8d5f8ad.js","/worldwide-muslim-app/_expo/static/js/web/fr-99ee2b4aacceb6b7c7c440aea7cfa5ff.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-3de54a2ea801d661322a76a25e0ba6ed.js","/worldwide-muslim-app/_expo/static/js/web/ar-513b1feae1704626d08f0e656612a7be.js","/worldwide-muslim-app/_expo/static/js/web/ar-d0764ef20f5bdd93f1773f21fe51164d.js","/worldwide-muslim-app/_expo/static/js/web/bn-7395959033ae18f83aceb32eb10914de.js","/worldwide-muslim-app/_expo/static/js/web/en-63fbb53d9c178a55ce11dba6adb0d28c.js","/worldwide-muslim-app/_expo/static/js/web/en-75fca5541bb10262222a8af1d42f79f9.js","/worldwide-muslim-app/_expo/static/js/web/en-d6696b4752e416b4ef81c09bdf944799.js","/worldwide-muslim-app/_expo/static/js/web/es-262778adad2f18e63e9ce65cb6aa62ae.js","/worldwide-muslim-app/_expo/static/js/web/fr-48d3fe7479c5d4196dd8fd922d5baac9.js","/worldwide-muslim-app/_expo/static/js/web/fr-5c06a47d4cf8928e2686544bf8d5f8ad.js","/worldwide-muslim-app/_expo/static/js/web/fr-99ee2b4aacceb6b7c7c440aea7cfa5ff.js","/worldwide-muslim-app/_expo/static/js/web/id-7a6a23a7ae9be2a8403877f05eaf40d7.js","/worldwide-muslim-app/_expo/static/js/web/ru-25a0d3cb25e8c926721761de0a84e054.js","/worldwide-muslim-app/_expo/static/js/web/sv-c6c79dce03f4712db7750f6b868167a5.js","/worldwide-muslim-app/_expo/static/js/web/tr-ea1e13a80e74f973399bd036fe378054.js","/worldwide-muslim-app/_expo/static/js/web/ur-dc8999b7054956283031e4bed32995b3.js","/worldwide-muslim-app/_expo/static/js/web/zh-ea27048e12f3298109f71e9f36827ebb.js"]);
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
