/* Aparência dos botões que entram por cima do vídeo. Usado pelo convite e pelo painel, para os dois desenharem igual.
   Cada botão pode trazer st = {bg,tx,bd: cores #rrggbb; bw: borda em px; r: cantos em px; fs: letra em px; ff: fonte; op: fundo de 0 a 100;
   sh: sombra; an: efeito de entrada; pu: pulsando; up: maiúsculas}. Sem st valem os campos antigos (c cor, z tamanho, nb sem borda). */
window.BOT=(()=>{
 const COR={a:['#ffc53d','#10292b'],v:['#17a35b','#ffffff'],r:['#e8392d','#ffffff'],b:['#ffffff','#10292b']},
 FONTES={baloo:['Baloo 2','Baloo+2:wght@800'],mont:['Montserrat','Montserrat:wght@800'],pop:['Poppins','Poppins:wght@700'],osw:['Oswald','Oswald:wght@700'],bebas:['Bebas Neue','Bebas+Neue'],anton:['Anton','Anton'],slab:['Roboto Slab','Roboto+Slab:wght@800'],play:['Playfair Display','Playfair+Display:wght@800'],paci:['Pacifico','Pacifico'],lob:['Lobster','Lobster'],dan:['Dancing Script','Dancing+Script:wght@700'],mark:['Permanent Marker','Permanent+Marker']},
 ENTRA={pop:'Pulo',fade:'Surge devagar',sobe:'Sobe',desce:'Desce',esq:'Vem da esquerda',dir:'Vem da direita',zoom:'Zoom',gira:'Gira',nada:'Sem efeito'},
 PALETA=['#ffc53d','#17a35b','#e8392d','#ffffff','#10292b','#ff6b00','#7a2ff5','#1e88e5','#ff4f9a','#00bfa5'],
 hex=(x,d)=>/^#[0-9a-f]{6}$/i.test(x||'')?x.toLowerCase():d,num=(x,a,b,d)=>Number.isFinite(+x)&&x!==''&&x!==null&&x!==undefined?Math.max(a,Math.min(b,+x)):d,
 contraste=h=>{const n=parseInt(h.slice(1),16),l=(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255;return l>.6?'#10292b':'#ffffff';};
 /* junta o que foi escolhido com o padrão. um = é o único botão (vira redondo se ninguém escolheu o formato) */
 function norm(b,um){const s=b.st||{},k=COR[b.c]||COR.a,rd=b.f?b.f==='r':!!um,t=b.f==='t';
  return{rd,t,bg:hex(s.bg,k[0]),tx:hex(s.tx,t?hex(s.bg,k[0]):k[1]),bd:hex(s.bd,'#ffffff'),bw:num(s.bw,0,12,b.nb?0:rd?5:4),r:num(s.r,0,40,b.f==='q'?6:18),
   fs:num(s.fs,10,64,t?(b.z==='p'?19:b.z==='g'?35:26):b.z==='p'?15:b.z==='g'?27:rd?21:20),ff:FONTES[s.ff]?s.ff:'baloo',op:num(s.op,0,100,100),sh:s.sh===0?0:1,an:ENTRA[s.an]?s.an:'pop',pu:s.pu===0?0:1,up:s.up?1:0};}
 /* estilo em linha. painel = medidas acompanham o tamanho do vídeo pequeno (--e) e sem animação */
 function css(b,um,painel){const n=norm(b,um),px=v=>painel?`calc(${+v.toFixed(1)}px*var(--e,1))`:+v.toFixed(1)+'px',c=parseInt(n.bg.slice(1),16),
  o=[`font-family:'${FONTES[n.ff][0]}','Baloo 2',system-ui,sans-serif`,`font-size:${px(n.fs)}`,`color:${n.tx}`];if(n.up)o.push('text-transform:uppercase');
  if(n.t)o.push('background:none','border:0 solid transparent','box-shadow:none','padding:0','min-height:0');
  else{o.push(`background:rgba(${c>>16},${c>>8&255},${c&255},${n.op/100})`,`border:${px(n.bw)} solid ${n.bw?n.bd:'transparent'}`);if(!n.sh)o.push('box-shadow:none');
   if(n.rd)o.push(`width:${px(n.fs*6.6)}`,`height:${px(n.fs*6.6)}`,'border-radius:50%',`padding:${px(n.fs*.5)}`);else o.push(`border-radius:${px(n.r)}`,`padding:${px(n.fs*.4)} ${px(n.fs*.8)}`,`min-height:${px(n.fs*2.6)}`);}
  if(!painel){const e=n.an==='nada'?'':n.an==='pop'?'nasce .4s':`bt-${n.an} .45s backwards`,p=n.pu?`pulsa 1.3s ${e?'.45s':'0s'} ease-in-out infinite`:'';o.push(`--an:${[e,p].filter(x=>x).join(',')||'none'}`);}
  return o.join(';');}
 /* carrega só as fontes usadas */
 function fontes(L){const q=[...new Set(L)].filter(k=>FONTES[k]&&k!=='baloo'&&!document.querySelector(`link[data-bf="${k}"]`));for(const k of q){const l=document.createElement('link');l.rel='stylesheet';l.dataset.bf=k;l.href=`https://fonts.googleapis.com/css2?family=${FONTES[k][1]}&display=swap`;document.head.append(l);}}
 function quadros(){if(document.getElementById('bt-an'))return;const s=document.createElement('style');s.id='bt-an';s.textContent='@keyframes bt-fade{from{opacity:0}}@keyframes bt-sobe{from{opacity:0;translate:0 46px}}@keyframes bt-desce{from{opacity:0;translate:0 -46px}}@keyframes bt-esq{from{opacity:0;translate:-70px 0}}@keyframes bt-dir{from{opacity:0;translate:70px 0}}@keyframes bt-zoom{from{opacity:0;scale:2.4}}@keyframes bt-gira{from{opacity:0;rotate:-200deg;scale:.2}}';document.head.append(s);}
 return{COR,FONTES,ENTRA,PALETA,norm,css,fontes,quadros,contraste};
})();
