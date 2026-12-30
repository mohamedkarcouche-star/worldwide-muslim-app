
const SHELL='shell-713f2fd0eab6',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-1410846f84415c7468de72509bce217b.js","/worldwide-muslim-app/_expo/static/js/web/[id]-9bcafe901603eea2ffdbaba9a07bc670.js","/worldwide-muslim-app/_expo/static/js/web/__common-c3f2841d5aa34214e9f1d729680e9a94.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-05c83a4482aac9a46cc1f1059a5bb6dd.js","/worldwide-muslim-app/_expo/static/js/web/_layout-f1414378d90cab37c036266c14f8259e.js","/worldwide-muslim-app/_expo/static/js/web/admin-538336771b61642d817ec3e0ca17e2dc.js","/worldwide-muslim-app/_expo/static/js/web/calendar-7bc89d12302ffa57496174ac7ac0b516.js","/worldwide-muslim-app/_expo/static/js/web/entry-c623e9aff2dc4ac2c55879dbeb353578.js","/worldwide-muslim-app/_expo/static/js/web/hadith-5f3106921227fc9c59d8d541ed8dd2e1.js","/worldwide-muslim-app/_expo/static/js/web/index-e020a44ac00d29fcb55d1af03e4206a1.js","/worldwide-muslim-app/_expo/static/js/web/quran-292bc8773d8a4dd17ce849378d069ef3.js","/worldwide-muslim-app/_expo/static/js/web/scenery-48edd2ef67677f55f69a52590a945175.js","/worldwide-muslim-app/_expo/static/js/web/screen-0e00a7ca6766329cf0ed3566050fdfd9.js","/worldwide-muslim-app/_expo/static/js/web/settings-8783f1335a5e1e806e87a98260ddf914.js","/worldwide-muslim-app/_expo/static/js/web/share-65b3cefced441979b07dbfb727b819f6.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-7df78364e0f086df0af0481964251e9a.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon-dc65bd6e.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-22bac473acbb4dda3becfa2b94eb34a1.js","/worldwide-muslim-app/_expo/static/js/web/ar-8f465dc1910a923726a3c24b94aaa5bc.js","/worldwide-muslim-app/_expo/static/js/web/ar-dc53e080c219e9e41c640e479d393fcc.js","/worldwide-muslim-app/_expo/static/js/web/en-886d625a4279b7698da2ce51f4b6eb07.js","/worldwide-muslim-app/_expo/static/js/web/en-9841d7682aad12abc879a329e454c8b1.js","/worldwide-muslim-app/_expo/static/js/web/en-a84b8a76bc9d0ffdedd689a92377ae97.js","/worldwide-muslim-app/_expo/static/js/web/fr-44f196ee1d94e53a422feee54dc18160.js","/worldwide-muslim-app/_expo/static/js/web/fr-4e1f0ff5fd62704b6c103e4fffde18d5.js","/worldwide-muslim-app/_expo/static/js/web/fr-8e55fc5f654ebbaf1ee83c19933606dc.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-22bac473acbb4dda3becfa2b94eb34a1.js","/worldwide-muslim-app/_expo/static/js/web/ar-8f465dc1910a923726a3c24b94aaa5bc.js","/worldwide-muslim-app/_expo/static/js/web/ar-dc53e080c219e9e41c640e479d393fcc.js","/worldwide-muslim-app/_expo/static/js/web/bn-a97a3b7ef9ced779cd908e1ed486c073.js","/worldwide-muslim-app/_expo/static/js/web/en-886d625a4279b7698da2ce51f4b6eb07.js","/worldwide-muslim-app/_expo/static/js/web/en-9841d7682aad12abc879a329e454c8b1.js","/worldwide-muslim-app/_expo/static/js/web/en-a84b8a76bc9d0ffdedd689a92377ae97.js","/worldwide-muslim-app/_expo/static/js/web/es-82092fa48659caaaf125413c558eba9b.js","/worldwide-muslim-app/_expo/static/js/web/fr-44f196ee1d94e53a422feee54dc18160.js","/worldwide-muslim-app/_expo/static/js/web/fr-4e1f0ff5fd62704b6c103e4fffde18d5.js","/worldwide-muslim-app/_expo/static/js/web/fr-8e55fc5f654ebbaf1ee83c19933606dc.js","/worldwide-muslim-app/_expo/static/js/web/id-bc37a02f3d5a6f51a246a491a9e5a2d3.js","/worldwide-muslim-app/_expo/static/js/web/ru-b336c708d2bad3be633432f8b06e493f.js","/worldwide-muslim-app/_expo/static/js/web/sv-854efa8fe3c3aed371ecb39f2a46d212.js","/worldwide-muslim-app/_expo/static/js/web/tr-6c235c8e1b6bd56fa62c1a55dc7c2737.js","/worldwide-muslim-app/_expo/static/js/web/ur-a6461588e1b97a4dc0d1f9874c784b33.js","/worldwide-muslim-app/_expo/static/js/web/zh-aea5c1d734f3760e0802b5990ac2a110.js"]);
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
