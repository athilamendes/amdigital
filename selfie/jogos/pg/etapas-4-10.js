/* Do Pedido à Gôndola: etapas 4 a 10 (20/12/2026). Usa as funções do pedido-gondola.html:
   M, $, intro, fim, relogio, toast, vibra, sleep, mist, pick, rnd, pessoa, MARCAS, MJA, PELE, CAB. */
(function(){
const css=`
.pg{position:absolute;inset:0;overflow:hidden}
.pg .topo{position:absolute;left:10px;right:10px;top:48px;background:#fff;color:#0d1b3e;border-radius:12px;padding:6px 10px;display:flex;gap:8px;align-items:center;font-weight:900;font-size:14px;line-height:1.15;z-index:3}
.pg .topo small{display:block;font-size:12px;font-weight:700;color:#4a5677}.pg .topo .lg{width:70px;height:30px;flex:none;position:relative}
.lgi{position:absolute;inset:0;background:center/contain no-repeat}.lgi.esc{background-color:#0d1b3e;border-radius:4px}
.prd{position:absolute;inset:0;background:center/contain no-repeat}
/* 4 gôndola */
#gon{background:linear-gradient(#efe9df 0 70%,#cbbfae 70%)}
#gon .estante{position:absolute;left:10px;right:10px;top:104px;bottom:150px;background:#7a8597;border-radius:10px;padding:8px;display:grid;grid-template-rows:repeat(3,minmax(0,1fr));gap:8px;box-shadow:inset 0 0 0 4px #5d6779}
#gon .prat{position:relative;background:linear-gradient(#f7f7f7 0 82%,#c9ced8 82%);border-radius:6px;display:grid;grid-template-columns:62px repeat(4,minmax(0,1fr));gap:4px;padding:4px;cursor:pointer;border:3px solid transparent}
#gon .prat .et{position:relative;background:#fff;border:2px solid #0d1b3e;border-radius:6px}
#gon .prat .sl{position:relative;border-bottom:3px solid #b4bac5}
#gon .prat.ok{border-color:#2fd36d}#gon .prat.err{border-color:#ff6b70;animation:treme .25s}
@keyframes treme{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#gon .carro{position:absolute;left:10px;right:10px;bottom:10px;height:130px;display:flex;align-items:center;gap:10px}
#gon .carro .prom{width:66px;height:112px;flex:none}#gon .carro .prom svg{width:100%;height:100%}
#gon .carro .bal{flex:1;background:#0d1b3e;color:#fff;border:3px solid #fb6a03;border-radius:14px;padding:8px;display:flex;gap:10px;align-items:center;min-width:0}
#gon .carro .bal .im{width:84px;height:84px;flex:none;position:relative;background:#fff;border-radius:10px}
#gon .carro .bal b{font-size:15px;line-height:1.2}#gon .carro .bal small{display:block;color:#c9d3ef;font-size:12px;font-weight:700;margin-top:3px}
/* 5 dono da loja */
#dono{background:radial-gradient(circle at 50% 0,#3b2a20,#181311 75%);padding:94px 10px 10px;display:flex;flex-direction:column;gap:6px;overflow:auto}
#dono .cena{display:flex;gap:10px;align-items:flex-start}#dono .cena .p{width:62px;height:104px;flex:none}#dono .cena svg{width:100%;height:100%}
#dono .fala{flex:1;background:#fff;color:#0d1b3e;border-radius:14px;padding:8px 10px;font-weight:800;font-size:14px;position:relative;min-height:96px}
#dono .fala::before{content:'';position:absolute;left:-10px;top:24px;border:10px solid transparent;border-right-color:#fff;border-left:0}
#dono .fala li{list-style:none;display:flex;gap:8px;align-items:center;margin:4px 0}#dono .fala li .im{width:34px;height:34px;position:relative;flex:none}
#dono .fala li em{font-style:normal;color:#fb6a03;font-weight:900;font-size:18px;min-width:34px}
#dono .fala.esconde li{filter:blur(9px)}
#dono .lin{display:grid;grid-template-columns:36px 1fr;gap:6px;align-items:center;background:#241c19;border-radius:10px;padding:4px 6px}
#dono .lin .im{width:36px;height:36px;position:relative;background:#fff;border-radius:8px}
#dono .lin b{font-size:12px;display:block;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dono .qs{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}#dono .qs button{font:900 14px Mont,system-ui;border:0;border-radius:8px;padding:6px 0;background:#3a2f2a;color:#fff}
#dono .qs button.on{background:#fb6a03}#dono .qs button.cer{box-shadow:0 0 0 3px #2fd36d}#dono .qs button.err{background:#ff6b70}
/* sino do pedido (rolos com as logos; parar no tempo certo) */
#sino{background:radial-gradient(circle at 50% 30%,#3a2f6b,#181311 75%);padding:92px 12px 12px;display:flex;flex-direction:column;align-items:center;gap:12px}
#sino .maq{width:100%;max-width:380px;background:#0d1b3e;border:4px solid #fb6a03;border-radius:18px;padding:10px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;position:relative}
#sino .maq::after{content:'';position:absolute;left:6px;right:6px;top:50%;height:3px;margin-top:-1px;background:#fb6a0388;pointer-events:none}
#sino .rolo{height:120px;background:#fff;border-radius:10px;overflow:hidden;position:relative;box-shadow:inset 0 10px 14px -8px #0008,inset 0 -10px 14px -8px #0008}
#sino .rolo.par{box-shadow:0 0 0 3px #2fd36d,inset 0 10px 14px -8px #0008,inset 0 -10px 14px -8px #0008}
#sino .fita{position:absolute;left:0;right:0;top:0;will-change:transform}
#sino .sb{height:80px;position:relative;margin:0 6px}#sino .sb .lgi{inset:10px 2px}
#sino .tent{display:flex;gap:6px}#sino .tent i{width:14px;height:14px;border-radius:50%;background:#3a2f2a;border:2px solid #fff4}#sino .tent i.on{background:#fb6a03}#sino .tent i.ok{background:#2fd36d}#sino .tent i.err{background:#ff6b70}
#sino .ped{display:flex;gap:8px;font-size:28px}#sino .ped span{opacity:.25}#sino .ped span.ok{opacity:1}
#sino .sinoB{font-size:92px;line-height:1;border:0;background:none;cursor:pointer;filter:drop-shadow(0 6px 16px #ffd23f88);transform-origin:50% 10%}
#sino .sinoB.toca{animation:balanca .18s 6 alternate}@keyframes balanca{from{transform:rotate(-18deg)}to{transform:rotate(18deg)}}
#sino .ms{font-weight:900;font-size:18px;text-align:center;min-height:24px}
/* 6 sistema */
#sis{background:#dfe5ee;color:#14203f;padding:48px 10px 10px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:6px}
#sis .jan{background:#fff;border-radius:10px;box-shadow:0 4px 14px #0002;overflow:auto}
#sis .jan .tb{background:#0d1b3e;color:#fff;font-weight:900;font-size:13px;padding:6px 10px;display:flex;justify-content:space-between}
#sis table{width:100%;border-collapse:collapse;font-size:13px}#sis td{padding:4px 8px;border-top:1px solid #e3e7ef;font-weight:700;font-size:12.5px}
#sis td.q{width:64px;text-align:center;font-weight:900;font-size:16px;background:#f3f5f9}#sis tr.on td.q{background:#fff3e6;box-shadow:inset 0 0 0 2px #fb6a03}
#sis tr.ok td.q{background:#e3f9ec;color:#16893f}#sis tr.err td.q{background:#ffe3e4;color:#c0272d}
#sis .papel{background:#fffbe9;border:1px dashed #c8b77a;border-radius:8px;padding:5px 10px;font:700 12px/1.35 'Courier New',monospace;color:#3b3220}
#sis .tec{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}#sis .tec button{font:900 20px Mont,system-ui;border:0;border-radius:10px;padding:10px 0;background:#fff;color:#0d1b3e;box-shadow:0 3px 0 #b9c2d3}
#sis .tec button.ac{background:#fb6a03;color:#fff;box-shadow:0 3px 0 #a94400}#sis .tec button.ap{background:#e9ecf2}
/* 7 fábrica */
#fab{background:linear-gradient(#3c4452 0 40%,#2a303b 40%)}
#fab .faixa{position:absolute;left:0;right:0;height:96px;background:repeating-linear-gradient(90deg,#1f242c 0 18px,#272d37 18px 36px);border-top:5px solid #9aa3b2;border-bottom:5px solid #9aa3b2}
#fab .faixa.a{animation:esteira .6s linear infinite}@keyframes esteira{to{background-position:-36px 0}}
#fab .cx{position:absolute;width:78px;height:70px;background:#c8955a;border:3px solid #8a5d33;border-radius:6px;cursor:pointer;display:grid;place-items:center}
#fab .cx .lab{position:absolute;left:8px;right:8px;top:14px;bottom:14px;background:#fff;border-radius:4px}
#fab .cx.amassada{border-radius:22px 4px 26px 8px;transform:rotate(-8deg) scaleY(.86);background:#a87a48}
#fab .cx.amassada::after{content:'⚠️';position:absolute;right:-8px;top:-12px;font-size:20px}
#fab .cx.tirou{transition:transform .3s,opacity .3s;transform:translateY(-80px) scale(.5);opacity:0}
#fab .cx.mal{box-shadow:0 0 0 4px #ff6b70}
#fab .leg{position:absolute;left:10px;right:10px;bottom:10px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;font-weight:800;font-size:12px;text-align:center}
#fab .leg div{background:#0006;border-radius:10px;padding:6px 4px}
/* 8 caminhão */
#est{background:#4c9a45}
#est .pista{position:absolute;left:12%;right:12%;top:0;bottom:0;background:#3d3f45;border-left:6px solid #e9e9e9;border-right:6px solid #e9e9e9}
#est .faixas{position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 40px,#f4d03f 40px 80px);background-size:6px 120px;background-repeat:repeat-y;background-position:33.3% 0,66.6% 0}
#est .ln{position:absolute;top:0;bottom:0;width:6px;background:repeating-linear-gradient(#f4d03f 0 40px,transparent 40px 80px)}
#est .ob{position:absolute;width:56px;height:56px;margin-left:-28px;display:grid;place-items:center;font-size:40px}
#est .cam{position:absolute;bottom:22px;width:70px;height:128px;margin-left:-35px;transition:left .14s ease-out}
#est .cam .cab{position:absolute;left:8px;right:8px;top:0;height:30px;background:#fb6a03;border-radius:10px 10px 4px 4px}
#est .cam .bau{position:absolute;left:0;right:0;top:32px;bottom:0;background:#fff;border:3px solid #0d1b3e;border-radius:6px}
#est .cam .bau .lgi{inset:16px 6px}
#est .cam.bateu{animation:treme .3s 2}
#est .meta{position:absolute;left:12px;right:12px;bottom:6px;height:8px;background:#0005;border-radius:9px;overflow:hidden;z-index:3}#est .meta i{display:block;height:100%;background:#2fd36d;width:0}
#est .toq{position:absolute;left:0;right:0;bottom:22px;display:flex;justify-content:space-between;padding:0 6px;z-index:3;pointer-events:none;font-size:30px;opacity:.75}
/* 9 depósito */
#dep{background:linear-gradient(#5a646f 0 30%,#8a8f96 30%);padding:52px 10px 10px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px}
#dep .nf{background:#fff;color:#14203f;border-radius:10px;padding:6px 10px;font-size:12.5px;font-weight:700;overflow:auto;max-height:40vh}
#dep .nf b{display:block;font-size:12px;color:#4a5677;letter-spacing:.06em}#dep .nf .li{display:flex;justify-content:space-between;gap:6px;border-top:1px dashed #d3d8e2;padding:2px 0}#dep .nf .li span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dep .nf .li.on{background:#fff3e6;font-weight:900}
#dep .che{min-height:0;overflow:hidden;background:#c8955a;border:4px solid #8a5d33;border-radius:12px;display:grid;grid-template-columns:min(110px,30%) minmax(0,1fr);gap:10px;align-items:center;padding:10px;color:#fff}
#dep .che .im{position:relative;height:min(110px,100%);aspect-ratio:1;max-width:100%;background:#fff;border-radius:10px}#dep .che b{font-size:15px;overflow:hidden;line-height:1.2;text-shadow:0 1px 2px #0008}#dep .che em{display:block;font-style:normal;font-size:34px;font-weight:900;color:#fff}
#dep .bts{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}#dep .bts button{font:900 18px Mont,system-ui;border:0;border-radius:14px;padding:14px 0;color:#fff;box-shadow:0 5px 0 #0004}
#dep .bts .s{background:#2fa55a}#dep .bts .n{background:#d8434a}
/* 10 consumidor */
#cons{background:linear-gradient(#f3efe8 0 64%,#d8cfc2 64%)}
#cons .estante{position:absolute;left:10px;right:10px;top:150px;height:min(52%,380px);background:#7a8597;border-radius:10px;padding:8px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:8px;box-shadow:inset 0 0 0 4px #5d6779}
#cons .it{position:relative;background:#fff;border-radius:8px;cursor:pointer;border:3px solid transparent}#cons .it .prd{inset:6px}
#cons .it span{position:absolute;left:2px;right:2px;bottom:2px;font-size:10px;font-weight:800;color:#0d1b3e;text-align:center;line-height:1.1;max-height:22px;overflow:hidden}
#cons .it.ok{border-color:#2fd36d}#cons .it.err{border-color:#ff6b70;animation:treme .25s}
#cons .cli{position:absolute;left:10px;right:10px;top:92px;height:54px;display:flex;gap:8px;align-items:center}
#cons .cli .p{width:34px;height:54px;flex:none}#cons .cli svg{width:100%;height:100%}
#cons .cli .fala{flex:1;background:#0d1b3e;color:#fff;border-radius:12px;padding:6px 10px;font-weight:800;font-size:14px;line-height:1.2;border:2px solid #fb6a03}
#cons .cli .fala small{display:block;font-size:11px;color:#c9d3ef}
#cons .pac{position:absolute;left:10px;right:10px;top:calc(150px + min(52%,380px) + 10px);height:8px;background:#0002;border-radius:9px;overflow:hidden}#cons .pac i{display:block;height:100%;background:#fb6a03}
#cons .caixa{position:absolute;left:10px;right:10px;bottom:10px;display:flex;justify-content:center;gap:6px;flex-wrap:wrap;font-size:24px;min-height:34px}
`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);

let PRD=null;
async function carrega(){if(PRD)return PRD;try{PRD=await (await fetch('pg/prod/lista.json')).json();}catch(e){PRD={};}return PRD;}
const LOJA='Casa & Construção Bom Preço';
function marcas3(){const b=MJA.slice();while(b.length<3){const m=pick(MARCAS);if(!b.includes(m))b.push(m);}return b.slice(0,3);}
const lgH=m=>'<i class="lgi'+(m[0]==='nh'?' esc':'')+'" style="background-image:url(../quiz/logo/'+m[0]+'.png)"></i>';
const prH=f=>'<i class="prd" style="background-image:url(pg/prod/'+f+')"></i>';
function itens(m,n){const l=(PRD[m[0]]||[]).map(x=>({m,n:x[0],f:x[1]}));return mist(l).slice(0,n);}
function hud(a,b){return '<div class="hud"><span class="pill" id="hA">'+a+'</span><span class="pill" id="hB">'+b+'</span></div>';}
const nome=x=>x.n.length>26?x.n.slice(0,25)+'…':x.n;
let PEDIDOS=[];/* o que o dono pediu (etapa 5) e vai para o sistema (6), fábrica (7) e depósito (9) */

/* ---------- ETAPA 4: gôndola com o promotor ---------- */
window.fase4=async function(){await carrega();const B=marcas3();
 await intro(3,'Abasteça a <em>gôndola</em>','Na loja, o promotor está com o carrinho cheio. Cada produto vai na <b>prateleira da sua marca</b>: veja o produto e toque na prateleira certa. 35 segundos.','🛒');
 const fila=mist(B.flatMap(m=>{const l=itens(m,4);while(l.length<4)l.push(l[l.length%Math.max(1,l.length)]||{m,n:m[1],f:''});return l;}));
 M.innerHTML='<div class="pg" id="gon"><div class="estante">'+B.map((m,i)=>'<div class="prat" data-i="'+i+'"><div class="et">'+lgH(m)+'</div>'+'<div class="sl"></div>'.repeat(4)+'</div>').join('')+'</div>'+
  '<div class="carro"><div class="prom">'+pessoa({pele:PELE[2],cab:CAB[0],roupa:'#fb6a03'})+'</div><div class="bal"><div class="im" id="gIm"></div><div><b id="gNm"></b><small>Em qual prateleira vai?</small></div></div></div></div>'+hud('🛒 0 de 12','+0');
 let tot=0,ac=0,er=0,k=0,t0=performance.now();const cheio=[0,0,0];
 const mostra=()=>{const x=fila[k];$('#gIm').innerHTML=x.f?prH(x.f):lgH(x.m);$('#gNm').textContent=nome(x);t0=performance.now();};mostra();
 await new Promise(res=>{const rl=relogio(35,()=>res());
  M.querySelectorAll('.prat').forEach(p=>p.onclick=()=>{if(k>=fila.length)return;const x=fila[k],i=Number(p.dataset.i);
   if(B[i]===x.m){const sl=p.querySelectorAll('.sl')[cheio[i]++];if(sl)sl.innerHTML=x.f?prH(x.f):'';const pt=Math.max(10,Math.round(25-(performance.now()-t0)/200));tot+=pt;ac++;vibra(20);p.classList.remove('err');p.classList.add('ok');setTimeout(()=>p.classList.remove('ok'),250);toast('+'+pt,true);
    k++;$('#hA').textContent='🛒 '+k+' de 12';if(k>=fila.length){rl.para();res();return;}mostra();}
   else{tot-=5;er++;vibra([30,40,30]);p.classList.add('err');setTimeout(()=>p.classList.remove('err'),300);toast('Prateleira errada −5',false);}
   $('#hB').textContent=(tot>=0?'+':'')+tot;});});
 M.querySelectorAll('.prat').forEach(p=>p.onclick=null);tot=Math.max(0,tot);await sleep(600);
 await fim(3,tot,[['Produtos na prateleira certa',ac+' de 12'],['Prateleira errada',String(er)]]);};

/* ---------- ETAPA 5: pedido do dono da loja ---------- */
window.fase5=async function(){await carrega();const B=marcas3();
 await intro(4,'O <em>pedido</em> do dono da loja','O dono da loja vai falar o pedido <b>uma vez só</b>. Guarde as quantidades! Depois a fala some e você marca no bloco de pedido quanto ele pediu de cada produto (0 = não pediu).','🤝');
 const QT=[2,4,6,8,10,12];let tot=0,ac=0,nl=0;PEDIDOS=[];
 const todos=mist(B.flatMap(m=>itens(m,4)));
 for(let r=0;r<3;r++){const n=r<2?3:4,ped=todos.splice(0,n).map(x=>({...x,q:pick(QT)})),extra=todos.splice(0,1).map(x=>({...x,q:0})),lin=mist(ped.concat(extra));
  M.innerHTML='<div class="pg" id="dono"><div class="topo"><div class="lg" style="width:auto;font-size:26px;line-height:30px">🏪</div><div>'+LOJA+'<small>Pedido '+(r+1)+' de 3 · guarde as quantidades</small></div></div>'+
   '<div class="cena"><div class="p">'+pessoa({pele:PELE[(r+1)%4],cab:CAB[(r+2)%5],roupa:'#2f9d5a',cabelo:r===1?'longo':'curto',ocu:r===2})+'</div><div class="fala" id="fala"><div style="font-size:13px;color:#4a5677;margin-bottom:4px">Anota aí, por favor:</div><ul style="padding:0;margin:0">'+ped.map(x=>'<li><em>'+x.q+'</em><span class="im">'+prH(x.f)+'</span>'+nome(x)+'</li>').join('')+'</ul></div></div>'+
   '<div id="blk" style="display:grid;gap:6px;opacity:.25;pointer-events:none"><div style="font-size:13px;font-weight:700;text-align:center;padding:6px 8px;border-radius:10px;background:#ffc93326;color:#ffd970">🤐 Agora é com você! Marque quanto ele pediu de cada produto. <b>Tem 1 produto aqui que ele NÃO pediu: marque 0.</b></div>'+lin.map((x,i)=>'<div class="lin" data-i="'+i+'"><span class="im">'+prH(x.f)+'</span><div><b>'+nome(x)+'</b><div class="qs">'+[0].concat(QT).map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')+'</div></div></div>').join('')+'</div>'+
   '<button class="bt" id="ok5" style="opacity:.25;pointer-events:none">✔ Fechar o pedido</button></div>'+hud('🤝 Pedido '+(r+1)+' de 3','+'+tot);
  const ver=5+n-3;const rl=relogio(ver,()=>{});await sleep(ver*1000);
  $('#fala').classList.add('esconde');$('#fala').insertAdjacentHTML('beforeend','<div style="position:absolute;inset:0;display:grid;place-items:center;font-size:15px;color:#0d1b3e">🤐 Agora é com você!</div>');
  await sleep(700);M.querySelector('#dono .cena').style.display='none';$('#blk').style.cssText='display:grid;gap:6px';$('#ok5').style.cssText='';
  const esc=lin.map(()=>null);M.querySelectorAll('#blk .lin').forEach(l=>l.querySelectorAll('.qs button').forEach(b=>b.onclick=()=>{l.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');esc[Number(l.dataset.i)]=Number(b.dataset.q);}));
  await new Promise(res=>{const r2=relogio(15,res);$('#ok5').onclick=()=>{r2.para();res();};});
  let a=0;lin.forEach((x,i)=>{const l=M.querySelectorAll('#blk .lin')[i],bs=l.querySelectorAll('button');bs.forEach(b=>{b.onclick=null;if(Number(b.dataset.q)===x.q)b.classList.add('cer');else if(b.classList.contains('on'))b.classList.add('err');});if(esc[i]===x.q){a++;tot+=15;}});
  ac+=a;nl+=lin.length;PEDIDOS=PEDIDOS.concat(ped);toast(a===lin.length?'Pedido perfeito!':a+' de '+lin.length+' certos',a===lin.length);$('#hB').textContent='+'+tot;await sleep(1700);}
 await fim(4,tot,[['Linhas certas',ac+' de '+nl],['Pedidos anotados','3']]);};


/* ---------- ETAPA 6: sino do pedido (ritual da empresa: fechou pedido, toca o sino) ---------- */
function somSino(){try{const A=somSino.a||(somSino.a=new (window.AudioContext||window.webkitAudioContext)());const t=A.currentTime;
 [[880,1],[1320,.5],[1760,.35],[2640,.2]].forEach(([f,v])=>{const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25*v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+1.6);o.connect(g).connect(A.destination);o.start(t);o.stop(t+1.7);});}catch(e){}}
window.faseSino=async function(){await carrega();const B=marcas3(),S=B.concat(mist(MARCAS.filter(m=>!B.includes(m))).slice(0,2));
 await intro(5,'Toque o <em>sino</em>!','Na empresa, quando fecha um pedido, a gente corre e <b>toca o sino</b>. Os rolos giram com as logos das marcas: toque em <b>PARAR</b> para travar cada rolo e deixe as <b>3 logos iguais</b> na linha. Acertou, o pedido fechou: toque o sino! São 3 pedidos, com 3 tentativas cada.','🔔');
 let tot=0,fech=0;const SH=80;
 for(let r=0;r<3;r++){let ok=false;
  for(let a=0;a<3&&!ok;a++){
   M.innerHTML='<div class="pg" id="sino"><div class="ped">'+[0,1,2].map(i=>'<span class="'+(i<fech?'ok':'')+'">🔔</span>').join('')+'</div><div class="ms" id="ms">Pedido '+(r+1)+' de 3 · tentativa '+(a+1)+' de 3</div>'+
    '<div class="maq">'+[0,1,2].map(i=>'<div class="rolo" id="r'+i+'"><div class="fita"></div></div>').join('')+'</div>'+
    '<div class="tent">'+[0,1,2].map(i=>'<i class="'+(i<a?'err':i===a?'on':'')+'"></i>').join('')+'</div><button class="bt" id="par" style="max-width:380px">✋ PARAR</button></div>'+hud('🔔 Pedido '+(r+1)+' de 3','+'+tot);
   const N=S.length,vel=(3.2+r*1+a*.3)*SH;/* px por segundo */
   const ro=[0,1,2].map(i=>{const f=$('#r'+i+' .fita');const ord=mist(S.slice());f.innerHTML=ord.concat(ord,ord).map(m=>'<div class="sb">'+lgH(m)+'</div>').join('');return {f,ord,y:Math.floor(rnd()*N)*SH,v:vel*(1+i*.12),par:false};});
   let vivo=true,t0=performance.now();(function gira(t){if(!vivo)return;const dt=(t-t0)/1000;t0=t;ro.forEach(o=>{if(o.par)return;o.y=(o.y+o.v*dt)%(N*SH);o.f.style.transform='translateY('+(-(o.y)+20)+'px)';});requestAnimationFrame(gira);})(t0);
   let k=0;await new Promise(res=>{$('#par').onclick=()=>{const o=ro[k];/* para na logo que está na linha agora (sem sorteio) */const idx=Math.round(o.y/SH)%N;o.y=idx*SH;o.par=true;o.f.style.transition='transform .12s ease-out';o.f.style.transform='translateY('+(-(o.y)+20)+'px)';o.idx=idx;vibra(15);k++;if(k===3)res();};});
   vivo=false;$('#par').onclick=null;const L=ro.map(o=>o.ord[o.idx]);ok=L[0]===L[1]&&L[1]===L[2];
   if(ok){ro.forEach((o,i)=>$('#r'+i).classList.add('par'));const p=[50,35,20][a];tot+=p;fech++;toast('Pedido fechado! +'+p,true);vibra(40);await sleep(900);
    $('#par').outerHTML='<button class="sinoB" id="sn">🔔</button>';$('#ms').textContent='Corre e toque o sino!';const t1=performance.now();
    await new Promise(res=>{const to=setTimeout(res,4000);$('#sn').onclick=()=>{clearTimeout(to);const rap=performance.now()-t1<2000;somSino();vibra([60,40,60]);$('#sn').classList.add('toca');const b=rap?15:5;tot+=b;toast('🔔 Blém! +'+b,true);setTimeout(res,1300);};});}
   else{const iguais=L[0]===L[1]||L[1]===L[2]||L[0]===L[2];toast(iguais?'Quase! Só 2 iguais':'Não fechou',false);vibra([30,40,30]);await sleep(1300);}
   $('#hB').textContent='+'+tot;}
  if(!ok){toast('Esse pedido escapou 😕',false);await sleep(900);}}
 await fim(5,tot,[['Pedidos fechados',fech+' de 3'],['Sino tocado',fech+'x 🔔']]);};
/* ---------- ETAPA 7: pedido no sistema (assistente comercial) ---------- */
window.fase6=async function(){await carrega();
 await intro(6,'Pedido no <em>sistema</em>','Você é a assistente comercial: digite no sistema as quantidades do pedido em papel, linha por linha, e envie para a fábrica. Rápido e sem erro! 45 segundos.','💻');
 const L=(PEDIDOS.length?PEDIDOS:mist(marcas3().flatMap(m=>itens(m,3))).map(x=>({...x,q:pick([2,4,6,8,10,12])}))).slice(0,8);
 const npd=1000+Math.floor(rnd()*8999);
 M.innerHTML='<div class="pg" id="sis"><div class="papel"><b>PEDIDO (papel) · '+LOJA+'</b><br>'+L.map(x=>x.q+' × '+nome(x)).join('<br>')+'</div>'+
  '<div class="jan"><div class="tb"><span>💻 Sistema · Pedido nº '+npd+'</span><span id="sT">0/'+L.length+'</span></div><table>'+L.map((x,i)=>'<tr data-i="'+i+'"><td>'+nome(x)+' <small style="color:#7a859b">· '+x.m[1]+'</small></td><td class="q"></td></tr>').join('')+'</table></div>'+
  '<div class="tec">'+[1,2,3,'⌫',4,5,6,0,7,8,9,'OK'].map(k=>'<button data-k="'+k+'" class="'+(k==='OK'?'ac':k==='⌫'?'ap':'')+'">'+k+'</button>').join('')+'</div></div>'+hud('💻 Digitação','+0');
 let i=0,buf='',tot=0,ac=0;const trs=M.querySelectorAll('#sis tr');const marca=()=>{trs.forEach((t,j)=>t.classList.toggle('on',j===i));if(trs[i]){trs[i].querySelector('.q').textContent=buf;trs[i].scrollIntoView({block:'nearest'});}};marca();
 await new Promise(res=>{const rl=relogio(45,res);
  M.querySelectorAll('.tec button').forEach(b=>b.onclick=()=>{if(i>=L.length)return;const k=b.dataset.k;
   if(k==='⌫')buf=buf.slice(0,-1);else if(k==='OK'){if(!buf)return;const v=Number(buf);const t=trs[i];t.classList.remove('on');if(v===L[i].q){t.classList.add('ok');ac++;tot+=15;vibra(15);}else{t.classList.add('err');t.querySelector('.q').textContent=buf+'≠'+L[i].q;vibra([30,40,30]);}
    i++;buf='';$('#sT').textContent=i+'/'+L.length;$('#hB').textContent='+'+tot;if(i>=L.length){const bon=Math.round(rl.resta());tot+=bon;rl.para();toast('Enviado para a fábrica! +'+bon,true);setTimeout(res,1100);return;}}
   else if(buf.length<3)buf+=k;marca();});});
 M.querySelectorAll('.tec button').forEach(b=>b.onclick=null);await sleep(300);
 await fim(6,tot,[['Linhas digitadas certas',ac+' de '+L.length],['Bônus do tempo','sobra em segundos']]);};

/* ---------- ETAPA 7: fábrica (controle de qualidade) ---------- */
window.fase7=async function(){await carrega();const B=marcas3(),F=B[0];
 await intro(7,'A <em>fábrica</em> produz','O pedido chegou na fábrica da '+F[1]+'. Na esteira, <b>tire as caixas com problema</b>: amassada, sem etiqueta ou com a marca errada. Caixa boa passa direto. 25 segundos.','🏭');
 M.innerHTML='<div class="pg" id="fab"><div class="topo"><div class="lg">'+lgH(F)+'</div><div>Fábrica '+F[1]+'<small>Toque só nas caixas com problema</small></div></div><div class="faixa a" id="fx1" style="top:34%"></div><div class="faixa a" id="fx2" style="top:62%"></div>'+
  '<div class="leg"><div>📦 Boa: deixa passar</div><div>⚠️ Amassada ou sem etiqueta</div><div>🔁 Marca errada</div></div></div>'+hud('🏭 0 tiradas','+0');
 const A=$('#fab'),W=A.clientWidth,H=A.clientHeight;let tot=0,tir=0,esc=0,errou=0,vivo=true;const cxs=[];
 function nova(){if(!vivo)return;const linha=rnd()<.5?0:1,tipo=rnd()<.42?pick(['amassada','sem','outra']):'boa';const d=document.createElement('div');d.className='cx'+(tipo==='amassada'?' amassada':'');
  const mm=tipo==='outra'?pick(MARCAS.filter(x=>x!==F)):F;d.innerHTML=tipo==='sem'?'':'<div class="lab">'+lgH(mm)+'</div>';d.tipo=tipo;d.x=-90;d.style.left=d.x+'px';d.style.top=(H*(linha?0.62:0.34)+13)+'px';A.append(d);cxs.push(d);
  d.onpointerdown=()=>{if(d.feito)return;d.feito=1;if(tipo!=='boa'){tot+=15;tir++;vibra(20);toast('Tirou! +15',true);d.classList.add('tirou');}else{tot-=10;errou++;d.classList.add('mal');vibra([30,40,30]);toast('Essa estava boa! −10',false);}$('#hA').textContent='🏭 '+tir+' tiradas';$('#hB').textContent=(tot>=0?'+':'')+tot;};}
 let t0=performance.now(),prox=0,ini=t0;(function anda(t){if(!vivo)return;const dt=(t-t0)/1000;t0=t;const vel=110+((t-ini)/1000)*6;
  if(t>prox){nova();prox=t+700-Math.min(350,(t-ini)/60);}
  cxs.forEach(d=>{if(d.saiu)return;d.x+=vel*dt;d.style.left=d.x+'px';if(d.x>W+10){d.saiu=1;d.remove();if(!d.feito&&d.tipo!=='boa'){tot-=10;esc++;toast('Passou com problema! −10',false);$('#hB').textContent=(tot>=0?'+':'')+tot;}}});requestAnimationFrame(anda);})(t0);
 await new Promise(res=>relogio(25,res));vivo=false;$('#fx1').classList.remove('a');$('#fx2').classList.remove('a');tot=Math.max(0,tot);await sleep(500);
 await fim(7,tot,[['Caixas com problema tiradas',String(tir)],['Passaram com problema',String(esc)],['Caixas boas tiradas por engano',String(errou)]]);};

/* ---------- ETAPA 8: caminhão (viagem até o depósito) ---------- */
window.fase8=async function(){await carrega();const F=marcas3()[0];
 await intro(8,'O <em>caminhão</em> na estrada','O pedido foi para o caminhão. Leve a carga até o depósito do cliente: <b>toque à esquerda ou à direita</b> (ou deslize) para trocar de faixa, desvie dos buracos e cones e pegue ⛽. 25 segundos.','🚚');
 M.innerHTML='<div class="pg" id="est"><div class="pista" id="pis"><i class="ln" style="left:calc(33.3% - 3px)"></i><i class="ln" style="left:calc(66.6% - 3px)"></i><div class="cam" id="cam"><div class="cab"></div><div class="bau">'+lgH(F)+'</div></div></div><div class="toq"><span>◀</span><span>▶</span></div><div class="meta"><i id="mt"></i></div></div>'+hud('🚚 0 km','+0');
 const P=$('#pis'),PW=P.clientWidth,PH=P.clientHeight,cam=$('#cam');let fx=1,tot=0,bat=0,gas=0,vivo=true,inv=0;const xF=f=>PW*(f*2+1)/6;const poe=()=>{cam.style.left=xF(fx)+'px';};poe();
 const muda=d=>{if(!vivo)return;fx=Math.max(0,Math.min(2,fx+d));poe();};
 let sx=null;M.onpointerdown=e=>{sx=e.clientX;};M.onpointerup=e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>25)muda(dx>0?1:-1);else muda(e.clientX>innerWidth/2?1:-1);};
 const kb=e=>{if(e.key==='ArrowLeft')muda(-1);if(e.key==='ArrowRight')muda(1);};addEventListener('keydown',kb);
 const obs=[];let t0=performance.now(),ini=t0,prox=t0+600;const D=25;
 (function anda(t){if(!vivo)return;const dt=(t-t0)/1000;t0=t;const el=(t-ini)/1000,vel=PH*(0.55+el*0.03);
  P.querySelectorAll('.ln').forEach(l=>{l.style.backgroundPositionY=((el*vel)%80)+'px';});
  if(t>prox){const f=Math.floor(rnd()*3),tp=rnd()<.22?'⛽':pick(['🚧','🕳️','🚧','🪨']);const d=document.createElement('div');d.className='ob';d.textContent=tp;d.f=f;d.tp=tp;d.y=-60;d.style.left=xF(f)+'px';d.style.top=d.y+'px';P.append(d);obs.push(d);
   if(rnd()<.35&&el>6){const f2=(f+1+Math.floor(rnd()*2))%3,d2=d.cloneNode(true);d2.textContent='🚧';d2.f=f2;d2.tp='🚧';d2.y=-60;d2.style.left=xF(f2)+'px';P.append(d2);obs.push(d2);}
   prox=t+Math.max(420,900-el*22);}
  const cy=PH-22-128;obs.forEach(d=>{if(d.fora)return;d.y+=vel*dt;d.style.top=d.y+'px';
   if(d.f===fx&&d.y+50>cy+10&&d.y<cy+118&&!d.pego){d.pego=1;if(d.tp==='⛽'){gas++;tot+=10;d.remove();d.fora=1;toast('⛽ +10',true);vibra(15);}else if(t>inv){bat++;tot-=15;inv=t+700;cam.classList.remove('bateu');void cam.offsetWidth;cam.classList.add('bateu');toast('Bateu! −15',false);vibra([40,40,40]);}}
   if(d.y>PH+20){d.fora=1;d.remove();}});
  $('#mt').style.width=Math.min(100,el/D*100)+'%';$('#hA').textContent='🚚 '+Math.round(el/D*480)+' km';$('#hB').textContent=(tot>=0?'+':'')+tot;requestAnimationFrame(anda);})(t0);
 await new Promise(res=>relogio(D,res));vivo=false;M.onpointerdown=M.onpointerup=null;removeEventListener('keydown',kb);
 const base=Math.max(20,80-bat*10);tot=Math.max(0,tot+base);toast('Chegou ao depósito! 📦',true);await sleep(1200);
 await fim(8,tot,[['Chegada no depósito','+'+base],['Batidas',String(bat)],['⛽ Combustível',String(gas)]]);};

/* ---------- ETAPA 9: depósito do cliente (conferência) ---------- */
window.fase9=async function(){await carrega();
 await intro(9,'O <em>depósito</em> recebe','A carga chegou no depósito do cliente. Confira cada volume com a <b>nota fiscal</b>: produto e quantidade iguais? Toque em <b>Confere</b> ou <b>Divergente</b>. 6 segundos cada.','📦');
 const base=(PEDIDOS.length?PEDIDOS:mist(marcas3().flatMap(m=>itens(m,3))).map(x=>({...x,q:pick([2,4,6,8,10,12])}))).slice(0,8);
 const todosP=marcas3().flatMap(m=>(PRD[m[0]]||[]).map(x=>({m,n:x[0],f:x[1]})));
 const chk=base.map(x=>{const r=rnd();if(r<.25)return {nf:x,vem:{...x,q:x.q+pick([-2,2,4])},ok:false};if(r<.4){const o=pick(todosP.filter(y=>y.n!==x.n))||x;return {nf:x,vem:{...o,q:x.q},ok:o===x};}return {nf:x,vem:x,ok:true};});
 let tot=0,ac=0;
 for(let i=0;i<chk.length;i++){const c=chk[i];
  M.innerHTML='<div class="pg" id="dep"><div class="nf"><b>NOTA FISCAL · '+LOJA+'</b>'+chk.map((y,j)=>'<div class="li'+(j===i?' on':'')+'"><span>'+nome(y.nf)+'</span><span>'+y.nf.q+'</span></div>').join('')+'</div>'+
   '<div class="che"><div class="im">'+prH(c.vem.f)+'</div><div><b>'+nome(c.vem)+'</b><em>'+c.vem.q+' un.</em><small style="font-weight:700">Volume '+(i+1)+' de '+chk.length+'</small></div></div>'+
   '<div class="bts"><button class="s" id="bS">✔ Confere</button><button class="n" id="bN">✖ Divergente</button></div></div>'+hud('📦 '+(i+1)+' de '+chk.length,'+'+tot);
  const r=await new Promise(res=>{const rl=relogio(6,()=>res(null));$('#bS').onclick=()=>{rl.para();res({v:true,t:rl.resta()});};$('#bN').onclick=()=>{rl.para();res({v:false,t:rl.resta()});};});
  if(r&&r.v===c.ok){const p=Math.round(12+r.t*1.5);tot+=p;ac++;vibra(20);toast('Certo! +'+p,true);}else{vibra([30,40,30]);toast(r?(c.ok?'Estava certo!':'Era divergente!'):'Tempo!',false);}
  await sleep(900);}
 await fim(9,tot,[['Conferências certas',ac+' de '+chk.length]]);};

/* ---------- ETAPA 10: consumidor compra ---------- */
window.fase10=async function(){await carrega();const B=marcas3();
 await intro(10,'O <em>consumidor</em> compra','A mercadoria voltou para a gôndola. Agora os clientes chegam: <b>toque na foto do produto que ele pediu</b> (sem nome, só pela imagem!) antes da paciência acabar. 8 clientes, cada vez mais rápido.','🎉');
 const prat=mist(B.flatMap(m=>itens(m,2))).slice(0,6);
 M.innerHTML='<div class="pg" id="cons"><div class="cli" id="cli"></div><div class="estante">'+prat.map((x,i)=>'<div class="it" data-i="'+i+'">'+prH(x.f)+'</div>').join('')+'</div><div class="pac"><i id="pac"></i></div><div class="caixa" id="cx"></div></div>'+hud('🎉 Cliente 1 de 8','+0');
 let tot=0,ac=0;const its=M.querySelectorAll('#cons .it');
 for(let c=0;c<8;c++){const q=pick(prat),seg=Math.max(2.6,6-c*.45);$('#hA').textContent='🎉 Cliente '+(c+1)+' de 8';
  $('#cli').innerHTML='<div class="p">'+pessoa({pele:pick(PELE),cab:pick(CAB),roupa:pick(['#2a5bd7','#d83a3a','#2f9d5a','#7a2cf0','#f0a020']),cabelo:pick(['curto','longo','careca'])})+'</div><div class="fala"><small>Cliente '+(c+1)+'</small>Você tem '+nome(q)+'?</div>';
  const r=await new Promise(res=>{const t0=performance.now();let vivo=true;(function b(){if(!vivo)return;const f=1-(performance.now()-t0)/(seg*1000);$('#pac').style.width=Math.max(0,f*100)+'%';if(f<=0){vivo=false;res(null);return;}requestAnimationFrame(b);})();
   its.forEach(el=>el.onclick=()=>{const x=prat[Number(el.dataset.i)];if(x===q){vivo=false;res((seg*1000-(performance.now()-t0))/1000);el.classList.add('ok');setTimeout(()=>el.classList.remove('ok'),300);}else{el.classList.add('err');setTimeout(()=>el.classList.remove('err'),300);tot-=5;vibra([30,40,30]);toast('Não é esse −5',false);$('#hB').textContent=(tot>=0?'+':'')+tot;}});});
  if(r!=null){const p=Math.round(15+r*4);tot+=p;ac++;vibra(25);toast('Vendido! +'+p,true);$('#cx').insertAdjacentHTML('beforeend','<span>🛍️</span>');}else toast('O cliente foi embora 😕',false);
  $('#hB').textContent=(tot>=0?'+':'')+tot;await sleep(800);}
 its.forEach(el=>el.onclick=null);tot=Math.max(0,tot);
 await fim(10,tot,[['Clientes atendidos',ac+' de 8'],['Ciclo completo','Do Pedido à Gôndola ✔']]);};
})();
