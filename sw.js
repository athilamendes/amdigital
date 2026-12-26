// Guarda o portal e TODOS os jogos no aparelho para funcionar sem internet.
// Ao publicar, mude a VERSAO (ou o CACHE): o app baixa de novo o que mudou (sem apagar o que já está salvo).
const VERSAO = 'amd-offline-1226junta4';
const CACHE='amd-revela-produto-1112';
const CORE=["./", "index.html", "novos-jogos.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
const FILES=["./","index.html","convites.js","marca/assinatura-games.svg","cartao-disputa.js","tela-larga.js","cards/athilinha-joinha.webp","cards/athilinha-aponta.webp","cards/athilinha-espera-1.webp","cards/athilinha-espera-2.webp","jogos/aovivo/g-3m.webp","jogos/aovivo/g-atlas.webp","jogos/aovivo/g-bsf.webp","jogos/aovivo/g-casterine.webp","jogos/aovivo/g-durafix.webp","jogos/aovivo/g-marchezan.webp","jogos/aovivo/g-mundial.webp","jogos/aovivo/g-nh.webp","jogos/aovivo/g-polyfort.webp","jogos/aovivo/g-roco.webp","jogos/aovivo/g-romazi.webp","jogos/aovivo/g-wd40.webp","premios/mendescoin-50.jpg","novos-jogos.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-touch-icon.png","jogos/ic.html","jogos/casais.html","jogos/3m.html","jogos/acerte.html","jogos/atlas.html","jogos/bia.html","jogos/ca.html","jogos/caca.html","jogos/campmma.html","jogos/cl.html","jogos/cm.html","jogos/ni.html","jogos/au.html","jogos/sf.html","simplifique/fotos/noite.webp","simplifique/fotos/noite-l.webp","simplifique/fotos/f3.webp","simplifique/fotos/f2.webp","simplifique/fotos/f1.webp","simplifique/fotos/f0.webp","simplifique/fotos/dia.webp","jogos/df.html","jogos/gd.html","carneiro/index.html","jogos/natal.html","jogos/athilinha.html","jogos/atravessa.html","jogos/junta.html","jogos/labirinto.html","jogos/jessica.html","jogos/luana.html","jogos/manopla.html","jogos/marina.html","jogos/mp.html","jogos/mz.html","jogos/nh.html","jogos/octogono.html","jogos/pesagem.html","jogos/pf.html","jogos/bs.html","jogos/roco.html","jogos/rz.html","jogos/samurai.html","jogos/sancho.html","jogos/sudoku.html","jogos/tomate.html","jogos/pixel.html","jogos/vento.html","jogos/wd.html","acerte-o-tempo.html","sancho/tomate.html","sancho/samurai.html","sancho/bingo.html","sancho/eitah.png","sancho/eitah-icone.png","sancho/logo-sancho.png","sancho/logo-sancho-branca.png","sancho/sancho-palavra.png","sancho/qrcode.js","evento/","evento/index.html","evento/conexao-roco.html","evento/desafios-3m.html","evento/resolve-para-voce.html","evento/desafios-clarus.html","evento/desafios-sancho.html","evento/desafios-marchezan.html","evento/desafios-durafix.html","evento/desafios-atlas.html","evento/desafios-casterine.html","evento/desafios-romazi.html","evento/novo-horizonte.html","evento/desafios-polyfort.html","evento/desafios-bracol-steelflex.html","evento/desafios-comercial-maia.html","evento/desafios-nilo-distribuidora.html","evento/desafios-aurorense-tintas.html"];
const rel=u=>new URL(u,self.registration.scope).href;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(f=>
  fetch(new Request(f+(f.includes('?')?'&':'?')+'amdbaixar='+VERSAO,{cache:'reload'})).then(r=>{if(r.ok)return c.put(rel(f),r);}).catch(()=>{}))))
  .then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());});
self.addEventListener('message',e=>{if(e.data==='amd-lista'&&e.ports[0])e.ports[0].postMessage({versao:VERSAO+'|'+CACHE,cache:CACHE,files:FILES});});
function procura(q){return caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true})).then(h=>h||caches.match(q,{ignoreSearch:true}));}
function rede(q,ms){return new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('lento')),ms);fetch(q).then(r=>{clearTimeout(t);ok(r);},x=>{clearTimeout(t);no(x);});});}
const LISTA=new Set(FILES.map(rel));
const SEMPRE_NOVO=new Set(['jogos/aovivo.html','jogos/aovivo/dados.js','carneiro/','carneiro/index.html','jogos/athilinha.html','jogos/atravessa.html','jogos/junta.html','jogos/labirinto.html','jogos/natal.html'].map(rel));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin!==location.origin||u.searchParams.has('amdbaixar')||u.pathname.endsWith('/sw.js'))return;
  // Champions Mendes (selfie/) é sempre online: o navegador busca direto, sem passar por aqui (antes, internet lenta > 6 s dava "Load failed").
  if(u.pathname.includes('/selfie/'))return;
  // Vídeo interativo (convite/) e qualquer vídeo: sempre direto da internet, sem passar por aqui (vídeo de 5 MB guardado aqui travava em "Carregando 0%").
  if(u.pathname.includes('/convite/')||/\.(mp4|mov|webm)$/i.test(u.pathname))return;
  const chave=u.origin+u.pathname;
  // Jogos em ajuste frequente: tenta a internet primeiro (até 5 s) para todo mundo pegar a versão nova; sem internet usa a cópia salva.
  if(SEMPRE_NOVO.has(chave)){e.respondWith(rede(q,5000).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(chave,cp));}return r;}).catch(()=>procura(q).then(hit=>hit||fetch(q))));return;}
  // Páginas dos jogos: confere com a internet se mudou (até 2,5 s; igual = resposta mínima, sem baixar de novo). Lenta ou sem internet: abre a cópia salva.
  if(LISTA.has(chave)&&/\/jogos\/[^/]+\.html$/.test(u.pathname)){
    e.respondWith(rede(new Request(q.url,{cache:'no-cache'}),2500).then(async r=>{if(!r||!r.ok)throw 0;const c=await caches.open(CACHE),v=await c.match(chave),et=r.headers.get('etag');if(!v||!et||v.headers.get('etag')!==et)c.put(chave,r.clone()).catch(()=>{});return r;})
      .catch(()=>procura(q).then(hit=>hit||fetch(q))));return;}
  if(LISTA.has(chave)){
    // Jogos e portal: abre na hora do que está salvo (não espera a internet). Se ainda não estiver salvo, busca e guarda.
    e.respondWith(procura(q).then(hit=>hit||fetch(q).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(chave,cp));}return r;})
      .catch(()=>procura(rel('index.html')))));return;}
  // Outras páginas (painel, campanhas): tenta a internet por até 6 s; sem internet usa a última cópia salva.
  e.respondWith(rede(q,6000).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(q,cp));}return r;})
    .catch(()=>procura(q).then(hit=>hit||fetch(q).catch(()=>q.mode==='navigate'?procura(rel('index.html')):Response.error()))));});
