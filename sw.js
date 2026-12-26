
const SHELL='shell-e64ec2e0efa2',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-12c8346573ce62465eeb5566f2bbdb23.js","/worldwide-muslim-app/_expo/static/js/web/[id]-b070eed2db1d50db24cf68b5188d070a.js","/worldwide-muslim-app/_expo/static/js/web/__common-52c5fdaf588b7b0e8c533fb765b3ec58.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-648955b2280d2c528aa1c81ef308058a.js","/worldwide-muslim-app/_expo/static/js/web/_layout-984ba008871988b6d5da93aa69a13ad4.js","/worldwide-muslim-app/_expo/static/js/web/entry-3d5e5e1890913f84519e5a987ecf9c53.js","/worldwide-muslim-app/_expo/static/js/web/hadith-ff85950695d9a63b5e7ba586fc8ffe72.js","/worldwide-muslim-app/_expo/static/js/web/index-172ed62423b2623851c18941bbb4362e.js","/worldwide-muslim-app/_expo/static/js/web/quran-0130b586fba7944adaed204d7127ecea.js","/worldwide-muslim-app/_expo/static/js/web/settings-86cf4b308d6fb520e4f5658f747acfec.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-b57fcdf423b9578ffce55095984236bc.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-8c9771cf999542665450700f1470d6e8.js","/worldwide-muslim-app/_expo/static/js/web/ar-aebd7d83d5d410b888dfddd391e742c6.js","/worldwide-muslim-app/_expo/static/js/web/ar-d46637dac052a7c71488198ea0f0eca9.js","/worldwide-muslim-app/_expo/static/js/web/en-30c014bbd4ac585532c70c92305b5b6b.js","/worldwide-muslim-app/_expo/static/js/web/en-cbd390cf5af7a6f4b16fef31bee16018.js","/worldwide-muslim-app/_expo/static/js/web/en-cce57e4c7bfbe6826bc5120f2002e26b.js","/worldwide-muslim-app/_expo/static/js/web/fr-252e06a4366a4b5e8a7ff5348a41d816.js","/worldwide-muslim-app/_expo/static/js/web/fr-cfe93e20b7359688a1bc6e807a8fbecd.js","/worldwide-muslim-app/_expo/static/js/web/fr-eb54af10c4e0ff1f9b77c87b53701607.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-8c9771cf999542665450700f1470d6e8.js","/worldwide-muslim-app/_expo/static/js/web/ar-aebd7d83d5d410b888dfddd391e742c6.js","/worldwide-muslim-app/_expo/static/js/web/ar-d46637dac052a7c71488198ea0f0eca9.js","/worldwide-muslim-app/_expo/static/js/web/bn-33428442865e6b1a37faa61b7149d14e.js","/worldwide-muslim-app/_expo/static/js/web/en-30c014bbd4ac585532c70c92305b5b6b.js","/worldwide-muslim-app/_expo/static/js/web/en-cbd390cf5af7a6f4b16fef31bee16018.js","/worldwide-muslim-app/_expo/static/js/web/en-cce57e4c7bfbe6826bc5120f2002e26b.js","/worldwide-muslim-app/_expo/static/js/web/es-3676b22a7f7ce0d73a9e17fef117ce9b.js","/worldwide-muslim-app/_expo/static/js/web/fr-252e06a4366a4b5e8a7ff5348a41d816.js","/worldwide-muslim-app/_expo/static/js/web/fr-cfe93e20b7359688a1bc6e807a8fbecd.js","/worldwide-muslim-app/_expo/static/js/web/fr-eb54af10c4e0ff1f9b77c87b53701607.js","/worldwide-muslim-app/_expo/static/js/web/id-2252449e9447937f5730c24425b35351.js","/worldwide-muslim-app/_expo/static/js/web/ru-4b9de9cb9d932ae9ec6d0120e61a800b.js","/worldwide-muslim-app/_expo/static/js/web/sv-89e2f0a3737a55e283f58190410362a1.js","/worldwide-muslim-app/_expo/static/js/web/tr-8ae6dc4b7cc20d598fc3657a47388031.js","/worldwide-muslim-app/_expo/static/js/web/ur-f567b4c6f39cb39e0a433cd2f6391fbe.js","/worldwide-muslim-app/_expo/static/js/web/zh-ec0134d117836ffbbdfef6e7c3055565.js"]);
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
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(HOME))return;
  if(e.request.mode==='navigate'){e.respondWith(caches.match(HOME).then(r=>r||fetch(e.request)));return;}
  e.respondWith(caches.match(u.pathname).then(hit=>hit||fetch(e.request).then(r=>{
    if(r.ok&&known.has(u.pathname)){const copy=r.clone();e.waitUntil(caches.open(DATA).then(c=>c.put(e.request,copy)));}
    return r;
  })));
});
