
const SHELL='shell-a8100d78e120',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-2821d292ac2a2b78028f340e670345f2.js","/worldwide-muslim-app/_expo/static/js/web/[id]-6b5bba3636e0b8f390536864b5238c35.js","/worldwide-muslim-app/_expo/static/js/web/__common-6cb813c50b73c2cd4a346258eeeb626d.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-1a6587b955432d788a80278c651021cd.js","/worldwide-muslim-app/_expo/static/js/web/_layout-a1ef2aba76aa5864876c232331b09dc9.js","/worldwide-muslim-app/_expo/static/js/web/entry-287a393429109ad26317ec6ad03d7a45.js","/worldwide-muslim-app/_expo/static/js/web/hadith-8318a75bb70187a7730299198d412233.js","/worldwide-muslim-app/_expo/static/js/web/index-10adfb17b3a2c5ded4fb87045a558fdc.js","/worldwide-muslim-app/_expo/static/js/web/quran-3ecbb0be829a506a42b632ee07cb5653.js","/worldwide-muslim-app/_expo/static/js/web/screen-b51ea27536bf0d557a27c672aeb5c64a.js","/worldwide-muslim-app/_expo/static/js/web/settings-2e4314a8df67633bbadf37f8a17b8368.js","/worldwide-muslim-app/_expo/static/js/web/share-315ebc09535750e46d268cfbd2dfc65e.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-3e249f79582732290940cff10e98ee74.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon-dc65bd6e.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-7442e16cabcc7de96c0ddb16e3a5b01b.js","/worldwide-muslim-app/_expo/static/js/web/ar-9376c160282074a536e75532fc4efb9e.js","/worldwide-muslim-app/_expo/static/js/web/ar-970c386494777da636e7ab1c55a8ba47.js","/worldwide-muslim-app/_expo/static/js/web/en-244ecd1a2b4e558c7e319fdb77961b6b.js","/worldwide-muslim-app/_expo/static/js/web/en-53ced16d9456fcff3fda57a94216e05b.js","/worldwide-muslim-app/_expo/static/js/web/en-d99df6791aa3fdd683d79f919146a34d.js","/worldwide-muslim-app/_expo/static/js/web/fr-5aa4407bb8f37ab3c79791cc563db00c.js","/worldwide-muslim-app/_expo/static/js/web/fr-8830fdef5083769cd1f0c5dc6460a5be.js","/worldwide-muslim-app/_expo/static/js/web/fr-b81974a9f108b2b7646aa0a087e0aed9.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-7442e16cabcc7de96c0ddb16e3a5b01b.js","/worldwide-muslim-app/_expo/static/js/web/ar-9376c160282074a536e75532fc4efb9e.js","/worldwide-muslim-app/_expo/static/js/web/ar-970c386494777da636e7ab1c55a8ba47.js","/worldwide-muslim-app/_expo/static/js/web/bn-8fc2c6d598ed15b12a936b1819cad83d.js","/worldwide-muslim-app/_expo/static/js/web/en-244ecd1a2b4e558c7e319fdb77961b6b.js","/worldwide-muslim-app/_expo/static/js/web/en-53ced16d9456fcff3fda57a94216e05b.js","/worldwide-muslim-app/_expo/static/js/web/en-d99df6791aa3fdd683d79f919146a34d.js","/worldwide-muslim-app/_expo/static/js/web/es-3d4dd42ccaa934bd8f9e34236812c9d8.js","/worldwide-muslim-app/_expo/static/js/web/fr-5aa4407bb8f37ab3c79791cc563db00c.js","/worldwide-muslim-app/_expo/static/js/web/fr-8830fdef5083769cd1f0c5dc6460a5be.js","/worldwide-muslim-app/_expo/static/js/web/fr-b81974a9f108b2b7646aa0a087e0aed9.js","/worldwide-muslim-app/_expo/static/js/web/id-f67d1041ee6d39da69e20abf4627c2fa.js","/worldwide-muslim-app/_expo/static/js/web/ru-24eda50965714c7735f8887a83c3a1f4.js","/worldwide-muslim-app/_expo/static/js/web/sv-deab2c87e82371b1cf3b4e50130a37cc.js","/worldwide-muslim-app/_expo/static/js/web/tr-9045ad45bdab28fa18bdf4ff4c5e9c54.js","/worldwide-muslim-app/_expo/static/js/web/ur-8e4ee094b72d96532e147a427bf6801d.js","/worldwide-muslim-app/_expo/static/js/web/zh-10b5825dcd11cd1ea7b0cad83f0eae4c.js"]);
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
