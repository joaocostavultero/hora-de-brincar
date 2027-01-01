// Guarda o app no celular para funcionar sem internet. Com internet, busca a versão nova primeiro.
const CACHE='brincar-v16',ARQ=['./','manifest.webmanifest','icone-192.png','icone-512.png','fonte-700.woff2','fonte-800.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('brincar-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url),raiz=new URL('./',location).pathname;
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const app=e.request.mode==='navigate'&&(u.pathname===raiz||u.pathname===raiz+'index.html');
  if(e.request.mode==='navigate'&&!app)return;
  const chave=app?'./':e.request,cache=caches.open(CACHE);
  // só conta como baixado depois de guardar o arquivo inteiro
  const rede=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await cache).put(chave,r.clone());return r});
  e.waitUntil(rede.catch(()=>{}));
  e.respondWith((async()=>{const g=await(await cache).match(chave);if(!g)return rede;
    return Promise.race([rede.catch(()=>g),new Promise(r=>setTimeout(()=>r(g),3000))])})());
});
