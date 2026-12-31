// Guarda o app no celular para funcionar sem internet. Com internet, busca a versão nova primeiro.
const CACHE='brincar-v10',ARQ=['./','manifest.webmanifest','icone-192.png','icone-512.png','fonte-700.woff2','fonte-800.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQ)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('brincar-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const chave=e.request.mode==='navigate'?'./':e.request;
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    const rede=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(chave,r.clone());return r});
    const guardado=await c.match(chave);
    if(!guardado)return rede;
    rede.catch(()=>{});
    // internet lenta: abre a versão guardada depois de 3 segundos
    return Promise.race([rede.catch(()=>guardado),new Promise(r=>setTimeout(()=>r(guardado),3000))])})());
});
