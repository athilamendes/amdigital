/* TELA LARGA (pedido do Áthila, 24/12/2026): no computador, o menu de cada marca e a entrada do portal ocupam a janela.
   Carregado pelo index.html. Só age em janelas com 1000 px ou mais de largura; no celular e no tablet em pé nada muda.
   Jogos de tela pequena (as marcas com .modes e as disputas ao vivo): em janela grande o quadro inteiro é ampliado (escala()).
   Menu da marca: escolhe quantas colunas e quanto ampliar para caber tudo na janela, sem rolar quando dá. */
(function(){
'use strict';
const MIN=1000,MAX=2.5,GAP=14,CARTAO=290;
/* :not(#_) dá força para vencer as regras #start das marcas */
const CSS=`
html.amd-largo:not(#_):not(#_) .amd-m{max-width:none!important;width:auto!important;align-self:stretch!important;align-items:center!important;box-sizing:border-box!important;padding-left:0!important;padding-right:0!important}
html.amd-largo:not(#_):not(#_) .amd-m>*{flex-shrink:0!important}
html.amd-largo:not(#_):not(#_) .amd-m>h1{font-size:3.5rem!important;line-height:1!important;margin:0!important;max-width:none!important;white-space:nowrap}
html.amd-largo:not(#_):not(#_) .amd-m>.lead,html.amd-largo:not(#_):not(#_) .amd-m>p{font-size:1.1rem!important;line-height:1.3!important;max-width:none!important;margin:0!important}
html.amd-largo:not(#_):not(#_) .amd-g{display:grid!important;grid-template-columns:repeat(var(--amd-c),minmax(0,1fr))!important;gap:${GAP}px!important;width:var(--amd-w)!important;max-width:none!important;margin:0!important}
html.amd-largo:not(#_):not(#_) .amd-g>button{width:auto!important;max-width:none!important;min-width:0!important;margin:0!important}
html.amd-largo:not(#_):not(#_) .amd-g>button b{font-size:1.5rem!important;line-height:1.08!important}
html.amd-largo:not(#_):not(#_) .amd-g>button.mode span:not(.nv):not(.star):not(.ic):not(.mi):not(.pic):not([class*=vivo]),html.amd-largo:not(#_):not(#_) .amd-g>button.g small{font-size:1rem!important;line-height:1.3!important}
html.amd-largo:not(#_):not(#_) .amd-g>button.g .ic{width:60px!important;font-size:34px!important}`;
const vis=e=>e.getClientRects().length>0;

function grade(d){
  for(const g of d.querySelectorAll('.modes,.list,.lst')){
    const n=[...g.children].filter(x=>x.matches('button.mode,button.g')&&vis(x));
    if(n.length)return{g,n:n.length};
  }
  return null;
}
function limpa(d){
  d.documentElement.classList.remove('amd-largo');
  d.querySelectorAll('.amd-m').forEach(m=>{m.classList.remove('amd-m');m.style.zoom='';});
  d.querySelectorAll('.amd-t').forEach(t=>{t.classList.remove('amd-t');t.style.zoom='';});
  d.querySelectorAll('.amd-g').forEach(g=>g.classList.remove('amd-g'));
}
/* passa da janela? confere a página e a caixa do menu, que em algumas marcas rola sozinha */
const passa=(d,m,h)=>Math.max(d.documentElement.scrollHeight,d.body.scrollHeight)>h+1||m.scrollHeight>m.clientHeight+2||m.scrollWidth>m.clientWidth+2;

function ajusta(d,k){
  const zmin=1/(k||1);/* quadro já ampliado: a letra nunca fica menor que o tamanho normal */
  const w=d.defaultView;if(!w||!d.body)return;
  const L=w.innerWidth,A=w.innerHeight,a=L>=MIN?grade(d):null;
  if(!a){if(d.__largo){limpa(d);d.__largo='';}return;}
  const chave=[L,A,a.n,a.g.textContent.length,d.fonts?d.fonts.status:''].join();
  if(d.__largo===chave&&a.g.classList.contains('amd-g'))return;
  if(!d.getElementById('amd-largo')){const s=d.createElement('style');s.id='amd-largo';s.textContent=CSS;d.head.append(s);}
  limpa(d);
  const g=a.g,m=g.parentElement;
  d.documentElement.classList.add('amd-largo');m.classList.add('amd-m');g.classList.add('amd-g');
  /* logo da marca: cresce junto nas marcas com a faixa simples no topo */
  const topo=g.classList.contains('list')?d.querySelector('body>header.top'):null;if(topo)topo.classList.add('amd-t');
  const fixas=g.classList.contains('lst')?3:0;
  const poe=(c,z)=>{m.style.zoom=z;g.style.setProperty('--amd-c',c);g.style.setProperty('--amd-w',(a.n>1?Math.floor(L*.95/z):Math.min(620,Math.floor(L*.95/z)))+'px');if(topo)topo.style.zoom=Math.min(z,1.7);};
  let melhor=null;
  for(let c=fixas||Math.min(2,a.n);c<=(fixas||Math.min(6,a.n));c++){
    const teto=Math.min(MAX,L*.95/(c*CARTAO+(c-1)*GAP));if(teto<zmin)continue;
    let z=zmin;poe(c,teto);
    if(!passa(d,m,A))z=teto;
    else{poe(c,zmin);if(!passa(d,m,A)){let x=zmin,y=teto;for(let i=0;i<6;i++){const k=(x+y)/2;poe(c,k);if(passa(d,m,A))y=k;else x=k;}z=x;}else z=0;}
    /* empate: a fileira de baixo mais cheia */
    const nota=z-((c-a.n%c)%c)*.012;
    if(z&&(!melhor||nota>melhor.nota))melhor={c,z,nota};
  }
  /* janela baixa demais para caber tudo: usa a largura e deixa rolar */
  if(!melhor){const t=Math.max(2,Math.min(a.n,Math.floor((L*.95+GAP)/(CARTAO+GAP)))),c=fixas||Math.ceil(a.n/Math.ceil(a.n/t));melhor={c,z:1};}
  poe(melhor.c,Math.floor(melhor.z*100)/100);
  d.__largo=[L,A,a.n,g.textContent.length,d.fonts?d.fonts.status:''].join();
}
/* amplia o quadro inteiro: por dentro ele pensa que a janela é de tamanho normal, então toque, arraste e desenho seguem certos */
function escala(f,d){
  const aovivo=/aovivo\.html$/.test(d.location.pathname);
  let k=1;
  if(innerWidth>=MIN&&(aovivo||d.querySelector('.modes'))){k=Math.min(innerWidth/(aovivo?1000:1180),(innerHeight-60)/(aovivo?680:700),aovivo?2.2:1.4);k=k<1.12?1:Math.round(k*100)/100;}
  if(+(f.dataset.k||1)===k&&f.__kd===d)return k;
  f.__kd=d;f.dataset.k=k;f.classList.toggle('amd-k',k>1);f.style.setProperty('--k',k);
  /* desenho nítido: os jogos leem a densidade da tela por aqui */
  try{const w=d.defaultView;if(k>1||w.__dpr){w.__dpr=w.__dpr||w.devicePixelRatio;const v=w.__dpr*k;Object.defineProperty(w,'devicePixelRatio',{configurable:true,get:()=>v});}}catch(e){}
  return k;
}
function vai(){
  try{const f=document.querySelector('#brandv iframe'),d=f&&f.contentDocument;
    if(d&&d.body&&d.readyState!=='loading')ajusta(d,escala(f,d));}catch(e){}
}
setInterval(vai,300);
addEventListener('resize',vai);
window.AMDLargo={ajusta:vai};
})();
