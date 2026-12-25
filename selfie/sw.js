// Champions Mendes: guarda o jogo e o painel no aparelho para abrir SEM INTERNET (só consulta).
// Com internet: busca sempre a versão nova na rede (não atrasa nada) e guarda uma cópia.
// Sem internet: abre a última cópia guardada. Os dados (ranking, fotos, prêmios) ficam no IndexedDB (comum.js, SF.off*).
const CACHE='cm-offline-3';
const CORE=['./','index.html','comum.js','painel/','painel/index.html','qrcode.js','editadas.json',
  'arte/dividir-crescer.webp','arte/logo-athila-branca.png','arte/mont-500.woff2','arte/mont-700.woff2','arte/mont-800.woff2',
  '../qrcode.js','../marca/assinatura-games.svg','../marca/eitah-live-games.svg','../marca/eitah-live-games-branca.svg','../marca/eitah-live-games-icone.svg','../marca/eitah-live-games-icone-180.png',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js'];
const abs=u=>new URL(u,self.registration.scope).href;
const chave=u=>{const x=new URL(u);return x.origin+x.pathname;};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(f=>{const u=abs(f);const ext=!u.startsWith(self.location.origin);
  return fetch(new Request(u,ext?{mode:'no-cors'}:{cache:'reload'})).then(r=>{if(r&&(r.ok||r.type==='opaque'))return c.put(chave(u),r);}).catch(()=>{});})))
  .then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cm-offline-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const guarda=(k,r)=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(c=>c.put(k,cp)).catch(()=>{});}return r;};
const acha=k=>caches.open(CACHE).then(c=>c.match(k,{ignoreSearch:true}));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  // SDK do Firebase e fontes: arquivos que não mudam (versão no endereço) = abre do aparelho, senão busca e guarda
  if(/^(www\.gstatic\.com|fonts\.gstatic\.com)$/.test(u.hostname)&&(u.pathname.startsWith('/firebasejs/')||u.hostname==='fonts.gstatic.com')){
    e.respondWith(acha(chave(q.url)).then(h=>h||fetch(q).then(r=>guarda(chave(q.url),r))));return;}
  if(u.hostname==='fonts.googleapis.com'){e.respondWith(fetch(q).then(r=>guarda(q.url,r)).catch(()=>caches.open(CACHE).then(c=>c.match(q.url)).then(h=>h||Response.error())));return;}
  if(u.origin!==self.location.origin)return;
  // catálogos de quiz e imagens das disputas: grandes, só online (o navegador busca direto)
  if(u.pathname.includes('/selfie/quiz/'))return;
  const k=chave(q.url);
  // jogos exclusivos (selfie/jogos/): sempre pergunta ao servidor se mudou (sem ficar 10 min na versão velha)
  const busca=u.pathname.includes('/selfie/jogos/')?fetch(q.url,{cache:'no-cache',credentials:'same-origin'}):fetch(q);
  e.respondWith(busca.then(r=>guarda(k,r)).catch(()=>acha(k).then(h=>{if(h)return h;
    if(q.mode==='navigate')return acha(abs(u.pathname.includes('/painel')?'painel/index.html':'index.html')).then(x=>x||Response.error());return Response.error();})));});
