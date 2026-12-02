// Guarda os jogos no aparelho: depois da primeira abertura, funciona sem internet.
const CACHE='amd-2026-12-02-acessos2';
const FILES=["./", "index.html", "jogos/3m.html", "jogos/acerte.html", "jogos/atlas.html", "jogos/ca.html",
 "jogos/cl.html", "jogos/caca.html", "jogos/df.html", "jogos/gd.html", "jogos/mp.html", "jogos/mz.html", "jogos/nh.html", "jogos/roco.html", "jogos/rz.html", "jogos/samurai.html", "jogos/sancho.html", "jogos/sudoku.html", "jogos/tomate.html", "jogos/vento.html", "jogos/wd.html", "novos-jogos.js", "acerte-o-tempo.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "evento/", "evento/index.html", "evento/conexao-roco.html", "evento/desafios-3m.html", "evento/resolve-para-voce.html", "evento/desafios-sancho.html", "evento/desafios-marchezan.html", "evento/desafios-durafix.html", "evento/desafios-atlas.html", "evento/desafios-casterine.html",
 "evento/desafios-clarus.html", "evento/desafios-romazi.html", "evento/novo-horizonte.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  // Com internet: busca a versão nova (e guarda). Sem internet: usa a guardada.
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||caches.match('index.html'))));});
