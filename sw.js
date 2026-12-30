
const SHELL='shell-9bafb9f88c6a',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-12a5bd7bb226415cf20db71174857a0c.js","/worldwide-muslim-app/_expo/static/js/web/[id]-815056fee8959591993062eb374918b0.js","/worldwide-muslim-app/_expo/static/js/web/__common-d7d9c6fb0383291f7183499264a85f9b.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-654d217ca54a4a44791ce2dde119b3f6.js","/worldwide-muslim-app/_expo/static/js/web/_layout-f1414378d90cab37c036266c14f8259e.js","/worldwide-muslim-app/_expo/static/js/web/admin-538336771b61642d817ec3e0ca17e2dc.js","/worldwide-muslim-app/_expo/static/js/web/calendar-0d172bf0af4b2dbfeb88176af1269c57.js","/worldwide-muslim-app/_expo/static/js/web/entry-ad8adbe364ff942756a42178ff1e0098.js","/worldwide-muslim-app/_expo/static/js/web/hadith-5f3106921227fc9c59d8d541ed8dd2e1.js","/worldwide-muslim-app/_expo/static/js/web/index-db4101fe6e146a9c10c829749cf4b762.js","/worldwide-muslim-app/_expo/static/js/web/quran-292bc8773d8a4dd17ce849378d069ef3.js","/worldwide-muslim-app/_expo/static/js/web/scenery-cab70a1eaf9076ef8b13cbe1ba3972f1.js","/worldwide-muslim-app/_expo/static/js/web/screen-b892844c2e7d42a927aac9b1b10c1ddb.js","/worldwide-muslim-app/_expo/static/js/web/settings-29675eb82b73e21c6ca7208928a19110.js","/worldwide-muslim-app/_expo/static/js/web/share-f53d123d27260143c2cebda6ee0527c3.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-7df78364e0f086df0af0481964251e9a.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon-dc65bd6e.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-19c932377033d78307899973704ae838.js","/worldwide-muslim-app/_expo/static/js/web/ar-65d6c3fcf17c516e5ec36360cb1b3981.js","/worldwide-muslim-app/_expo/static/js/web/ar-b108f3786158912577219c979b50ff98.js","/worldwide-muslim-app/_expo/static/js/web/en-1fc716df0bedf07c5e8a079da807a4f8.js","/worldwide-muslim-app/_expo/static/js/web/en-43b5ce68b09738cbc550d403584d24d2.js","/worldwide-muslim-app/_expo/static/js/web/en-83f538676bca5dd17277c7b05699a51a.js","/worldwide-muslim-app/_expo/static/js/web/fr-5cd3c6ce3af293d76d3029d81f7f2554.js","/worldwide-muslim-app/_expo/static/js/web/fr-84effe942ae13ca6114091f8490af5c3.js","/worldwide-muslim-app/_expo/static/js/web/fr-fcb5ed26c053c3d9ba407aac0523c713.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-19c932377033d78307899973704ae838.js","/worldwide-muslim-app/_expo/static/js/web/ar-65d6c3fcf17c516e5ec36360cb1b3981.js","/worldwide-muslim-app/_expo/static/js/web/ar-b108f3786158912577219c979b50ff98.js","/worldwide-muslim-app/_expo/static/js/web/bn-b528ae1f3c936ed6154a5aea2f7c3624.js","/worldwide-muslim-app/_expo/static/js/web/en-1fc716df0bedf07c5e8a079da807a4f8.js","/worldwide-muslim-app/_expo/static/js/web/en-43b5ce68b09738cbc550d403584d24d2.js","/worldwide-muslim-app/_expo/static/js/web/en-83f538676bca5dd17277c7b05699a51a.js","/worldwide-muslim-app/_expo/static/js/web/es-b2b32f0ba418d107ef5a84c48a387092.js","/worldwide-muslim-app/_expo/static/js/web/fr-5cd3c6ce3af293d76d3029d81f7f2554.js","/worldwide-muslim-app/_expo/static/js/web/fr-84effe942ae13ca6114091f8490af5c3.js","/worldwide-muslim-app/_expo/static/js/web/fr-fcb5ed26c053c3d9ba407aac0523c713.js","/worldwide-muslim-app/_expo/static/js/web/id-51cde6e4c870d982d930c96998be6c04.js","/worldwide-muslim-app/_expo/static/js/web/ru-37910280d347e5793d9730a923626283.js","/worldwide-muslim-app/_expo/static/js/web/sv-6e8363169e85afee5d25c1eef2267da6.js","/worldwide-muslim-app/_expo/static/js/web/tr-c4aa15fa263c171819de2363403ccbe6.js","/worldwide-muslim-app/_expo/static/js/web/ur-722e8f342ccf8760891a1f217522c5c4.js","/worldwide-muslim-app/_expo/static/js/web/zh-0cdf9c681b8a3fe1d0c6ecb85aa3c8d9.js"]);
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
