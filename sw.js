
const SHELL='shell-c31506ee927c',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-f65f803523ef87baf715883807422dd7.js","/worldwide-muslim-app/_expo/static/js/web/[id]-1d2aa5de11fc354d7cd9a9e4d2a287b8.js","/worldwide-muslim-app/_expo/static/js/web/__common-6013747dfa80da01ddda0ed1fb627172.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-648955b2280d2c528aa1c81ef308058a.js","/worldwide-muslim-app/_expo/static/js/web/_layout-d15d064eb46aaf1cb8494c456e67b2f6.js","/worldwide-muslim-app/_expo/static/js/web/entry-fa977d11fd925259077b5f8cdc502690.js","/worldwide-muslim-app/_expo/static/js/web/hadith-7037d999c8e43f56a5aee2c41b611229.js","/worldwide-muslim-app/_expo/static/js/web/index-557c3194ac1193ae81fd1ec1733e770a.js","/worldwide-muslim-app/_expo/static/js/web/quran-b164e450157d08ea5f065e634b274db8.js","/worldwide-muslim-app/_expo/static/js/web/settings-30dff24088e97fdd4e65231756057f53.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-973ddbb149ae1bb862d468410d9d4367.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-42543cfcc1b54e7fac756ac8f6146d31.js","/worldwide-muslim-app/_expo/static/js/web/ar-ed725fd24c7633eaae297062091b9e44.js","/worldwide-muslim-app/_expo/static/js/web/ar-ee906a0b881716fadb80a6e1c8eab535.js","/worldwide-muslim-app/_expo/static/js/web/en-30ea6cba86c7bab92c70ca3c7d3f7c3a.js","/worldwide-muslim-app/_expo/static/js/web/en-3c29fd40948a3c9b751bef3e51b0f068.js","/worldwide-muslim-app/_expo/static/js/web/en-c5c2199aaa4b25182f0c8707410270d6.js","/worldwide-muslim-app/_expo/static/js/web/fr-0d31f59114013a8fe9ae2f67d7e51237.js","/worldwide-muslim-app/_expo/static/js/web/fr-18ce00901112e69581e34a28162344b7.js","/worldwide-muslim-app/_expo/static/js/web/fr-59fa56b2146a58f755c9182360474d4a.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-42543cfcc1b54e7fac756ac8f6146d31.js","/worldwide-muslim-app/_expo/static/js/web/ar-ed725fd24c7633eaae297062091b9e44.js","/worldwide-muslim-app/_expo/static/js/web/ar-ee906a0b881716fadb80a6e1c8eab535.js","/worldwide-muslim-app/_expo/static/js/web/bn-4ab71a10828ba637833e795b5c5219f0.js","/worldwide-muslim-app/_expo/static/js/web/en-30ea6cba86c7bab92c70ca3c7d3f7c3a.js","/worldwide-muslim-app/_expo/static/js/web/en-3c29fd40948a3c9b751bef3e51b0f068.js","/worldwide-muslim-app/_expo/static/js/web/en-c5c2199aaa4b25182f0c8707410270d6.js","/worldwide-muslim-app/_expo/static/js/web/es-35e9822c0ad9d3f41df73e630e1ec834.js","/worldwide-muslim-app/_expo/static/js/web/fr-0d31f59114013a8fe9ae2f67d7e51237.js","/worldwide-muslim-app/_expo/static/js/web/fr-18ce00901112e69581e34a28162344b7.js","/worldwide-muslim-app/_expo/static/js/web/fr-59fa56b2146a58f755c9182360474d4a.js","/worldwide-muslim-app/_expo/static/js/web/id-7293362a141be65d2b5c3c716d1b646b.js","/worldwide-muslim-app/_expo/static/js/web/ru-45e544ad6f6d8cf70bd84508bda40ea7.js","/worldwide-muslim-app/_expo/static/js/web/sv-10f0e6edefa516636d57a48af5d7377f.js","/worldwide-muslim-app/_expo/static/js/web/tr-050fcbf9b2796895b429ca65d8f5799b.js","/worldwide-muslim-app/_expo/static/js/web/ur-d59b91adc07c2f25b0ae6f69a0d68d22.js","/worldwide-muslim-app/_expo/static/js/web/zh-2c16a19df57d95d15df81817b12dfdf3.js"]);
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
