
const SHELL='shell-7137d18d3368',DATA='data',HOME='/worldwide-muslim-app/';
const shell=["/worldwide-muslim-app/_expo/static/js/web/[book]-9c05609cd5315ca4d2d89b9d40af6c7f.js","/worldwide-muslim-app/_expo/static/js/web/[id]-8cbe0f6f485e94f702734e5e9155a420.js","/worldwide-muslim-app/_expo/static/js/web/__common-9eaa964dfa115e51a50570eb507fde26.js","/worldwide-muslim-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/worldwide-muslim-app/_expo/static/js/web/_layout-9db0b6fbd3e2e96aa28fc61a4d2d79ce.js","/worldwide-muslim-app/_expo/static/js/web/_layout-f1414378d90cab37c036266c14f8259e.js","/worldwide-muslim-app/_expo/static/js/web/admin-e0ade4b065fe3d4c2eca2735dfb3aa81.js","/worldwide-muslim-app/_expo/static/js/web/calendar-9661ff9202882f52308a9d1a80b4976a.js","/worldwide-muslim-app/_expo/static/js/web/entry-b44b6e9e504e86d76505364f5187e967.js","/worldwide-muslim-app/_expo/static/js/web/hadith-5f3106921227fc9c59d8d541ed8dd2e1.js","/worldwide-muslim-app/_expo/static/js/web/index-ccd280e1ae7c8e02730e5fe9cb706ab6.js","/worldwide-muslim-app/_expo/static/js/web/quran-8e0a1e809b8347b39c024111bef5d34b.js","/worldwide-muslim-app/_expo/static/js/web/scenery-104460f1b66f16d96d165d8124730189.js","/worldwide-muslim-app/_expo/static/js/web/screen-668073d8b24dba7df1b1abeef04313a8.js","/worldwide-muslim-app/_expo/static/js/web/settings-1274f799fc1915c7b66ff9cd898cb288.js","/worldwide-muslim-app/_expo/static/js/web/share-69e870ca446449f0268df817311e51a9.js","/worldwide-muslim-app/_expo/static/js/web/tasbeeh-ac71a8d270a0987f471aca5a1315c955.js","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf","/worldwide-muslim-app/assets/node_modules/@expo-google-fonts/reem-kufi/600SemiBold/ReemKufi_600SemiBold.e5d76dde43ba60337c46c3913ef574b3.ttf","/worldwide-muslim-app/favicon.ico","/worldwide-muslim-app/icon-dc65bd6e.png","/worldwide-muslim-app/manifest.webmanifest"];
const warm=["/worldwide-muslim-app/_expo/static/js/web/ar-0047dc4ef7519c5aa6fa830a4d7b4273.js","/worldwide-muslim-app/_expo/static/js/web/ar-02b35c69c68036b3c85b09d997d11554.js","/worldwide-muslim-app/_expo/static/js/web/ar-4ece66e6e021beb6f63b5d835a9dd522.js","/worldwide-muslim-app/_expo/static/js/web/en-05df5a7fd9aa5ebcd8e8d9bbf7749be7.js","/worldwide-muslim-app/_expo/static/js/web/en-3b8abcd3e55f52c06e20ae1fea69055f.js","/worldwide-muslim-app/_expo/static/js/web/en-e15f5898411f7f0310b8306243f78512.js","/worldwide-muslim-app/_expo/static/js/web/fr-4c733401744c36072ed593cbb5773b06.js","/worldwide-muslim-app/_expo/static/js/web/fr-7eb0e092db3b4e52d98e05d5aca73f6b.js","/worldwide-muslim-app/_expo/static/js/web/fr-ccffde1a361fa73f555d5b17a66aaa93.js"];
const known=new Set(["/worldwide-muslim-app/_expo/static/js/web/ar-0047dc4ef7519c5aa6fa830a4d7b4273.js","/worldwide-muslim-app/_expo/static/js/web/ar-02b35c69c68036b3c85b09d997d11554.js","/worldwide-muslim-app/_expo/static/js/web/ar-4ece66e6e021beb6f63b5d835a9dd522.js","/worldwide-muslim-app/_expo/static/js/web/bn-a6474a728555e1e40df0694f64caa57c.js","/worldwide-muslim-app/_expo/static/js/web/en-05df5a7fd9aa5ebcd8e8d9bbf7749be7.js","/worldwide-muslim-app/_expo/static/js/web/en-3b8abcd3e55f52c06e20ae1fea69055f.js","/worldwide-muslim-app/_expo/static/js/web/en-e15f5898411f7f0310b8306243f78512.js","/worldwide-muslim-app/_expo/static/js/web/es-0b5a95ad98727bc3b9bae79f7411a9a1.js","/worldwide-muslim-app/_expo/static/js/web/fr-4c733401744c36072ed593cbb5773b06.js","/worldwide-muslim-app/_expo/static/js/web/fr-7eb0e092db3b4e52d98e05d5aca73f6b.js","/worldwide-muslim-app/_expo/static/js/web/fr-ccffde1a361fa73f555d5b17a66aaa93.js","/worldwide-muslim-app/_expo/static/js/web/id-97c2e443bb17b9c1290b50fe02a57c87.js","/worldwide-muslim-app/_expo/static/js/web/ru-8d4bd52d322e085267d57530729ca101.js","/worldwide-muslim-app/_expo/static/js/web/sv-fb4e55b0e5a5b2acbc69da1674aa771c.js","/worldwide-muslim-app/_expo/static/js/web/tr-42a9df556ccdf1c3945c4d5737549988.js","/worldwide-muslim-app/_expo/static/js/web/ur-ba5c470eb69f294939170f4fbdee8379.js","/worldwide-muslim-app/_expo/static/js/web/zh-4865c25a5c89ae1b0f2b61704b8a0e83.js"]);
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
