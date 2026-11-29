// Guarda os jogos no aparelho: depois da primeira abertura, funciona sem internet.
const CACHE='amd-9b400703af';
const FILES=["./", "index.html", "jogos/3m.html", "jogos/acerte.html", "jogos/atlas.html", "jogos/ca.html", "jogos/caca.html", "jogos/cp.html", "jogos/ec.html", "jogos/mp.html", "jogos/nh.html", "jogos/pm.html", "jogos/qt.html", "jogos/roco.html", "jogos/rz.html", "jogos/sudoku.html", "novos-jogos.js", "acerte-o-tempo.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "evento/", "evento/index.html", "evento/conexao-roco.html", "evento/desafios-3m.html", "evento/resolve-para-voce.html", "evento/explosao-de-cores.html", "evento/quebra-tudo.html", "evento/cacador-de-produtos.html", "evento/produto-maluco.html", "evento/desafios-atlas.html", "evento/desafios-casterine.html", "evento/desafios-romazi.html", "evento/novo-horizonte.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  // Com internet: busca a versão nova (e guarda). Sem internet: usa a guardada.
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||caches.match('index.html'))));});
