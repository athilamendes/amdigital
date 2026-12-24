/* EITAH Live Games · mais 10 jogos (carregado depois do portal, usa o mesmo motor, sons e layout).
   Jogos: Duelo de Reflexo, Cabo de Guerra, Duelo de Contas (2 jogadores), Troco Certo, Torre Perfeita,
   Mira no Centro, Siga a Seta, Ache o Diferente, Quantos Eram?, Desvia! (nave)
   + 7 (28/11): Pista das Cores, Salto Certo, Teto e Chão, Trilha Neon, Defenda o Centro, Tacada Certa, Abre e Fecha */
(function(){
const AMD=window.AMD;if(!AMD)return;
const {def,QUICK,ICON,h,rnd,shuffle,dec,SND,feedback,renderMenu}=AMD;
const $=id=>document.getElementById(id);

/* ---------- visual dos jogos novos ---------- */
const css=`
.duo{display:grid;grid-template-columns:1fr 1fr;gap:clamp(8px,1.6vw,16px);width:min(100%,900px)}
.duopad{height:min(36svh,320px);width:100%;min-width:0;border-radius:20px;border:4px solid transparent;background:var(--card);color:var(--muted);cursor:pointer;padding:10px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;font-weight:900;font-size:clamp(1.4rem,6vw,3.2rem);line-height:1.05;font-variant-numeric:tabular-nums}
.duopad small{font-size:clamp(.75rem,2.6vw,1.05rem);font-weight:800;letter-spacing:.12em;text-transform:uppercase}
.duopad.p1{border-color:rgba(255,201,51,.55)}.duopad.p2{border-color:rgba(77,163,255,.6)}
.duopad.p1 small{color:#ffc933}.duopad.p2 small{color:#4da3ff}
.duopad.go{background:var(--ok);color:var(--paper-ink)}.duopad.go small{color:var(--paper-ink)}
.duopad.early{background:var(--bad);color:#fff}.duopad.early small{color:#fff}
.duopad.win{background:var(--signal);color:var(--paper-ink)}.duopad.win small{color:var(--paper-ink)}
.duopad.pull:active{filter:brightness(1.25)}
.duoscore{display:flex;gap:.35em;align-items:baseline;font-weight:900;font-size:clamp(2.4rem,9vw,4.6rem);line-height:1;font-variant-numeric:tabular-nums}
.duoscore .c1{color:#ffc933}.duoscore .c2{color:#4da3ff}.duoscore span{color:var(--muted);font-size:.55em}
.duocol{display:flex;flex-direction:column;gap:clamp(8px,1.4svh,12px);min-width:0;padding:8px;border-radius:18px;border:3px solid rgba(255,201,51,.5)}
.duocol.p2{border-color:rgba(77,163,255,.6)}
.duocol small{font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:clamp(.75rem,2.6vw,1rem);color:#ffc933}
.duocol.p2 small{color:#4da3ff}
.duocol button{border:0;border-radius:14px;padding:clamp(14px,3.6svh,30px) 6px;font-weight:900;font-size:clamp(1.05rem,4.4vw,1.8rem);cursor:pointer;color:var(--paper-ink)}
.duocol button.y{background:var(--ok)}.duocol button.n{background:var(--bad);color:#fff}
.duocol.lock button{opacity:.35}
.eqs{font-weight:900;font-size:clamp(2.2rem,9vw,5rem);letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1}
.rope{position:relative;width:min(100%,900px);height:clamp(48px,8svh,76px);border-radius:999px;
  background:linear-gradient(90deg,rgba(255,201,51,.4) 0 12%,rgba(255,255,255,.07) 12% 88%,rgba(77,163,255,.45) 88%)}
.rope::before{content:"";position:absolute;left:3%;right:3%;top:50%;height:8px;margin-top:-4px;border-radius:4px;background:repeating-linear-gradient(90deg,#d8b47a 0 12px,#9c7640 12px 24px)}
.rope::after{content:"";position:absolute;left:50%;top:8%;bottom:8%;width:2px;margin-left:-1px;background:rgba(255,255,255,.35)}
.rope i{position:absolute;top:50%;left:50%;width:clamp(34px,6.4svh,56px);aspect-ratio:1;border-radius:50%;background:#fff;transform:translate(-50%,-50%);box-shadow:0 0 0 4px var(--bg);z-index:1;transition:left .08s linear}
.cgcena{width:min(100%,900px);background:linear-gradient(#8fd0f5,#d9f1fb 78%);border-radius:18px;overflow:hidden;color:#1e1714;flex:none}
.cgcena svg{display:block;width:100%;height:auto;overflow:hidden}
.cgn{display:flex;justify-content:space-between;gap:10px;padding:8px 10px 0;font-size:clamp(.95rem,3.8vw,1.4rem)}
.cgn b{padding:.25em .6em;border-radius:10px;max-width:48%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#181311}.cgn .p1{background:#ffc933}.cgn .p2{background:#4da3ff}
.cgt{display:flex;justify-content:space-between;align-items:center;background:#181311;color:#c2b5ad;padding:6px 16px;font-weight:900}
.cgt span{font-size:clamp(1.9rem,9vw,3.4rem);line-height:1;font-variant-numeric:tabular-nums}.cgt .p1{color:#ffc933}.cgt .p2{color:#4da3ff}.cgt small{font-size:1rem}
.cgp{animation:cgp .42s ease-in-out infinite alternate;transform-origin:0 141px}@keyframes cgp{from{transform:rotate(-2deg)}to{transform:rotate(-9deg)}}
.cgcena .cai .cgp{animation:none;transform:rotate(74deg);transition:transform .7s ease-in}.cgcena .festa .cgp{animation:cgf .28s ease-in-out infinite alternate}@keyframes cgf{from{transform:translateY(0)}to{transform:translateY(-12px)}}
.cgpad{width:min(100%,900px);height:min(38svh,340px);border:0;border-radius:24px;color:#181311;cursor:pointer;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2em;-webkit-tap-highlight-color:transparent}
.cgpad.p1{background:#ffc933;box-shadow:0 8px 0 #b88900}.cgpad.p2{background:#4da3ff;box-shadow:0 8px 0 #1c66b3}
.cgpad b{font-size:clamp(2.2rem,11vw,4.4rem);font-weight:900;line-height:1}.cgpad small{font-size:clamp(1rem,4.2vw,1.4rem);font-weight:800}
.cgpad.a{filter:brightness(1.12)}.cgpad:active{transform:translateY(5px)}.cgpad:disabled{opacity:1;cursor:default}
@media (max-height:520px) and (orientation:landscape){.cgcena{width:min(100%,104svh)}.cgn{padding-top:4px;font-size:.9rem}.cgt{padding:2px 12px}.cgt span{font-size:1.3rem}.cgpad{width:min(100%,104svh);height:21svh;border-radius:16px}.cgpad b{font-size:1.7rem}.cgpad small{font-size:.85rem}}
.troco{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(100%,560px)}
.troco div{background:var(--card);border-radius:16px;padding:clamp(10px,2svh,18px) 8px;display:flex;flex-direction:column;gap:4px}
.troco small{font-weight:800;font-size:clamp(.75rem,2.6vw,1rem);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.troco b{font-weight:900;font-size:clamp(1.5rem,6.4vw,2.8rem);font-variant-numeric:tabular-nums;white-space:nowrap}
.troco .pay b{color:var(--signal)}
.choices.money button{background:var(--paper);font-variant-numeric:tabular-nums;white-space:nowrap}
.cv{--cvh:min(46svh,540px);display:block;height:var(--cvh);width:min(100%,calc(var(--cvh)*.8));border-radius:18px;background:var(--card);touch-action:none;cursor:pointer}
.track{position:relative;width:min(100%,720px);height:clamp(58px,11svh,100px);border-radius:16px;overflow:hidden;
  background:linear-gradient(90deg,var(--card) 0 20%,#283094 20% 35%,#454fc4 35% 45%,var(--signal) 45% 55%,#454fc4 55% 65%,#283094 65% 80%,var(--card) 80%)}
.track i{position:absolute;top:0;bottom:0;left:0;width:8px;margin-left:-4px;background:#fff;box-shadow:0 0 0 3px var(--bg);border-radius:4px}
.track em{position:absolute;bottom:4px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:var(--paper-ink);border:2px solid #fff}
.shots{display:flex;gap:8px}.shots i{width:14px;height:14px;border-radius:50%;background:rgba(255,255,255,.18)}.shots i.on{background:var(--signal)}
.bigarrow{width:clamp(120px,24svh,230px);aspect-ratio:1;border-radius:26px;background:var(--card);display:grid;place-items:center}
.bigarrow svg{width:72%;height:72%;transition:transform .08s}
.legend{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;font-weight:700;font-size:clamp(.85rem,2.8vw,1.05rem);color:var(--muted)}
.legend b{color:var(--signal)}.legend b.r{color:var(--bad)}
.dpad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:min(100%,420px)}
.dpad button{border:0;border-radius:14px;background:var(--card-hi);padding:clamp(12px,3svh,26px) 0;cursor:pointer;display:grid;place-items:center}
.dpad button svg{width:clamp(28px,6svh,52px);height:clamp(28px,6svh,52px)}
.dpad button:active{background:var(--signal)}
.dpad .u{grid-column:2}.dpad .l{grid-column:1;grid-row:2}.dpad .d{grid-column:2;grid-row:2}.dpad .r{grid-column:3;grid-row:2}
.tiles.diff button{border-radius:clamp(6px,1.2vw,12px)}
.field{position:relative;width:min(100%,560px,calc(36svh*1.333));aspect-ratio:4/3;border-radius:18px;background:var(--card);overflow:hidden;display:grid;place-items:center}
.field i{position:absolute;width:11%;aspect-ratio:1;background:var(--sym) center/contain no-repeat;transform:translate(-50%,-50%)}
.field span{font-weight:900;font-size:clamp(1.2rem,4vw,2rem);color:var(--muted)}
.choices.q4{grid-template-columns:repeat(4,1fr);gap:10px}.joy{position:relative;width:min(100%,560px);height:clamp(64px,12svh,120px);flex:none;border-radius:18px;border:2px dashed rgba(255,201,51,.5);background:rgba(255,201,51,.08);touch-action:none;cursor:pointer;display:grid;place-items:center;overflow:hidden}
.joy.on{background:rgba(255,201,51,.16);border-style:solid}
.joy span{font-weight:900;font-size:clamp(1rem,4.2vw,1.35rem);color:var(--signal);display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;line-height:1.1}
.joy small{font-weight:700;font-size:.62em;color:var(--muted)}
.joy i{position:absolute;top:10%;bottom:10%;width:clamp(30px,8vw,48px);transform:translateX(-50%);border-radius:12px;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.35);pointer-events:none}
.cv.nave{--cvh:min(40svh,500px)}
.choices.dim button{opacity:.3;pointer-events:none}
@media (min-width:1200px) and (min-height:800px){
  .duo{width:min(100%,130svh)}.duopad{height:40svh;font-size:6svh}.duopad small{font-size:2svh}
  .duoscore{font-size:8svh}.eqs{font-size:9svh}.duocol button{font-size:3.4svh;padding:4svh 6px}.duocol small{font-size:2svh}
  .rope{width:min(100%,130svh);height:8svh}.troco{width:min(100%,80svh)}.troco b{font-size:5svh}.troco small{font-size:1.9svh}
  .cv{--cvh:52svh}.cv.nave{--cvh:48svh}.joy{width:min(100%,70svh);height:12svh}.joy span{font-size:2.6svh}.track{width:min(100%,110svh);height:11svh}.bigarrow{width:26svh}.legend{font-size:2.2svh}
  .dpad{width:min(100%,60svh)}.field{width:min(100%,80svh,calc(44svh*1.333))}
}
@media (orientation:portrait) and (max-width:700px) and (min-height:600px){
  .duo{width:100%}.duopad{height:36svh;font-size:7vw}.duopad small{font-size:3.4vw}
  .duoscore{font-size:12vw}.eqs{font-size:12vw}.duocol button{font-size:5.6vw;padding:4.2svh 4px}
  .troco b{font-size:7.4vw}.cv{--cvh:46svh}.cv.nave{--cvh:38svh}.joy{width:100%;height:13svh}.track{width:100%}.bigarrow{width:30vw;max-width:26svh}
  .dpad{width:100%}.dpad button{padding:3.2svh 0}.field{width:min(100%,calc(32svh*1.333))}.choices.q4 button{padding:3.4svh 4px;font-size:7vw}
}
@media (max-height:520px) and (orientation:landscape){
  .duopad{height:44svh;font-size:1.6rem}.duoscore{font-size:2.2rem}.eqs{font-size:2.2rem}
  .duocol button{padding:10px 4px;font-size:1rem}.rope{height:44px}
  .troco b{font-size:1.4rem}.troco div{padding:6px}.cv{--cvh:64svh}.cv.nave{--cvh:50svh}.joy{height:22svh;min-height:56px}.track{height:52px}
  .bigarrow{width:28svh}.dpad{width:min(100%,300px);gap:6px}.dpad button{padding:8px 0}.dpad button svg{width:24px;height:24px}
  .field{width:min(100%,calc(46svh*1.333))}
}`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);

/* ---------- teclas dos jogos novos (só valem enquanto o jogo está na tela) ---------- */
let keyH=null;
function keys(el,fn){keyH={el,fn};}
document.addEventListener('keydown',e=>{if(!keyH||!keyH.el.isConnected||$('stage').hidden||e.repeat)return;if(keyH.fn(e))e.preventDefault();});

const symImg=()=>document.querySelector('.amd img');
function rr(c,x,y,w,hh,r){r=Math.min(r,w/2,hh/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+hh,r);c.arcTo(x+w,y+hh,x,y+hh,r);c.arcTo(x,y+hh,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function canvasOf(cv){const o={c:cv.getContext('2d'),W:0,H:0};
  o.fit=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);if(r.width&&(Math.abs(r.width-o.W)>.5||Math.abs(r.height-o.H)>.5)){o.W=r.width;o.H=r.height;cv.width=Math.round(o.W*d);cv.height=Math.round(o.H*d);o.c.setTransform(d,0,0,d,0,0);}return o;};
  return o;}
const pts=s=>s+(s===1?' ponto':' pontos');
const P1='Jogador 1',P2='Jogador 2';

/* ---------- ícones ---------- */
const S='stroke="#ffc933" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"';
Object.assign(ICON,{
  duelo:`<svg viewBox="0 0 32 32"><g ${S}><path d="M3 16h7M22 16h7"/><path d="M17.5 7 13 16h6l-4.5 9"/></g></svg>`,
  cabo:`<svg viewBox="0 0 32 32"><g ${S}><path d="M3 16h26M7 10v12M25 10v12"/></g><circle cx="16" cy="16" r="3.6" fill="#ffc933"/></svg>`,
  duelocontas:`<svg viewBox="0 0 32 32"><g ${S}><rect x="3" y="8" width="11" height="16" rx="2.5"/><rect x="18" y="8" width="11" height="16" rx="2.5"/><path d="M6 16.5l2.2 2.2 3-4.6M21.5 13.5l4 5M25.5 13.5l-4 5"/></g></svg>`,
  troco:`<svg viewBox="0 0 32 32"><g ${S}><rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="12" cy="14" r="2.6"/><circle cx="23" cy="21" r="6"/></g><text x="23" y="24" font-size="7.5" font-weight="900" text-anchor="middle" fill="#ffc933" font-family="Inter,sans-serif">$</text></svg>`,
  torre:`<svg viewBox="0 0 32 32"><g ${S}><rect x="7" y="22" width="18" height="6" rx="1.5"/><rect x="9" y="15" width="16" height="6" rx="1.5"/></g><rect x="5" y="6" width="16" height="6" rx="1.5" fill="#ffc933"/></svg>`,
  mira:`<svg viewBox="0 0 32 32"><g ${S}><rect x="3" y="11" width="26" height="10" rx="3"/></g><rect x="13" y="11" width="6" height="10" fill="#ffc933" opacity=".45"/><path d="M16 6v20" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  seta:`<svg viewBox="0 0 32 32"><g ${S}><path d="M16 27V6M7 14l9-9 9 9"/></g></svg>`,
  diferente:`<svg viewBox="0 0 32 32"><g ${S}><rect x="4" y="4" width="10" height="10" rx="2"/><rect x="18" y="4" width="10" height="10" rx="2"/><rect x="4" y="18" width="10" height="10" rx="2"/></g><rect x="18" y="18" width="10" height="10" rx="2" fill="#ffc933"/></svg>`,
  quantos:`<svg viewBox="0 0 32 32"><g fill="#ffc933"><circle cx="8" cy="9" r="2.6"/><circle cx="20" cy="7" r="2.6"/><circle cx="13" cy="17" r="2.6"/><circle cx="25" cy="15" r="2.6"/><circle cx="7" cy="25" r="2.6"/><circle cx="19" cy="26" r="2.6"/></g></svg>`,
  nave:`<svg viewBox="0 0 32 32"><g ${S}><path d="M16 4 22 20 16 17 10 20z"/><path d="M5 26h4M23 26h4"/></g><path d="M16 8v-6" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="3.5" y="9" width="5" height="5" rx="1" fill="#ff8a1f"/><rect x="24" y="5" width="5" height="5" rx="1" fill="#ff5a5f"/></svg>`
});

/* ---------- 1. Duelo de Reflexo (2 jogadores) ---------- */
function duoPads(cls){const wrap=h('div','duo');const P=[P1,P2].map((n,i)=>{const b=h('button','duopad p'+(i+1)+(cls?' '+cls:''),'<small>'+n+'</small><span></span>');wrap.append(b);return b;});return{wrap,P};}
const duoKeys=(e,left,right)=>{const k=e.key.toLowerCase();if(k==='a'||k==='arrowleft'){left();return true;}if(k==='l'||k==='enter'||k==='arrowright'){right();return true;}return false;};
const placar=p=>'<b class="c1">'+p[0]+'</b><span>×</span><b class="c2">'+p[1]+'</b>';
def({id:'duelo',name:'Duelo de Reflexo',desc:'Um contra o outro: quem tocar primeiro quando o seu lado ficar verde leva o ponto.',tags:['2 jogadores','até 1 min','Reflexo'],
  how:'Cada jogador fica com <b>um lado da tela</b>. Quando ficar <b>verde</b>, toque no seu lado antes do outro. Tocou antes da hora, o ponto vai para o adversário. Vence quem fizer <b>3 pontos</b>.',
  kb:'Jogador 1: barra de espaço (ou A). Jogador 2: Enter (ou L).',
  norec:true,again:'Revanche',better:'high',fmt:s=>s,label:'placar final',
  play(A,api){
    const sc=h('div','duoscore',placar([0,0])),msg=h('div','fbtxt'),{wrap,P}=duoPads();A.append(sc,msg,wrap);
    const p=[0,0];let state='pause',round=0,t0=0,best=null;
    const set=(i,cls,txt)=>{P[i].className='duopad p'+(i+1)+(cls?' '+cls:'');P[i].lastChild.textContent=txt;};
    function next(){if(p[0]>=3||p[1]>=3)return finish();round++;const r=round;state='wait';set(0,'','Espere…');set(1,'','Espere…');msg.className='fbtxt';msg.textContent='Rodada '+r+': esperem o verde';
      api.after(()=>{if(state!=='wait'||r!==round)return;state='go';t0=performance.now();set(0,'go','JÁ!');set(1,'go','JÁ!');SND.tick();
        api.after(()=>{if(state!=='go'||r!==round)return;state='pause';msg.textContent='Ninguém tocou. De novo!';api.after(next,900);},2500);},rnd(1300,3600));}
    function tap(i){
      if(state==='go'){state='pause';const ms=Math.round(performance.now()-t0);if(!best||ms<best.ms)best={ms,i};p[i]++;feedback('ok',true);set(i,'win',ms+' ms');set(1-i,'','');
        msg.className='fbtxt ok';msg.textContent='Ponto do '+(i?P2:P1)+'!';sc.innerHTML=placar(p);api.after(next,1300);}
      else if(state==='wait'){state='pause';p[1-i]++;feedback('bad',true);set(i,'early','Cedo!');set(1-i,'','');
        msg.className='fbtxt bad';msg.textContent=(i?P2:P1)+' queimou a largada. Ponto do '+(i?P1:P2)+'.';sc.innerHTML=placar(p);api.after(next,1600);}}
    function finish(){const w=p[0]>p[1]?0:1;api.end(p[w]+'×'+p[1-w],'<b>'+(w?P2:P1)+' venceu!</b>'+(best?' Toque mais rápido: '+best.ms+' ms ('+(best.i?P2:P1)+').':''));}
    P.forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();tap(i);}));
    api.space(()=>tap(0));keys(wrap,e=>duoKeys(e,()=>tap(0),()=>tap(1)));
    set(0,'','Pronto?');set(1,'','Pronto?');api.after(next,500);
  }});

/* ---------- 2. Cabo de Guerra (2 jogadores) ---------- */
def({id:'cabo',name:'Cabo de Guerra',desc:'Toque sem parar para puxar a corda para o seu lado. Online, cada um no seu celular e os dois na mesma corda, ou a dois no mesmo aparelho.',tags:['2 jogadores','Online ao vivo','20 s','Agilidade'],tela:true,
  how:'Toque o mais rápido que puder: cada toque puxa a corda para o seu lado. São <b>20 segundos</b>.<br><b>Online:</b> toque em <b>Desafie outra pessoa</b>. Os dois veem a mesma corda, cada um no seu celular.<br><b>No mesmo aparelho:</b> toque em <b>Começar</b> e cada um usa um lado da tela.',
  kb:'Jogador 1: barra de espaço (ou A). Jogador 2: Enter (ou L).',
  norec:true,get again(){return window.AMDSala&&AMDSala.sala()?'A dois neste aparelho':'Revanche';},better:'high',fmt:s=>typeof s==='number'?s+(s===1?' toque':' toques'):s,label:'toques',
  play(A,api){
    const SL=window.AMDSala;if(SL&&SL.emPartida&&SL.emPartida())return caboOnline(A,api,SL);
    const rope=h('div','rope','<i></i>'),knot=rope.firstChild,{wrap,P}=duoPads('pull');A.append(api.hudEl(),api.barEl(),rope,wrap);
    const N=16;let pos=0,over=false;const c=[0,0];
    const show=()=>{knot.style.left=(50+pos/N*38)+'%';P[0].lastChild.textContent=c[0];P[1].lastChild.textContent=c[1];api.hud(pos<0?'<span style="color:#ffc933">'+P1+' na frente</span>':pos>0?'<span style="color:#4da3ff">'+P2+' na frente</span>':'Empatado','');};
    function finish(why){if(over)return;over=true;const w=pos<0?0:pos>0?1:-1;
      if(w<0){feedback('bad',true);api.after(()=>api.end('Empate',why+' Ninguém saiu do meio.'),700);return;}
      feedback('ok',true);P[w].classList.add('win');api.after(()=>api.end(c[0]+'×'+c[1],'<b>'+(w?P2:P1)+' venceu!</b> '+why),900);}
    function tap(i){if(over)return;c[i]++;pos+=i?1:-1;SND.tone(i?700:520,0,.04,'square',.06);show();if(Math.abs(pos)>=N)finish('Puxou a corda até a marca.');}
    P.forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();tap(i);}));
    api.space(()=>tap(0));keys(wrap,e=>duoKeys(e,()=>tap(0),()=>tap(1)));
    show();api.clock(20,()=>finish('Estava na frente quando o tempo acabou.'),true);
  }});

/* ---------- 2b. Cabo de Guerra online: a MESMA corda nos dois celulares ----------
   Quem convidou é sempre o lado amarelo (esquerda) nas duas telas. Cada celular manda o total de toques (mar/sala-<CODIGO>V/<pid>.s)
   e desenha a corda pela diferença dos dois totais. O relógio é o do servidor (sala.ini). Vence quem tiver mais toques no fim:
   assim os dois aparelhos chegam sempre ao mesmo resultado, mesmo com atraso na internet. */
const CABO_S=20;
function boneco(x,cor,dir,i){ /* dir 1 = puxa para a esquerda */
  return '<g transform="translate('+x+' 0) scale('+dir+' 1)"><g class="cgp" style="animation-delay:-'+(i*.13)+'s"><g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
    '<path d="M-14 104 4 122 13 141M-14 104-6 124-13 141" stroke="#2b3a67" stroke-width="10"/><path d="M12 142h9M-14 142h9" stroke="#1b1412" stroke-width="7"/>'+
    '<path d="M-27 74-14 104" stroke="'+cor+'" stroke-width="19"/><path d="M-26 74-6 90 18 88M-26 74-10 82 6 89" stroke="#e0a981" stroke-width="7"/></g>'+
    '<circle cx="-33" cy="52" r="13" fill="#e0a981"/><path d="M-46 51a13 13 0 0 1 25-6l-9 1z" fill="#3a2418"/><path d="M-47 49-21 44" stroke="'+cor+'" stroke-width="5" stroke-linecap="round"/></g></g>';}
function caboOnline(A,api,SL){
  const r=SL.sala(),eu=SL.pid(),ele=Object.keys(r.p).find(k=>k!==eu&&r.p[k]&&r.p[k].n),ini=r.ini,lado=r.h===eu?0:1;
  const ids=lado?[ele,eu]:[eu,ele],nomes=ids.map(k=>String(r.p[k].n)),CORES=['#ffc933','#4da3ff'];
  const cena=h('div','cgcena','<div class="cgn"><b class="p1"></b><b class="p2"></b></div><svg viewBox="-60 16 520 144" aria-hidden="true"><rect x="-60" y="136" width="520" height="24" fill="#4c7a3a"/><rect x="-60" y="136" width="520" height="4" fill="#6fa554"/>'+
    '<path d="M100 134v26" stroke="#ffc933" stroke-width="4"/><path d="M300 134v26" stroke="#4da3ff" stroke-width="4"/><ellipse cx="200" cy="147" rx="46" ry="10" fill="#5b3a22"/><ellipse cx="192" cy="145" rx="26" ry="4" fill="#7a5233"/>'+
    '<g class="cgm"><path d="M12 88H388" stroke="#9c7640" stroke-width="7" stroke-linecap="round"/><path d="M12 88H388" stroke="#e3c48f" stroke-width="5" stroke-dasharray="7 5"/>'+
    '<g class="t0">'+boneco(62,CORES[0],1,0)+boneco(122,CORES[0],1,1)+'</g><g class="t1">'+boneco(338,CORES[1],-1,2)+boneco(278,CORES[1],-1,3)+'</g>'+
    '<path d="M200 88v26l-9-7-9 7V88z" fill="#ff3d7f" transform="translate(9 0)"/><circle cx="200" cy="88" r="7" fill="#fff"/></g></svg><div class="cgt"><span class="p1">0</span><small>toques</small><span class="p2">0</span></div>');
  const nb=cena.querySelectorAll('.cgn b'),nt=cena.querySelectorAll('.cgt span'),mv=cena.querySelector('.cgm'),T=[cena.querySelector('.t0'),cena.querySelector('.t1')];
  nb.forEach((b,i)=>{b.textContent=(i===lado?'Você: ':'')+nomes[i];});
  const pad=h('button','cgpad p'+(lado+1),'<b>PUXE!</b><small>Toque sem parar</small>');pad.type='button';
  const hud=api.hudEl();A.append(hud,api.barEl(),cena,pad);
  const doOutro=()=>{const v=SL.vivo()[ele];return v||{};};
  const meuAntes=SL.vivo()[eu]; /* recomeçou no meio: continua de onde estava */
  let meu=meuAntes&&+meuAntes.s||0,dele=0,visto=0,mandado=-1,ocup=false,parou=false,x=0,fimEm=0,aviso='';
  const manda=fim=>{if(ocup||(!fim&&meu===mandado))return;const m=meu;ocup=true;
    SL.mandaTela({n:m+' toques',s:m,b:fim?'fim':'vai'}).then(()=>{mandado=m;if(fim)mandouFim=true;}).catch(()=>{}).then(()=>{ocup=false;});};
  let mandouFim=false;
  function tap(){if(parou)return;meu++;SND.tone(lado?700:520,0,.04,'square',.06);pad.classList.toggle('a');mostra();}
  function mostra(){const c=lado?[visto,meu]:[meu,visto];nt[0].textContent=Math.round(c[0]);nt[1].textContent=Math.round(c[1]);}
  function placarTxt(){const d=meu-dele;const t=d===0?'Empatado':d>0?'Você está na frente':nomes[1-lado]+' na frente';if(t!==aviso){aviso=t;const s=hud.firstChild;s.textContent=t;s.style.color=d===0?'':CORES[d>0?lado:1-lado];}}
  pad.addEventListener('pointerdown',e=>{e.preventDefault();tap();});
  api.space(tap);keys(pad,e=>{if(/^(Enter|a|l|ArrowLeft|ArrowRight)$/i.test(e.key)){tap();return true;}return false;});
  api.every(()=>{const v=doOutro();if(typeof v.s==='number'&&v.s>dele)dele=v.s;
    visto+=(dele-visto)*.25;if(dele-visto<.4)visto=dele;
    const alvo=84*Math.tanh((lado?1:-1)*(meu-visto)/16);x+=(alvo-x)*.18;if(!fimEm)mv.setAttribute('transform','translate('+x.toFixed(1)+' 0)');
    if(!parou){mostra();placarTxt();}},33);
  api.every(()=>{if(!parou)manda(false);},180);
  function acaba(){if(parou)return;parou=true;pad.disabled=true;pad.innerHTML='<b>TEMPO!</b><small>Conferindo os toques…</small>';const t0=performance.now();
    api.every(()=>{if(fimEm)return;if(!mandouFim)manda(true);const v=doOutro(),q=(SL.sala()||{}).p||{},fez=q[ele]&&typeof q[ele].s==='number';
      if(fez)dele=q[ele].s;const pronto=fez||v.b==='fim';if(!pronto&&performance.now()-t0<4000)return;fimEm=1;
      if(!pronto){api.end(meu,'');return;}
      visto=dele;mostra();const w=meu===dele?-1:meu>dele?lado:1-lado;
      if(w<0){pad.innerHTML='<b>EMPATE!</b><small>Ninguém saiu do lugar</small>';feedback('ok',true);}
      else{mv.style.transform='translateX('+x.toFixed(1)+'px)';mv.getBoundingClientRect();mv.style.transition='transform .7s ease-in';mv.style.transform='translateX('+(w?96:-96)+'px)';T[1-w].classList.add('cai');T[w].classList.add('festa');
        pad.innerHTML=w===lado?'<b>VOCÊ VENCEU!</b><small>Puxou todo mundo para a lama</small>':'<b>CAIU NA LAMA!</b><small></small>';if(w!==lado)pad.lastChild.textContent=nomes[w]+' venceu';feedback(w===lado?'ok':'bad',true);}
      api.after(()=>api.end(meu,''),1900);},120);}
  const resta=Math.max(0,CABO_S-(SL.agora()-ini)/1000);mostra();placarTxt();
  /* a barra e o relógio contam pela hora do servidor: param juntos nos dois celulares */
  if(resta>0)api.clock(resta,acaba,true);else acaba();
}

/* ---------- 3. Duelo de Contas (2 jogadores) ---------- */
function conta(){let a,b,r,op=rnd(0,2);
  if(op===0){a=rnd(3,39);b=rnd(3,39);r=a+b;op='+';}else if(op===1){a=rnd(12,60);b=rnd(2,a-2);r=a-b;op='−';}else{a=rnd(2,9);b=rnd(2,10);r=a*b;op='×';}
  const ok=Math.random()<.5,shown=ok?r:r+(Math.random()<.5?-1:1)*(op==='×'&&Math.random()<.5?a:rnd(1,3));
  return shown<0?conta():{t:a+' '+op+' '+b+' = '+shown,ok};}
def({id:'duelocontas',name:'Duelo de Contas',desc:'Aparece uma conta. Quem responder primeiro se está certa ou errada leva o ponto.',tags:['2 jogadores','até 1 min','Raciocínio'],
  how:'Cada jogador tem seus botões <b>Certo</b> e <b>Errado</b>. Quem acertar primeiro leva o ponto. Errou, o ponto vai para o outro. Vence quem fizer <b>5 pontos</b>.',
  kb:'Jogador 1: A = Certo, S = Errado. Jogador 2: K = Certo, L = Errado.',
  norec:true,again:'Revanche',better:'high',fmt:s=>s,label:'placar final',
  play(A,api){
    const sc=h('div','duoscore',placar([0,0])),q=h('div','eqs'),msg=h('div','fbtxt'),wrap=h('div','duo');
    const cols=[P1,P2].map((n,i)=>{const c=h('div','duocol p'+(i+1),'<small>'+n+'</small>');const y=h('button','y','Certo'),no=h('button','n','Errado');
      y.addEventListener('pointerdown',e=>{e.preventDefault();ans(i,true);});no.addEventListener('pointerdown',e=>{e.preventDefault();ans(i,false);});c.append(y,no);wrap.append(c);return c;});
    A.append(sc,q,msg,wrap);
    const p=[0,0];let cur=null,open=false,n=0;
    function next(){if(p[0]>=5||p[1]>=5){const w=p[0]>p[1]?0:1;return api.end(p[w]+'×'+p[1-w],'<b>'+(w?P2:P1)+' venceu!</b> '+n+' contas no duelo.');}
      cur=conta();n++;const my=n;q.className='eqs';q.textContent=cur.t;open=true;cols.forEach(c=>c.classList.remove('lock'));
      api.after(()=>{if(open&&my===n){open=false;msg.className='fbtxt';msg.textContent='Ninguém respondeu. Estava '+(cur.ok?'certa':'errada')+'.';api.after(next,1100);}},7000);}
    function ans(i,v){if(!open)return;open=false;cols.forEach(c=>c.classList.add('lock'));
      if(v===cur.ok){p[i]++;feedback('ok',true);q.className='eqs flash-ok';msg.className='fbtxt ok';msg.textContent='Ponto do '+(i?P2:P1)+'!';}
      else{p[1-i]++;feedback('bad',true);q.className='eqs shake flash-bad';msg.className='fbtxt bad';msg.textContent=(i?P2:P1)+' errou: a conta estava '+(cur.ok?'certa':'errada')+'. Ponto do '+(i?P1:P2)+'.';}
      sc.innerHTML=placar(p);api.after(next,1300);}
    keys(wrap,e=>{const k=e.key.toLowerCase(),m={a:[0,true],s:[0,false],k:[1,true],l:[1,false]}[k];if(!m)return false;ans(m[0],m[1]);return true;});
    api.after(next,300);
  }});

/* ---------- 4. Troco Certo ---------- */
const brl=v=>'R$ '+v.toFixed(2).replace('.',',');
def({id:'troco',name:'Troco Certo',desc:'Aparece o valor da compra e a nota que o cliente deu. Toque no troco certo.',tags:['30 s','Raciocínio'],
  how:'Veja o <b>valor da compra</b> e quanto o cliente <b>pagou</b>. Toque no <b>troco certo</b>. Acerto vale 1, erro tira 1. 30 segundos.',
  better:'high',fmt:pts,label:'pontos em 30 segundos',
  play(A,api){
    const box=h('div','troco','<div><small>Compra</small><b></b></div><div class="pay"><small>Pagou com</small><b></b></div>'),fx=h('div','fbtxt'),ch=h('div','choices money');
    A.append(api.hudEl(),api.barEl(),box,fx,ch);
    const [bc,bp]=box.querySelectorAll('b');let score=0,right=0;
    const B=[...Array(4)].map(()=>{const b=h('button','');b.addEventListener('pointerdown',e=>{e.preventDefault();pick(+b.dataset.v);});ch.append(b);return b;});
    function gen(){const cents=[0,.5,.25,.75,.9,.1][rnd(0,5)],price=rnd(2,92)+cents;const notes=[5,10,20,50,100].filter(n=>n>price);
      const paid=notes[Math.random()<.75?0:Math.min(1,notes.length-1)],t=Math.round((paid-price)*100)/100;right=t;
      const opts=new Set([t]);const d=shuffle([1,-1,.5,-.5,10,-10,5,2,-2,.25]);for(const x of d){if(opts.size>=4)break;const v=Math.round((t+x)*100)/100;if(v>0)opts.add(v);}
      shuffle([...opts]).forEach((v,i)=>{B[i].dataset.v=v;B[i].textContent=brl(v);});bc.textContent=brl(price);bp.textContent=brl(paid);
      api.hud('Pontos <span style="color:var(--ink)">'+score+'</span>','');}
    function pick(v){if(Math.abs(v-right)<.001){score++;feedback('ok',true);fx.className='fbtxt ok';fx.textContent='Acertou! +1';}
      else{score=Math.max(0,score-1);feedback('bad',true);fx.className='fbtxt bad';fx.textContent='Errou! O troco era '+brl(right);ch.classList.remove('shake');void ch.offsetWidth;ch.classList.add('shake');}gen();}
    gen();api.clock(30,()=>api.end(score,'Acerto vale 1, erro tira 1'),true);
  }});

/* ---------- 5. Torre Perfeita ---------- */
def({id:'torre',name:'Torre Perfeita',desc:'O bloco desliza: solte no tempo certo para empilhar o prédio mais alto.',tags:['até 1 min','Precisão'],
  how:'O bloco desliza de um lado para o outro. Toque (ou aperte a <b>barra de espaço</b>) para soltar. O que ficar para fora é cortado. Errou o bloco de baixo, acabou. Bloco <b>bem em cima</b> não perde tamanho.',
  kb:'A barra de espaço solta o bloco.',
  better:'high',fmt:s=>s+(s===1?' andar':' andares'),label:'andares empilhados',
  play(A,api){
    const cv=h('canvas','cv'),fx=h('div','fbtxt');A.append(api.hudEl(),cv,fx);
    const G=canvasOf(cv),img=symImg(),BH=7;let Hu=128;
    const stack=[{x:22,w:56}];let mv={x:0,w:56,dir:1},cam=0,over=false,perf=0,deb=[],last=performance.now(),started=last;
    const speed=()=>Math.min(95,40+stack.length*3.2);
    const hudU=()=>api.hud('Andares <span style="color:var(--ink)">'+(stack.length-1)+'</span>','');
    function spawn(){const t=stack[stack.length-1];mv={w:t.w,dir:stack.length%2?1:-1,x:stack.length%2?-t.w*.3:100-t.w*.7};}
    function drop(){if(over)return;const t=stack[stack.length-1],l=Math.max(mv.x,t.x),r=Math.min(mv.x+mv.w,t.x+t.w);
      if(r<=l){deb.push({x:mv.x,w:mv.w,row:stack.length,vy:0,y:0});return finish();}
      if(Math.abs(mv.x-t.x)<=1.4){stack.push({x:t.x,w:t.w});perf++;feedback('ok');fx.className='fbtxt ok';fx.textContent='Perfeito!';}
      else{if(mv.x<l)deb.push({x:mv.x,w:l-mv.x,row:stack.length,vy:0,y:0});if(mv.x+mv.w>r)deb.push({x:r,w:mv.x+mv.w-r,row:stack.length,vy:0,y:0});
        stack.push({x:l,w:r-l});SND.tone(500+stack.length*14,0,.07,'triangle',.22);fx.className='fbtxt';fx.textContent='';}
      hudU();spawn();}
    function finish(){if(over)return;over=true;feedback('bad',true);fx.className='fbtxt bad';fx.textContent='Caiu!';const n=stack.length-1;
      api.after(()=>api.end(n,perf?perf+(perf>1?' blocos perfeitos':' bloco perfeito'):'Dica: solte quando os dois blocos estiverem alinhados'),1000);}
    function block(c,U,x,y,w,i,alpha){c.globalAlpha=alpha==null?1:alpha;c.fillStyle='hsl('+(46-(i%6)*3)+',95%,'+(i%2?62:56)+'%)';rr(c,x*U,y*U,w*U,(BH-.6)*U,1.2*U);c.fill();
      if(img&&img.complete&&w>9){const s=(BH-2.4)*U,iw=s*img.naturalWidth/img.naturalHeight;c.globalAlpha=(alpha==null?1:alpha)*.16;c.drawImage(img,(x+w/2)*U-iw/2,(y+1.1)*U,iw,s);}c.globalAlpha=1;}
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;const U=W/100;Hu=H/U;
      if(!over){mv.x+=mv.dir*speed()*dt;if(mv.x>100-mv.w*.7){mv.x=100-mv.w*.7;mv.dir=-1;}if(mv.x<-mv.w*.3){mv.x=-mv.w*.3;mv.dir=1;}}
      const vis=Hu/BH,target=Math.max(0,stack.length+1-vis*.62);cam+=(target-cam)*Math.min(1,dt*6);
      const yOf=row=>Hu-3-(row+1-cam)*BH;
      c.clearRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.05)';for(let k=1;k<5;k++)c.fillRect(k*20*U,0,1,H);
      stack.forEach((b,i)=>{const y=yOf(i);if(y<Hu+BH&&y>-BH)block(c,U,b.x,y,b.w,i);});
      deb=deb.filter(d=>{d.vy+=160*dt;d.y+=d.vy*dt;const y=yOf(d.row)+d.y;block(c,U,d.x,y,d.w,d.row,.55);return y<Hu+BH;});
      if(!over)block(c,U,mv.x,yOf(stack.length),mv.w,stack.length);
      if((now-started)/1000>=60)finish();}
    cv.addEventListener('pointerdown',e=>{e.preventDefault();drop();});api.space(drop);
    spawn();hudU();api.every(frame,16);
  }});

/* ---------- 6. Mira no Centro ---------- */
def({id:'mira',name:'Mira no Centro',desc:'O marcador corre de um lado para o outro. Pare bem no meio. 5 tentativas.',tags:['20 s','Precisão'],
  how:'O marcador branco corre pela barra. Toque (ou aperte a <b>barra de espaço</b>) para parar <b>no centro laranja</b>. Bem no meio vale <b>100</b>. São <b>5 tentativas</b>, e cada uma fica mais rápida.',
  kb:'A barra de espaço para o marcador.',
  better:'high',fmt:pts,label:'pontos em 5 tentativas',
  play(A,api){
    const tr=h('div','track','<i></i>'),mk=tr.firstChild,sh=h('div','shots'),fx=h('div','fbtxt'),pad=h('button','pad','TOQUE PARA PARAR');
    pad.style.height='auto';pad.style.padding='4.5svh 16px';sh.innerHTML='<i></i>'.repeat(5);A.append(api.hudEl(),sh,tr,fx,pad);
    let shot=0,total=0,moving=false,t0=0,ph=0,p=0;const marks=[];
    const hudU=()=>api.hud('Tentativa <span style="color:var(--ink)">'+Math.min(shot+1,5)+'/5</span>','<span>'+total+' pts</span>');
    function start(){moving=true;t0=performance.now();ph=Math.random();hudU();pad.textContent='TOQUE PARA PARAR';}
    api.every(()=>{if(!moving)return;const f=.55+shot*.22,x=(ph+(performance.now()-t0)/1000*f)%2;p=x<1?x:2-x;mk.style.left=(p*100)+'%';},16);
    function stop(){if(!moving)return;moving=false;const d=Math.abs(p-.5),s=Math.max(0,Math.round(100*(1-d/.3)));total+=s;shot++;
      const m=h('em','');m.style.left=(p*100)+'%';tr.append(m);sh.children[shot-1].classList.add('on');
      if(s>=75){feedback('ok',true);fx.className='fbtxt ok';}else if(s<30){feedback('bad',true);fx.className='fbtxt bad';}else{SND.tone(660,0,.12,'triangle',.25);fx.className='fbtxt';}
      fx.textContent='+'+s+(s===100?' Na mosca!':'');pad.textContent=shot<5?'Prepare-se…':'Fim!';hudU();
      api.after(()=>{if(shot>=5)api.end(total,'Média de '+Math.round(total/5)+' pontos por tentativa');else start();},1000);}
    pad.addEventListener('pointerdown',e=>{e.preventDefault();stop();});tr.addEventListener('pointerdown',e=>{e.preventDefault();stop();});api.space(stop);
    api.after(start,300);
  }});

/* ---------- 7. Siga a Seta ---------- */
const ARW='<svg viewBox="0 0 24 24"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DIRS=[{k:'ArrowUp',r:0,n:'cima',c:'u'},{k:'ArrowRight',r:90,n:'direita',c:'r'},{k:'ArrowDown',r:180,n:'baixo',c:'d'},{k:'ArrowLeft',r:270,n:'esquerda',c:'l'}];
def({id:'seta',name:'Siga a Seta',desc:'Seta amarela: toque na mesma direção. Seta vermelha: na direção contrária.',tags:['30 s','Atenção'],
  how:'Aparece uma seta. Se for <b>amarela</b>, toque na <b>mesma direção</b>. Se for <b>vermelha</b>, toque na direção <b>contrária</b>. Acerto vale 1, erro tira 1. 30 segundos.',
  kb:'Use as setas do teclado.',
  better:'high',fmt:pts,label:'pontos em 30 segundos',
  play(A,api){
    const big=h('div','bigarrow',ARW),svg=big.firstChild,lg=h('div','legend','<span><b>Amarela</b>: mesma direção</span><span><b class="r">Vermelha</b>: ao contrário</span>'),fx=h('div','fbtxt'),pad=h('div','dpad');
    A.append(api.hudEl(),api.barEl(),lg,big,fx,pad);let score=0,dir=0,red=false;
    DIRS.forEach((d,i)=>{const b=h('button',d.c,ARW);b.setAttribute('aria-label',d.n);b.firstChild.style.transform='rotate('+d.r+'deg)';b.firstChild.style.color='#fff';b.addEventListener('pointerdown',e=>{e.preventDefault();ans(i);});pad.append(b);});
    function gen(){let nd;do{nd=rnd(0,3);}while(nd===dir&&Math.random()<.6);dir=nd;red=Math.random()<.45;svg.style.transform='rotate('+DIRS[dir].r+'deg)';svg.style.color=red?'var(--bad)':'var(--signal)';
      big.classList.remove('flash-ok');api.hud('Pontos <span style="color:var(--ink)">'+score+'</span>','');}
    function ans(i){const want=red?(dir+2)%4:dir;if(i===want){score++;feedback('ok');fx.className='fbtxt ok';fx.textContent='Acertou! +1';}
      else{score=Math.max(0,score-1);feedback('bad',true);fx.className='fbtxt bad';fx.textContent=red?'Vermelha é ao contrário!':'Amarela é na mesma direção!';big.classList.remove('shake');void big.offsetWidth;big.classList.add('shake');}gen();}
    keys(pad,e=>{const i=DIRS.findIndex(d=>d.k===e.key);if(i<0)return false;ans(i);return true;});
    gen();api.clock(30,()=>api.end(score,'Acerto vale 1, erro tira 1'),true);
  }});

/* ---------- 8. Ache o Diferente ---------- */
def({id:'diferente',name:'Ache o Diferente',desc:'Uma casinha tem a cor um pouco diferente. Ache rápido: cada acerto fica mais difícil.',tags:['30 s','Atenção'],
  how:'Todas as casinhas têm a mesma cor, menos <b>uma</b>, um pouco mais clara. Toque nela. A cada acerto aparecem <b>mais casinhas</b> e a diferença fica menor. 30 segundos.',
  better:'high',fmt:s=>s+(s===1?' acerto':' acertos'),label:'acertos em 30 segundos',
  play(A,api){
    const grid=h('div','tiles diff'),fx=h('div','fbtxt');A.append(api.hudEl(),api.barEl(),grid,fx);let found=0,odd=0,lock=false;
    function gen(){const n=Math.min(7,2+Math.floor((found+1)/2)),hue=rnd(0,359),L=rnd(38,52),dl=Math.max(5,24-found*1.5);odd=rnd(0,n*n-1);
      grid.style.gridTemplateColumns='repeat('+n+',1fr)';grid.innerHTML='';
      for(let i=0;i<n*n;i++){const b=h('button','');b.style.background='hsl('+hue+',62%,'+(i===odd?L+dl:L)+'%)';b.setAttribute('aria-label','casinha '+(i+1));
        b.addEventListener('pointerdown',e=>{e.preventDefault();tap(i,b);});grid.append(b);}
      api.hud('Acertos <span style="color:var(--ink)">'+found+'</span>','');}
    function tap(i,b){if(lock)return;if(i===odd){found++;feedback('ok');fx.className='fbtxt ok';fx.textContent='Achou! +1';gen();}
      else{lock=true;feedback('bad',true);fx.className='fbtxt bad';fx.textContent='Não é essa!';grid.children[odd].style.outline='4px solid #fff';grid.classList.remove('shake');void grid.offsetWidth;grid.classList.add('shake');
        api.after(()=>{lock=false;gen();},700);}}
    gen();api.clock(30,()=>api.end(found,found>=12?'Olho de águia!':'Cada acerto deixa o próximo mais difícil'),true);
  }});

/* ---------- 9. Quantos Eram? ---------- */
def({id:'quantos',name:'Quantos Eram?',desc:'Símbolos aparecem por um instante. Diga quantos eram.',tags:['30 s','Memória'],
  how:'Alguns símbolos <b>aparecem por menos de 1 segundo</b> e somem. Toque em <b>quantos eram</b>. Acerto vale 1, erro tira 1. 30 segundos.',
  better:'high',fmt:pts,label:'pontos em 30 segundos',
  play(A,api){
    const field=h('div','field'),fx=h('div','fbtxt'),ch=h('div','choices q4 dim');A.append(api.hudEl(),api.barEl(),field,fx,ch);
    let score=0,n=0,open=false,round=0;
    const B=[...Array(4)].map(()=>{const b=h('button','');b.style.background='var(--paper)';b.addEventListener('pointerdown',e=>{e.preventDefault();ans(+b.dataset.v);});ch.append(b);return b;});
    function show(){round++;const my=round;open=false;ch.classList.add('dim');n=rnd(Math.min(9,4+Math.floor(score/2)),Math.min(14,7+score));
      const ps=[];let guard=0;while(ps.length<n&&guard++<2000){const x=rnd(9,91),y=rnd(10,90);if(ps.every(q=>Math.hypot((q[0]-x)*1.333,q[1]-y)>17))ps.push([x,y]);}n=ps.length;
      field.innerHTML='';ps.forEach(q=>{const i=h('i','');i.style.left=q[0]+'%';i.style.top=q[1]+'%';field.append(i);});SND.tick();
      api.after(()=>{if(my!==round)return;field.innerHTML='<span>Quantos eram?</span>';
        const o=new Set([n]);shuffle([1,-1,2,-2,3]).forEach(d=>{if(o.size<4&&n+d>0)o.add(n+d);});[...o].sort((a,b)=>a-b).forEach((v,i)=>{B[i].dataset.v=v;B[i].textContent=v;});
        ch.classList.remove('dim');open=true;},Math.max(600,950-score*30));
      api.hud('Pontos <span style="color:var(--ink)">'+score+'</span>','');}
    function ans(v){if(!open)return;open=false;if(v===n){score++;feedback('ok');fx.className='fbtxt ok';fx.textContent='Acertou! Eram '+n;}
      else{score=Math.max(0,score-1);feedback('bad',true);fx.className='fbtxt bad';fx.textContent='Eram '+n+'!';}api.after(show,450);}
    show();api.clock(30,()=>api.end(score,'Acerto vale 1, erro tira 1'),true);
  }});

/* ---------- 10. Desvia! (nave no corredor, estilo retrô 8-bit, criação própria) ---------- */
/* sons retrô sintetizados aqui mesmo: motor, tiro, explosão e batida */
const RETRO={noise:null,
  buf(c){if(!this.noise||this.noise.sampleRate!==c.sampleRate){const n=c.sampleRate*1,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){if(i%3===0)v=Math.random()*2-1;d[i]=v;}this.noise=b;}return this.noise;},
  boom(dur,f0,f1,vol){const c=SND.ac();if(!c)return;const t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.buf(c);
    f.type='lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f).connect(g).connect(c.destination);s.start(t);s.stop(t+dur+.05);},
  shot(){SND.tone(1500,0,.09,'square',.07,260);},
  pop(){this.boom(.35,2400,120,.5);SND.tone(160,0,.18,'square',.1,50);},
  clank(){SND.tone(300,0,.05,'square',.06,180);},
  crash(){this.boom(.8,1500,60,.7);SND.tone(110,0,.5,'sawtooth',.16,30);},
  engine(){const c=SND.ac();if(!c)return null;const t=c.currentTime,o=c.createOscillator(),o2=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter(),g=c.createGain();
    o.type='square';o2.type='sawtooth';o.frequency.value=58;o2.frequency.value=58.7;lfo.frequency.value=11;lg.gain.value=5;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
    f.type='lowpass';f.frequency.value=380;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.3);o.connect(f);o2.connect(f);f.connect(g).connect(c.destination);[o,o2,lfo].forEach(x=>x.start(t));
    return{set(sp){try{o.frequency.setTargetAtTime(50+sp*.9,c.currentTime,.2);o2.frequency.setTargetAtTime(50.7+sp*.9,c.currentTime,.2);}catch(e){}},
      stop(){try{const n=c.currentTime;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.exponentialRampToValueAtTime(.0001,n+.15);[o,o2,lfo].forEach(x=>x.stop(n+.2));}catch(e){}}};}
};
/* desenhos em pixel (cada letra é uma cor) */
const SPR={
  nave:['....W....','...WYW...','...YYY...','..YYYYY..','.YYNYNYY.','YYYYYYYYY','YY.YYY.YY','Y...Y...Y'],
  fogo:['...O.O...','....R....'],
  drone:['R.......R','RR.OOO.RR','.ROOWOOR.','..OOOOO..','.R.....R.'],
  caixa:['OOOOOOOO','OKBBBBKO','OBKBBKBO','OBBKKBBO','OBBKKBBO','OBKBBKBO','OKBBBBKO','OOOOOOOO'],
  pedra:['...GGGG...','.GGGLGGGG.','GGLLGGGGGG','GGGGGGGLGG','GGGGGLGGGG','.GGGGGGGG.','..GGGGGG..'],
  vida:['.RR.RR.','RRWRRRR','RWRRRRR','RRRRRRR','.RRRRR.','..RRR..','...R...'],
  bombas:['....OY.','...O...','.MMMM..','MMWMMM.','MWMMMM.','MMMMMM.','.MMMM..'],
  astro:['..WWW..','.WCCCW.','.WCCWW.','..WWW..','.OWWWO.','W.WWW.W','..W.W..'],
  bomba:['.O.','MMM','MWM','MMM']};
const PAL={W:'#ffffff',Y:'#ffc933',N:'#181311',O:'#ff8a1f',R:'#ff5a5f',B:'#b8600f',K:'#ffd27a',G:'#8a8fb8',L:'#c4c7e6',M:'#6d73a8',C:'#4da3ff'};
/* fases: cada uma com cenário próprio; muda ao chegar na pontuação */
const FASES=[
  {pts:0,nome:'Espaço Profundo',bg:'#0a0d45',st:['#262c86','#4a52c0'],wall:'#30241f',edge:'#ffc933',pat:'#283094'},
  {pts:120,nome:'Caverna de Lava',bg:'#2a0905',st:['#6b1a08','#ff5a1f'],wall:'#4a1a0c',edge:'#ff8a1f',pat:'#8a2a0e',fx:'lava'},
  {pts:300,nome:'Mar de Gelo',bg:'#05283a',st:['#1d5d78','#bff3ff'],wall:'#1c4558',edge:'#bff3ff',pat:'#2f7f99',fx:'neve'},
  {pts:520,nome:'Floresta Neon',bg:'#04190c',st:['#14502a','#3ddc84'],wall:'#0e2c18',edge:'#3ddc84',pat:'#1f6b3a'},
  {pts:800,nome:'Cidade EITAH',bg:'#1a0836',st:['#4a1a80','#ff3d9a'],wall:'#2a1250',edge:'#ff3d9a',pat:'#6b2bd9'},
  {pts:1100,nome:'Deserto Dourado',bg:'#3a2406',st:['#7a5418','#ffd27a'],wall:'#5a3a10',edge:'#ffc933',pat:'#8a6020',fx:'neve'},
  {pts:1450,nome:'Fundo do Mar',bg:'#021a2e',st:['#0e4a6e','#7fe0ff'],wall:'#0a3048',edge:'#3dd6c4',pat:'#155a78',fx:'bolhas'},
  {pts:1850,nome:'Tempestade Elétrica',bg:'#14141f',st:['#3a3a5a','#c9c9ff'],wall:'#24243a',edge:'#fff36b',pat:'#3e3e66',fx:'raio'},
  {pts:2300,nome:'Céu do Pôr do Sol',bg:'#4a1640',st:['#8a2e5a','#ffb36b'],wall:'#2e0f2a',edge:'#ff8a5a',pat:'#6e2250'},
  {pts:2800,nome:'Mina de Cristais',bg:'#120a26',st:['#3a2470','#d9b3ff'],wall:'#1e1238',edge:'#b56bff',pat:'#3a2070',fx:'cristal'},
  {pts:3350,nome:'Planeta Tóxico',bg:'#0f1a04',st:['#3a5a0a','#c6ff3d'],wall:'#1e2a08',edge:'#9dff3d',pat:'#40600e',fx:'bolhas'},
  {pts:3950,nome:'Buraco Negro',bg:'#000000',st:['#2a2a2a','#ffffff'],wall:'#141414',edge:'#ff5a5f',pat:'#2a1a40',fx:'buraco'}];
/* depois da última, as fases continuam (cenários se repetem, cada vez mais difícil) */
const fasePts=n=>n<FASES.length?FASES[n].pts:FASES[FASES.length-1].pts+(n-FASES.length+1)*650;
const CRIST=['#b56bff','#4da3ff','#3ddc84','#ff3d9a'];
const navCss=document.createElement('style');navCss.textContent=`
.navebar{display:flex;gap:10px;width:min(100%,560px);flex:none;align-items:stretch}
.navebar .joy,.stage.jogando .navebar .joy{flex:1 1 0!important;width:auto!important;min-width:0}
.bombbtn{flex:none;width:clamp(78px,22vw,120px);border:0;border-radius:18px;background:#ff8a1f;color:#181311;font-weight:900;font-size:clamp(.9rem,3.6vw,1.1rem);line-height:1.1;cursor:pointer;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px}
.bombbtn b{font-size:1.7em;line-height:1}
.bombbtn small{font-size:.75em;font-weight:800}
.bombbtn:active{transform:scale(.96)}
.bombbtn.vazio{background:var(--card-hi);color:var(--muted)}
@media (min-width:1200px) and (min-height:800px){.navebar{width:min(100%,70svh)}}
@media (orientation:portrait) and (max-width:700px) and (min-height:600px){.navebar{width:100%}}`;document.head.append(navCss);

function sprite(c,s,x,y,col){for(let j=0;j<s.length;j++)for(let i=0;i<s[j].length;i++){const k=s[j][i];if(k==='.'||k===' ')continue;c.fillStyle=col||PAL[k];c.fillRect(x+i,y+j,1,1);}}
def({id:'nave',name:'Desvia!',desc:'Pilote a nave pelo corredor: desvie, atire, solte bombas, resgate astronautas e avance pelas fases.',tags:['sem tempo','Agilidade','Tiro','Fases'],
  how:'<b>Arraste o dedo para os lados</b> para mover a nave. <b>Deslize para cima</b> para acelerar e <b>para baixo</b> para frear. Com o dedo na tela, ela <b>atira sozinha</b>. Destrua <b>caixas (+10)</b> e <b>drones (+25)</b>. As caixas podem soltar <b>❤ vida</b> ou <b>💣 bombas</b>: passe por cima para pegar. Pedras só quebram com <b>bomba</b> (botão laranja). <b>Resgate os astronautas</b> encostando neles (+15). A cada pontuação, <b>nova fase</b> com outro cenário. Não tem relógio: <b>a partida dura enquanto você tiver vidas</b> (começa com 3). Quanto melhor você se sai, mais longe vai e mais fases conhece.',
  kb:'Setas ← e → movem a nave. ↑ acelera e ↓ freia. Segure a barra de espaço para atirar. B (ou Enter) solta bomba.',
  better:'high',fmt:pts,label:'pontos',
  play(A,api){
    const cv=h('canvas','cv nave'),joy=h('div','joy','<i></i><span>◀ Arraste aqui ▶<small>▲ acelera · ▼ freia · segurando, atira</small></span>'),knob=joy.firstChild,fx=joy.lastChild;
    const bar=h('div','navebar'),bb=h('button','bombbtn');bb.type='button';bar.append(joy,bb);const hudE=api.hudEl(),barE=api.barEl();A.append(hudE,barE,cv,bar);
    const G=canvasOf(cv),LW=72,off=document.createElement('canvas'),o=off.getContext('2d');let LH=128;
    const ship={x:36,tx:36,inv:0},RH=6,MAXV=5,MAXB=5;let rows=[],obs=[],items=[],shots=[],bombs=[],blasts=[],parts=[],stars=[],score=0,lives=3,nb=2,saved=0,fase=0,banner=0,flash=0,
      over=false,down=false,spaceHeld=false,held={l:0,r:0,u:0,d:0},cool=0,cx=36,hw=24,vel=1,velShown=1,dragY=0,dragV=1,last=performance.now(),spawnIn=30,hits=0;
    const t0=last;const eng=RETRO.engine();
    const VMIN=.5,VMAX=2,setVel=v=>{vel=Math.max(VMIN,Math.min(VMAX,v));};
    const F=()=>FASES[fase%FASES.length];let segShown=-1;
    const hudU=()=>{api.hud('Pontos <span style="color:var(--ink)">'+score+'</span> <span style="color:var(--bad)">'+'♥'.repeat(lives)+'</span><span style="opacity:.3">'+'♥'.repeat(Math.max(0,3-lives))+'</span> <span style="opacity:.55;font-size:.85em">⚡</span><span style="color:'+(velShown>1.05?'var(--signal)':velShown<.95?'#4da3ff':'var(--ink)')+'">'+velShown.toFixed(1).replace('.',',')+'x</span>','');
      bb.innerHTML='<b>💣</b>'+(nb?'Bomba ×'+nb:'Sem bomba')+'<small>'+(nb?'quebra pedras':'pegue nas caixas')+'</small>';bb.classList.toggle('vazio',!nb);};
    function newRow(y){cx+=rnd(-3,3);const mn=Math.max(fase>=8?14:16,24-(performance.now()-t0)/1000*.13);hw=Math.max(mn,Math.min(27,hw+rnd(-2,2)));cx=Math.max(hw+3,Math.min(LW-hw-3,cx));rows.push({y,l:Math.round(cx-hw),r:Math.round(cx+hw)});}
    function lay(){off.width=LW;off.height=LH;rows=[];for(let y=LH;y>-RH;y-=RH)newRow(y);stars=[...Array(20)].map(()=>({x:rnd(0,LW),y:rnd(0,LH),s:Math.random()<.3?2:1}));}
    function rowAt(y){return rows.find(r=>y>=r.y&&y<r.y+RH);}
    function boom(x,y,n,cols){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,t:.5+Math.random()*.3,c:cols[i%cols.length]});}
    const txt=(x,y,t,c)=>parts.push({x,y,vx:0,vy:-18,t:.9,c:c||'#fff',txt:t});
    function addPts(v,x,y){score+=v;txt(x,y,'+'+v);
      while(score>=fasePts(fase+1)){fase++;banner=2.4;flash=.5;
        [0,.12,.24,.36].forEach((d,i)=>SND.tone(520+i*160,d,.14,'square',.09));feedback('ok');}
      hudU();}
    function hurt(){if(ship.inv>0||over)return;lives--;hits++;RETRO.crash();feedback('bad',true);boom(ship.x,LH-14,26,['#ffc933','#ff8a1f','#ff5a5f','#fff']);ship.inv=1.6;hudU();
      const r=rowAt(LH-12);if(r)ship.x=ship.tx=(r.l+r.r)/2;if(lives<=0)finish(false);}
    function finish(ok){if(over)return;over=true;if(eng)eng.stop();
      fx.textContent='Fim das vidas!';hudU();const tt=Math.round((performance.now()-t0)/1000);
      const ext=' · Fase '+(fase+1)+' ('+F().nome+')'+(saved?' · '+saved+(saved>1?' astronautas resgatados':' astronauta resgatado'):'');
      api.after(()=>api.end(score,'Voou por '+mmss(tt)+ext),1100);}
    const mmss=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
    function fire(){if(over||cool>0)return;cool=.22;shots.push({x:Math.round(ship.x),y:LH-20});RETRO.shot();}
    function bomb(){if(over)return;if(!nb){RETRO.clank();bb.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:180});return;}
      nb--;bombs.push({x:ship.x,y:LH-18,t:0});SND.tone(300,0,.25,'triangle',.12,900);hudU();}
    function explode(x,y){const R=17;blasts.push({x,y,t:0});RETRO.crash();flash=.25;
      for(const b of obs){if(b.dead)continue;const dx=b.x+b.w/2-x,dy=b.y+b.h/2-y;if(dx*dx+dy*dy<=R*R){b.dead=true;
        const v=b.type==='drone'?25:b.type==='caixa'?10:5;boom(b.x+b.w/2,b.y+b.h/2,14,b.type==='pedra'?['#8a8fb8','#c4c7e6','#fff']:['#ff8a1f','#ffc933','#fff']);
        if(b.type==='caixa')drop(b);addPts(v,b.x+b.w/2,b.y);}}}
    /* caixa de madeira pode soltar vida ou bombas */
    function drop(b){const k=Math.random();let t=null;if(k<.16&&lives<MAXV)t='vida';else if(k<.46&&nb<MAXB)t='bombas';
      if(t)items.push({type:t,x:b.x+b.w/2-3.5,y:b.y,w:7,h:7});}
    function grab(it){const cx=it.x+it.w/2,cy=it.y;
      if(it.type==='vida'){lives=Math.min(MAXV,lives+1);txt(cx,cy,'+1 ❤','#ff5a5f');SND.tone(660,0,.1,'triangle',.18);SND.tone(990,.1,.16,'triangle',.18);}
      else if(it.type==='bombas'){const g=Math.min(2,MAXB-nb);nb+=g;txt(cx,cy,'+'+g+' bomba'+(g>1?'s':''),'#ff8a1f');SND.tone(440,0,.08,'square',.1);SND.tone(880,.08,.12,'square',.1);}
      else{saved++;txt(cx,cy-4,'Resgatado!','#4da3ff');SND.tone(700,0,.1,'triangle',.18);SND.tone(1050,.1,.18,'triangle',.18);addPts(15,cx,cy+3);}
      boom(cx,it.y+3,10,it.type==='vida'?['#ff5a5f','#fff']:it.type==='bombas'?['#ff8a1f','#fff']:['#4da3ff','#fff']);hudU();}
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;
      const nh=Math.round(H/W*LW);if(nh!==LH||!rows.length){LH=nh;lay();}
      const el=(now-t0)/1000,sp=over?0:Math.min(62+Math.min(fase,15)*2,22+el*.8+fase*2)*vel;if(eng)eng.set(sp);
      if(!over){
        /* rolagem */
        rows.forEach(r=>r.y+=sp*dt);rows=rows.filter(r=>r.y<LH+RH);while(rows[rows.length-1].y>-RH)newRow(rows[rows.length-1].y-RH);
        stars.forEach(s=>{s.y+=sp*dt*(s.s===2?.6:.3);if(s.y>LH){s.y=0;s.x=rnd(0,LW);}});
        spawnIn-=sp*dt;if(spawnIn<=0){spawnIn=Math.max(fase>=6?10:12,26-el*.22);const r=rows[rows.length-1],k=Math.random();
          if(k<.11){items.push({type:'astro',x:rnd(r.l+3,Math.max(r.l+3,r.r-10)),y:-8,w:7,h:7,ph:Math.random()*6});}
          else{const pr=.36+Math.min(fase,10)*.02,type=k<.11+pr*.89?'pedra':k<.11+(pr+.36)*.89?'caixa':'drone',s=SPR[type];
            const w=s[0].length,x=rnd(r.l+2,Math.max(r.l+2,r.r-w-2));obs.push({type,x,y:-8,w,h:s.length,vx:type==='drone'?(Math.random()<.5?-1:1)*(Math.min(24,10+el*.22)+Math.min(fase,15)*2):0});}}
        obs.forEach(b=>{b.y+=sp*dt;if(b.vx){b.x+=b.vx*dt;const r=rowAt(b.y)||{l:0,r:LW};if(b.x<r.l+1){b.x=r.l+1;b.vx*=-1;}if(b.x+b.w>r.r-1){b.x=r.r-1-b.w;b.vx*=-1;}}});
        items.forEach(it=>{it.y+=sp*dt;if(it.type==='astro'){it.ph+=dt*3;const r=rowAt(it.y)||{l:0,r:LW};it.x=Math.max(r.l+1,Math.min(r.r-1-it.w,it.x+Math.sin(it.ph)*6*dt));}});
        /* velocidade: setas ↑ ↓ */
        if(held.u||held.d)setVel(vel+(held.u-held.d)*1.2*dt);
        const vr=Math.round(vel*10)/10;if(vr!==velShown){velShown=vr;hudU();}
        const sg=Math.floor(el);if(sg!==segShown){segShown=sg;const he=hudE;if(he&&he.children[1])he.children[1].innerHTML='<span>⏱ '+mmss(sg)+'</span>';}
        {const be=barE;const a=fasePts(fase),b=fasePts(fase+1);if(be&&be.firstChild)be.firstChild.style.transform='scaleX('+Math.max(0,Math.min(1,(score-a)/(b-a)))+')';}
        /* nave */
        if(held.l||held.r)ship.tx=ship.x+(held.r-held.l)*24;ship.tx=Math.max(4,Math.min(LW-4,ship.tx));
        const d=ship.tx-ship.x,mx=72*dt;ship.x+=Math.max(-mx,Math.min(mx,d));
        cool-=dt;if(down||spaceHeld)fire();ship.inv=Math.max(0,ship.inv-dt);
        shots.forEach(s=>s.y-=115*dt);
        shots=shots.filter(s=>{if(s.y<-4)return false;const r=rowAt(s.y);if(r&&(s.x<r.l||s.x>r.r))return false;
          for(const b of obs){if(b.dead)continue;if(s.x>=b.x-1&&s.x<=b.x+b.w&&s.y<=b.y+b.h&&s.y+3>=b.y){
            if(b.type==='pedra'){RETRO.clank();parts.push({x:s.x,y:b.y+b.h,vx:0,vy:20,t:.15,c:'#fff'});return false;}
            b.dead=true;const v=b.type==='drone'?25:10;RETRO.pop();boom(b.x+b.w/2,b.y+b.h/2,18,b.type==='drone'?['#ff5a5f','#ff8a1f','#fff']:['#ff8a1f','#ffc933','#7a4a12']);
            if(b.type==='caixa')drop(b);addPts(v,b.x+b.w/2,b.y);return false;}}return true;});
        /* bomba sobe e explode na primeira coisa que encontrar (ou mais à frente) */
        bombs=bombs.filter(m=>{m.y-=70*dt;m.t+=dt;let hit=m.y<LH*.3;
          if(!hit)for(const b of obs)if(!b.dead&&m.x+1>=b.x&&m.x-1<=b.x+b.w&&m.y<=b.y+b.h&&m.y+3>=b.y){hit=true;break;}
          if(hit){explode(m.x,m.y);return false;}return true;});
        blasts.forEach(x=>x.t+=dt);blasts=blasts.filter(x=>x.t<.4);
        obs=obs.filter(b=>!b.dead&&b.y<LH+4);
        /* batidas e coletas */
        const sy=LH-14,sx=ship.x;
        items=items.filter(it=>{if(it.y>LH+4)return false;if(sx+4>it.x&&sx-4<it.x+it.w&&sy+8>it.y&&sy<it.y+it.h){grab(it);return false;}return true;});
        if(ship.inv<=0){for(let y=sy+1;y<sy+8;y+=2){const r=rowAt(y);if(r&&(sx-4<r.l||sx+4>r.r)){hurt();break;}}
          for(const b of obs)if(sx+3>b.x&&sx-3<b.x+b.w&&sy+7>b.y&&sy+1<b.y+b.h){b.dead=true;boom(b.x+b.w/2,b.y+b.h/2,10,['#8a8fb8','#fff']);hurt();break;}}
        }
      banner=Math.max(0,banner-dt);flash=Math.max(0,flash-dt);
      parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;});parts=parts.filter(p=>p.t>0);
      /* desenho em baixa resolução, ampliado sem suavizar (visual 8-bit) */
      const f=F();o.fillStyle=f.bg;o.fillRect(0,0,LW,LH);
      if(f.fx==='buraco'){const r0=10+Math.sin(now/500)*2;for(let k=3;k>=0;k--){o.fillStyle=['#1a0a2a','#3a1450','#6b2bd9','#000'][3-k];o.beginPath();o.arc(LW/2,LH*.35,r0*(k+1)/2.5,0,6.283);o.fill();}}
      stars.forEach((s,i)=>{let x=s.x,y=s.y;if(f.fx==='neve')x+=Math.sin(now/600+i)*2;if(f.fx==='bolhas'){y=LH-((LH-s.y)+now/1000*12*(s.s===2?1.4:1))%LH;x+=Math.sin(now/400+i)*1.5;}
        o.fillStyle=f.st[s.s===2?1:0];if(f.fx==='bolhas'&&s.s===2){o.fillRect(Math.round(x)-1,Math.round(y),1,1);o.fillRect(Math.round(x)+1,Math.round(y),1,1);o.fillRect(Math.round(x),Math.round(y)-1,1,1);o.fillRect(Math.round(x),Math.round(y)+1,1,1);}
        else o.fillRect(Math.round(x),Math.round(y),1,s.s);});
      rows.forEach((r,i)=>{const y=Math.round(r.y);o.fillStyle=f.wall;o.fillRect(0,y,r.l,RH);o.fillRect(r.r,y,LW-r.r,RH);
        o.fillStyle=f.fx==='lava'&&((i+Math.floor(now/160))%5===0)?'#ffc933':f.fx==='cristal'?CRIST[(i+Math.floor(now/220))%4]:f.edge;o.fillRect(r.l-1,y,1,RH);o.fillRect(r.r,y,1,RH);
        o.fillStyle=f.pat;for(let x=(i%2)*4;x<LW;x+=8){if(x+3<r.l||x>r.r+1)o.fillRect(x,y+1,3,2);}});
      obs.forEach(b=>sprite(o,SPR[b.type],Math.round(b.x),Math.round(b.y)));
      items.forEach(it=>{const x=Math.round(it.x),y=Math.round(it.y);if(it.type!=='astro'&&Math.floor(now/160)%2){o.fillStyle='rgba(255,255,255,.22)';o.fillRect(x-1,y-1,it.w+2,it.h+2);}sprite(o,SPR[it.type],x,y);});
      o.fillStyle='#fff';shots.forEach(s=>o.fillRect(s.x,Math.round(s.y),1,3));o.fillStyle='#ffc933';shots.forEach(s=>o.fillRect(s.x,Math.round(s.y)+3,1,1));
      bombs.forEach(m=>sprite(o,SPR.bomba,Math.round(m.x)-1,Math.round(m.y)));
      blasts.forEach(x=>{const r=3+x.t/.4*15;o.globalAlpha=1-x.t/.4;o.strokeStyle='#ffc933';o.lineWidth=2;o.beginPath();o.arc(x.x,x.y,r,0,6.283);o.stroke();
        o.strokeStyle='#ff5a5f';o.lineWidth=1;o.beginPath();o.arc(x.x,x.y,r*.6,0,6.283);o.stroke();o.globalAlpha=1;});
      if(!(over&&lives<=0)&&!(ship.inv>0&&Math.floor(now/90)%2)){const x=Math.round(ship.x)-4,y=LH-14;sprite(o,SPR.nave,x,y);if(!over&&Math.floor(now/70)%2){sprite(o,SPR.fogo,x,y+8);if(vel>1.3){o.fillStyle='#ff8a1f';o.fillRect(x+4,y+10,1,1+Math.round((vel-1.3)*4));}}}
      if(!over){const gh=Math.round(LH*.32),gy=Math.round(LH*.5-gh/2),fl=Math.round((vel-VMIN)/(VMAX-VMIN)*gh);o.fillStyle='rgba(255,255,255,.18)';o.fillRect(LW-3,gy,2,gh);
        o.fillStyle=vel>1.05?'#ffc933':vel<.95?'#4da3ff':'#ffffff';o.fillRect(LW-3,gy+gh-fl,2,fl);o.fillStyle='#fff';o.fillRect(LW-4,gy+gh-Math.round((1-VMIN)/(VMAX-VMIN)*gh),4,1);}
      parts.forEach(p=>{if(!p.txt){o.fillStyle=p.c;o.fillRect(Math.round(p.x),Math.round(p.y),1,1);}});
      /* fase atual no canto e faixa grande quando muda */
      if(f.fx==='raio'&&!over){if(Math.random()<dt*.35)flash=Math.max(flash,.18);if(flash>0&&flash<.2){o.strokeStyle='#fff36b';o.lineWidth=1;o.beginPath();let lx=rnd(10,LW-10),ly=0;o.moveTo(lx,ly);while(ly<LH*.6){lx+=rnd(-5,5);ly+=rnd(4,9);o.lineTo(lx,ly);}o.stroke();}}
      if(flash>0){o.fillStyle='rgba(255,255,255,'+(flash*.6)+')';o.fillRect(0,0,LW,LH);}
      c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);c.drawImage(off,0,0,LW,LH,0,0,W,H);
      /* textos (+10, Resgatado!, +1 vida) em alta resolução para ficarem nítidos */
      {const k=W/LW;c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.round(Math.max(13,k*5.2))+'px Inter,system-ui,sans-serif';c.lineWidth=Math.max(3,k*.9);c.strokeStyle='rgba(0,0,0,.7)';
        parts.forEach(p=>{if(p.txt){c.globalAlpha=Math.min(1,p.t*2);c.strokeText(p.txt,p.x*k,p.y*k);c.fillStyle=p.c;c.fillText(p.txt,p.x*k,p.y*k);}});c.globalAlpha=1;}
      {const fs=Math.round(Math.max(12,W*.045)),pad=fs*.5,t='Fase '+(fase+1);c.font='800 '+fs+'px Inter,system-ui,sans-serif';const tw=c.measureText(t).width;
        c.fillStyle='rgba(0,0,0,.5)';rr(c,pad,pad,tw+pad*2,fs*1.6,fs*.5);c.fill();c.fillStyle=f.edge;c.textAlign='left';c.textBaseline='middle';c.fillText(t,pad*2,pad+fs*.8);}
      if(banner>0&&fase>0){const a=Math.min(1,banner*2,(2.4-banner)*4),by=H*.36;c.globalAlpha=a;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,by-H*.07,W,H*.15);
        c.fillStyle=f.edge;c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.round(W*.09)+'px Inter,system-ui,sans-serif';c.fillText('FASE '+(fase+1),W/2,by-H*.022);
        c.fillStyle='#fff';c.font='800 '+Math.round(W*.06)+'px Inter,system-ui,sans-serif';c.fillText(f.nome,W/2,by+H*.035);c.globalAlpha=1;}
      knob.style.left=(ship.x/LW*100)+'%';joy.classList.toggle('on',down);}
    /* controle: faixa de arrasto embaixo do jogo (o dedo não cobre a nave); tocar no próprio jogo também vale */
    const toX=(el,e)=>{const r=el.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*LW;};
    [cv,joy].forEach(el=>{el.addEventListener('pointerdown',e=>{e.preventDefault();down=true;ship.tx=toX(el,e);dragY=e.clientY;dragV=vel;try{el.setPointerCapture(e.pointerId);}catch(_){}});
      el.addEventListener('pointermove',e=>{if(!down)return;ship.tx=toX(el,e);
        /* deslizar para cima acelera, para baixo freia: 1/4 da altura da tela vai de 1x a 2x */
        setVel(dragV+(dragY-e.clientY)/Math.max(160,innerHeight*.25));});
      ['pointerup','pointercancel','lostpointercapture'].forEach(t=>el.addEventListener(t,()=>{down=false;}));});
    bb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();bomb();});
    const kd=e=>{if(!cv.isConnected){cleanup();return;}if(e.key==='ArrowLeft')held.l=1;else if(e.key==='ArrowRight')held.r=1;else if(e.key==='ArrowUp'||e.key==='w'||e.key==='W'){held.u=1;e.preventDefault();}else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S'){held.d=1;e.preventDefault();}else if(e.code==='Space'||e.key===' ')spaceHeld=true;
      else if((e.key==='b'||e.key==='B'||e.key==='Enter')&&!e.repeat){e.preventDefault();bomb();}};
    const ku=e=>{if(e.key==='ArrowLeft'){held.l=0;ship.tx=ship.x;}else if(e.key==='ArrowRight'){held.r=0;ship.tx=ship.x;}else if(e.key==='ArrowUp'||e.key==='w'||e.key==='W')held.u=0;else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S')held.d=0;else if(e.code==='Space'||e.key===' ')spaceHeld=false;};
    function cleanup(){document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);clearInterval(watch);if(eng&&!over)eng.stop();}
    document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
    /* se sair do jogo no meio (Início/Recomeçar), o motor para */
    const watch=setInterval(()=>{if(!cv.isConnected||$('stage').hidden){cleanup();}},250);
    api.space(fire);hudU();api.every(frame,16);
  }});


/* =====================================================================
   Mais 7 jogos (28/11/2026), criação própria inspirada em estilos clássicos de arcade:
   Pista das Cores, Salto Certo, Teto e Chão, Trilha Neon, Defenda o Centro, Tacada Certa, Abre e Fecha
   ===================================================================== */
const css2=`
.cv.wide{width:min(100%,calc(var(--cvh)*1.7))}
.cv.sq{width:min(100%,var(--cvh))}
.cv.trilha{--cvh:min(40svh,500px)}
.pad4{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:min(100%,460px);flex:none}
.pad4 button{border:0;border-radius:14px;background:var(--card-hi);height:clamp(52px,9svh,84px);cursor:pointer;display:grid;place-items:center;touch-action:none}
.pad4 button svg{width:clamp(26px,5svh,44px);height:clamp(26px,5svh,44px)}
.pad4 button:active,.pad4 button.on{background:var(--signal)}
.pad4 button:active svg path,.pad4 button.on svg path{stroke:var(--paper-ink)}
@media (min-width:1200px) and (min-height:800px){.cv.trilha{--cvh:48svh}.pad4{width:min(100%,60svh)}.pad4 button{height:9svh}}
@media (orientation:portrait) and (max-width:700px) and (min-height:600px){.cv.trilha{--cvh:38svh}.pad4{width:100%}}
@media (max-height:520px) and (orientation:landscape){.cv.trilha{--cvh:50svh}.pad4 button{height:48px}}`;
const st2=document.createElement('style');st2.textContent=css2;document.head.append(st2);

const frand=(a,b)=>a+Math.random()*(b-a);
const COR=['#ffc933','#4da3ff','#ff5a5f','#3ddc84'];
const vidasHud=(s,l)=>'Pontos <span style="color:var(--ink)">'+s+'</span> <span style="color:var(--bad)">'+'♥'.repeat(Math.max(0,l))+'</span><span style="opacity:.3">'+'♥'.repeat(3-Math.max(0,l))+'</span>';
function hudLeft(el,html){if(el&&el.children[0])el.children[0].innerHTML=html;}
/* teclas seguradas (setas e barra de espaço); se desligam sozinhas quando o jogo sai da tela */
function hold(cv,on){const k={l:0,r:0,u:0,d:0,sp:0};const M={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'};
  const nm=e=>M[e.key]||((e.code==='Space'||e.key===' ')?'sp':null);
  const alive=()=>cv.isConnected&&!$('stage').hidden;
  const kd=e=>{if(!alive()){off();return;}const m=nm(e);if(!m)return;e.preventDefault();if(!k[m]&&on&&on.down)on.down(m);k[m]=1;};
  const ku=e=>{const m=nm(e);if(!m||!k[m])return;k[m]=0;if(on&&on.up&&alive())on.up(m);};
  function off(){document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);clearInterval(w);}
  document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);const w=setInterval(()=>{if(!alive())off();},300);
  return k;}
/* faíscas e "+1" desenhados no canvas */
function burst(P,x,y,n,cols,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=frand(.3,1)*(sp||40);P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:frand(.35,.7),c:cols[i%cols.length]});}}
function popTxt(P,x,y,txt,c,vy){P.push({x,y,vx:0,vy:vy||-16,t:.8,c:c||'#fff',txt});}
function drawParts(c,P,U,dt,ox,oy,sc){ox=ox||0;oy=oy||0;sc=sc||1;for(const p of P){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;c.globalAlpha=Math.max(0,Math.min(1,p.t*2));c.fillStyle=p.c;
    if(p.txt){c.font='900 '+(6*U*sc)+'px Inter,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(p.txt,ox+p.x*U,oy+p.y*U);}
    else{c.beginPath();c.arc(ox+p.x*U,oy+p.y*U,Math.max(1,.9*U*sc),0,6.283);c.fill();}}
  c.globalAlpha=1;for(let i=P.length-1;i>=0;i--)if(P[i].t<=0)P.splice(i,1);}
function glyph(c,k,x,y,r){c.beginPath();if(k===0)c.arc(x,y,r,0,6.283);else if(k===1){c.moveTo(x,y-r);c.lineTo(x+r*.95,y+r*.8);c.lineTo(x-r*.95,y+r*.8);c.closePath();}
  else if(k===2)c.rect(x-r*.78,y-r*.78,r*1.56,r*1.56);else{c.moveTo(x,y-r*1.1);c.lineTo(x+r,y);c.lineTo(x,y+r*1.1);c.lineTo(x-r,y);c.closePath();}c.fill();}
const ARW4=d=>`<svg viewBox="0 0 32 32"><path d="${{u:'M16 26V7M8 15l8-8 8 8',d:'M16 6v19M8 17l8 8 8-8',l:'M26 16H7M15 8l-8 8 8 8',r:'M6 16h19M17 8l8 8-8 8'}[d]}" stroke="#ffc933" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

Object.assign(ICON,{
  pista:`<svg viewBox="0 0 32 32"><rect x="3" y="7" width="6" height="5" rx="1.2" fill="#4da3ff"/><rect x="10" y="7" width="6" height="5" rx="1.2" fill="#ffc933"/><rect x="17" y="7" width="6" height="5" rx="1.2" fill="#ff5a5f"/><rect x="24" y="7" width="5" height="5" rx="1.2" fill="#3ddc84"/><circle cx="13" cy="24" r="4" fill="#ffc933"/><path d="M13 19v-4" stroke="#ffc933" stroke-width="2" stroke-dasharray="1.5 1.5"/></svg>`,
  salto:`<svg viewBox="0 0 32 32"><g ${S}><path d="M3 27h26"/><path d="M5 22c3-12 9-12 12-4" stroke-dasharray="2 2.4"/></g><rect x="15" y="8" width="7" height="7" rx="1.4" fill="#ffc933" transform="rotate(20 18.5 11.5)"/><path d="M21 27l3-6 3 6z" fill="#ff5a5f"/></svg>`,
  gravidade:`<svg viewBox="0 0 32 32"><g ${S}><path d="M3 4h26M3 28h26M9 11v10M6.5 13.5 9 11l2.5 2.5M6.5 18.5 9 21l2.5-2.5"/></g><rect x="15" y="20" width="6" height="6" rx="1.2" fill="#ffc933"/><path d="M22 5l3 6 3-6zM12 27l3-5 3 5z" fill="#ff5a5f"/></svg>`,
  trilha:`<svg viewBox="0 0 32 32"><path d="M5 24h9V12h11" stroke="#4da3ff" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="12" r="2.6" fill="#fff"/><circle cx="24" cy="24" r="3" fill="#ffc933"/></svg>`,
  escudo:`<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="4.4" fill="#a66bff"/><circle cx="16" cy="16" r="9.5" stroke="#22e8ff" stroke-width="1.2" fill="none" stroke-dasharray="2 2.4" opacity=".6"/><path d="M8.5 9.6a10 10 0 0 1 15 0" stroke="#22e8ff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M6 3l2 2-2 2-2-2z" fill="#ff2d55"/><path d="M27 23l2 2-2 2-2-2z" fill="#ff2d55"/><path d="M26 6l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z" fill="#ffc933"/></svg>`,
  tacada:`<svg viewBox="0 0 32 32"><g ${S}><rect x="3" y="3" width="26" height="26" rx="3"/><path d="M15 3v13"/></g><circle cx="23" cy="9" r="2.8" fill="#ffc933"/><circle cx="9" cy="23" r="2.4" fill="#fff"/><path d="M12 20l7-7" stroke="#fff" stroke-width="1.6" stroke-dasharray="1.6 1.8"/></svg>`,
  abre:`<svg viewBox="0 0 32 32"><path d="M16 3v26" stroke="#ffc933" stroke-width="1.4" stroke-dasharray="2 2"/><rect x="11" y="7" width="10" height="4" rx="1" fill="#ff5a5f"/><rect x="5" y="21" width="5" height="5" rx="1" fill="#4da3ff"/><rect x="22" y="21" width="5" height="5" rx="1" fill="#4da3ff"/><path d="M11 23.5h3M21 23.5h-3" stroke="#4da3ff" stroke-width="1.6" stroke-linecap="round"/></svg>`
});

/* ---------- 11. Pista das Cores ---------- */
def({id:'pista',name:'Pista das Cores',desc:'Sua bolinha muda de cor a cada faixa. Passe sempre pelo bloco da mesma cor.',tags:['45 s','Atenção','Agilidade'],
  how:'Faixas de 4 cores descem pela pista. Toque na <b>coluna da mesma cor da sua bolinha</b> antes de a faixa chegar. Cor certa vale <b>1 ponto</b>. Cor errada tira uma vida. São <b>3 vidas</b> e 45 segundos, cada vez mais rápido.',
  kb:'Setas ← e → mudam de coluna.',
  better:'high',fmt:pts,label:'pontos em 45 segundos',
  play(A,api){
    const hd=api.hudEl(),cv=h('canvas','cv'),fx=h('div','fbtxt');A.append(hd,api.barEl(),cv,fx);
    const G=canvasOf(cv),RH=9,P=[];let Hu=125,lane=1,bx=37.5,col=rnd(0,3),rows=[],score=0,lives=3,over=false,inv=0,shake=0,best=0,streak=0,last=performance.now();const t0=last;
    const upd=()=>hudLeft(hd,vidasHud(score,lives));
    function newRow(){const c=shuffle([0,1,2,3]);rows.push({y:rows.length||score||lives<3?-RH-2:Hu*.3,c,done:false});}
    function go(l){if(over)return;lane=Math.max(0,Math.min(3,l));}
    function finish(){if(over)return;over=true;fx.className='fbtxt '+(lives>0?'ok':'bad');fx.textContent=lives>0?'Fim do tempo!':'Fim das vidas!';
      api.after(()=>api.end(score,'Maior sequência: '+best+(best===1?' cor certa':' cores certas')),1000);}
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;const U=W/100;Hu=H/U;
      const el=(now-t0)/1000,v=over?0:28+el*1.05,gap=Math.max(40,52-el*.35),by=Hu-15;
      if(!over){rows.forEach(r=>r.y+=v*dt);if(!rows.length||rows[rows.length-1].y>gap-RH)newRow();
        for(const r of rows){if(r.done||r.y+RH/2<by)continue;r.done=true;r.hit=lane;
          if(r.c[lane]===col){score++;streak++;best=Math.max(best,streak);SND.tone(600+Math.min(streak,12)*40,0,.09,'triangle',.22);burst(P,bx,by,14,[COR[col],'#fff']);popTxt(P,bx,by-10,'+1',COR[col]);
            let n;do{n=rnd(0,3);}while(n===col&&Math.random()<.6);col=n;fx.className='fbtxt';fx.textContent='';}
          else{lives--;streak=0;feedback('bad',true);shake=.3;burst(P,bx,by,18,['#ff5a5f','#fff'],55);fx.className='fbtxt bad';fx.textContent='Cor errada!';if(lives<=0)finish();}
          upd();}
        rows=rows.filter(r=>r.y<Hu+RH);}
      bx+=(lane*25+12.5-bx)*Math.min(1,dt*22);shake=Math.max(0,shake-dt);
      const sx=shake>0?Math.sin(now/18)*shake*8*U:0;
      c.clearRect(0,0,W,H);c.save();c.translate(sx,0);
      c.fillStyle='rgba(255,255,255,.045)';c.fillRect(lane*25*U,0,25*U,H);
      c.fillStyle='rgba(255,255,255,.07)';for(let k=1;k<4;k++)c.fillRect(k*25*U-.5,0,1,H);
      for(const r of rows){c.globalAlpha=r.done?.28:1;for(let k=0;k<4;k++){c.fillStyle=COR[r.c[k]];rr(c,(k*25+1.6)*U,r.y*U,21.8*U,RH*U,2*U);c.fill();
          c.fillStyle='rgba(24,19,17,.55)';glyph(c,r.c[k],(k*25+12.5)*U,(r.y+RH/2)*U,2.4*U);}}
      c.globalAlpha=1;
      if(!over||lives>0){c.shadowColor=COR[col];c.shadowBlur=18;c.fillStyle=COR[col];c.beginPath();c.arc(bx*U,by*U,6*U,0,6.283);c.fill();c.shadowBlur=0;
        c.fillStyle='rgba(24,19,17,.7)';glyph(c,col,bx*U,by*U,2.6*U);}
      drawParts(c,P,U,dt);c.restore();}
    cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect();go(Math.floor((e.clientX-r.left)/r.width*4));});
    hold(cv,{down:m=>{if(m==='l')go(lane-1);else if(m==='r')go(lane+1);}});
    upd();api.every(frame,16);api.clock(45,finish,false);
  }});

/* ---------- 12 e 13. Salto Certo e Teto e Chão (mesmo motor de corrida) ---------- */
function corrida(A,api,flip){
  const hd=api.hudEl(),cv=h('canvas','cv wide'),fx=h('div','fbtxt');A.append(hd,api.barEl(),cv,fx);
  const G=canvasOf(cv),FL=82,CE=18,S=8,P=[],GR=flip?640:560,JV=168,X=26;
  let Wu=170,p={y:FL-S,vy:0,g:1,ground:true,rot:0},obs=[],score=0,lives=3,over=false,inv=0,dist=0,nextAt=90,buf=0,trail=[],last=performance.now(),lastSide='f';const t0=last;
  const city=[...Array(40)].map((_,i)=>({w:frand(8,18),h:frand(10,30)}));
  const upd=()=>hudLeft(hd,vidasHud(score,lives));
  function act(){if(over)return;buf=.14;}
  function doAct(){buf=0;p.ground=false;if(flip){p.g*=-1;p.vy=p.g*30;SND.tone(p.g>0?700:480,0,.1,'triangle',.18,p.g>0?420:900);}else{p.vy=-JV;SND.tone(420,0,.12,'triangle',.2,860);}}
  function spawn(v){const x=Wu+4;
    if(!flip){const k=Math.random();
      if(k<.22&&dist>200)obs.push({x,w:10,h:13,side:'f',type:'box'});
      else{const n=dist<150?1:k<.62?1:k<.88?2:3;obs.push({x,w:7*n,h:9,side:'f',type:'spike',n});}
      const o=obs[obs.length-1];nextAt=dist+o.w+frand(v*.95,v*1.6);}
    else{const side=Math.random()<.5?'f':'c',n=Math.random()<.6?1:Math.random()<.7?2:3;
      obs.push({x,w:7*n,h:10,side,type:'spike',n});const o=obs[obs.length-1];
      nextAt=dist+o.w+(side===lastSide?frand(v*.45,v*1):frand(v*.8,v*1.35));lastSide=side;}}
  function hurt(o){if(inv>0||over)return;lives--;inv=1.3;o.hit=true;feedback('bad',true);burst(P,X+S/2,p.y+S/2,18,['#ffc933','#ff5a5f','#fff'],60);fx.className='fbtxt bad';fx.textContent='Bateu!';upd();if(lives<=0)finish();}
  function finish(){if(over)return;over=true;if(lives>0){fx.className='fbtxt ok';fx.textContent='Fim do tempo!';}
    api.after(()=>api.end(score,'Passou por '+score+(score===1?' obstáculo':' obstáculos')+(lives>0?' com '+lives+(lives>1?' vidas':' vida')+' sobrando':'')),1000);}
  function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;const U=H/100;Wu=W/U;
    const el=(now-t0)/1000,v=over?0:Math.min(98,54+el*1.05);
    if(!over){dist+=v*dt;if(dist>=nextAt)spawn(v);
      if(buf>0){buf-=dt;if(p.ground)doAct();}
      p.vy+=GR*p.g*dt;p.y+=p.vy*dt;
      if(p.g>0&&p.y+S>=FL){if(!p.ground&&!flip)SND.tone(160,0,.05,'sine',.12);p.y=FL-S;p.vy=0;p.ground=true;}
      if(p.g<0&&p.y<=CE){p.y=CE;p.vy=0;p.ground=true;}
      if(!flip){if(p.ground)p.rot=Math.round(p.rot/90)*90;else p.rot+=300*dt;}
      for(const o of obs){o.x-=v*dt;
        if(!o.passed&&o.x+o.w<X){o.passed=true;if(!o.hit){score++;upd();SND.tone(880,0,.05,'sine',.1);}}
        const top=o.side==='f'?FL-o.h:CE,bot=top+o.h,pad=o.type==='spike'?1.8:.6;
        if(!o.hit&&X+S-pad>o.x&&X+pad<o.x+o.w&&p.y+S-pad>top+(o.side==='f'?pad:0)&&p.y+pad<bot-(o.side==='c'?pad:0))hurt(o);}
      obs=obs.filter(o=>o.x+o.w>-4);inv=Math.max(0,inv-dt);
      trail.push({y:p.y,r:p.rot});if(trail.length>7)trail.shift();}
    /* cenário */
    c.clearRect(0,0,W,H);const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0e1468');gr.addColorStop(1,'#241c19');c.fillStyle=gr;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(77,163,255,.10)';let cx=-((dist*.25)%city.reduce((a,b)=>a+b.w+3,0))*U;
    for(let rep=0;rep<3;rep++)for(const b of city){const y=(flip?FL:FL)-b.h;c.fillRect(cx,y*U,b.w*U,b.h*U);cx+=(b.w+3)*U;if(cx>W)break;}
    const band=(y0,y1,edge)=>{c.fillStyle='#30241f';c.fillRect(0,y0*U,W,(y1-y0)*U);c.fillStyle='#ffc933';c.fillRect(0,(edge)*U-1,W,2);
      c.fillStyle='rgba(255,255,255,.08)';const off=(dist%12)*U;for(let x=-off;x<W;x+=12*U)c.fillRect(x,y0*U+(edge===y0?3:1)*U,6*U,1.2*U);};
    band(FL,100,FL);if(flip)band(0,CE,CE);
    for(const o of obs){c.globalAlpha=o.hit?.35:1;const top=o.side==='f'?FL-o.h:CE;
      if(o.type==='box'){c.fillStyle='#ff8a1f';rr(c,o.x*U,top*U,o.w*U,o.h*U,1.4*U);c.fill();c.strokeStyle='rgba(24,19,17,.45)';c.lineWidth=1.2;c.strokeRect((o.x+2)*U,(top+2)*U,(o.w-4)*U,(o.h-4)*U);}
      else{c.fillStyle='#ff5a5f';for(let i=0;i<o.n;i++){const x=o.x+i*7;c.beginPath();if(o.side==='f'){c.moveTo(x*U,FL*U);c.lineTo((x+3.5)*U,(FL-o.h)*U);c.lineTo((x+7)*U,FL*U);}else{c.moveTo(x*U,CE*U);c.lineTo((x+3.5)*U,(CE+o.h)*U);c.lineTo((x+7)*U,CE*U);}c.closePath();c.fill();}}}
    c.globalAlpha=1;
    const sq=(y,r,a)=>{c.save();c.globalAlpha=a;c.translate((X+S/2)*U,(y+S/2)*U);c.rotate(r*Math.PI/180);c.fillStyle='#ffc933';rr(c,-S/2*U,-S/2*U,S*U,S*U,1.6*U);c.fill();
      c.fillStyle='rgba(24,19,17,.55)';c.fillRect(-S/4*U,-S/4*U,S/2*U,S/2*U);c.restore();};
    trail.forEach((t,i)=>{c.save();c.translate(-(trail.length-i)*2.2*U,0);sq(t.y,t.r,.06*i);c.restore();});
    if(!(over&&lives<=0)&&!(inv>0&&Math.floor(now/90)%2))sq(p.y,p.rot,1);
    drawParts(c,P,U,dt);}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();act();});
  hold(cv,{down:m=>{if(m==='sp'||m==='u'||(flip&&m==='d'))act();}});
  upd();api.every(frame,16);api.clock(45,finish,false);
}
def({id:'salto',name:'Salto Certo',desc:'O quadrado corre sozinho. Toque para pular os espinhos e as caixas no caminho.',tags:['45 s','Reflexo','Agilidade'],
  how:'O quadrado corre sozinho e cada vez mais rápido. Toque na tela (ou aperte a <b>barra de espaço</b>) para <b>pular</b> espinhos e caixas. Cada obstáculo que você passa vale <b>1 ponto</b>. Bateu, perde uma vida. São <b>3 vidas</b> e 45 segundos.',
  kb:'Barra de espaço ou seta ↑ para pular.',
  better:'high',fmt:pts,label:'pontos em 45 segundos',
  play(A,api){corrida(A,api,false);}});
def({id:'gravidade',name:'Teto e Chão',desc:'Toque para inverter a gravidade e trocar entre o chão e o teto. Fuja dos espinhos dos dois lados.',tags:['45 s','Reflexo'],
  how:'O quadrado corre sozinho. Toque na tela (ou aperte a <b>barra de espaço</b>) para <b>inverter a gravidade</b>: ele troca do chão para o teto e volta. Os espinhos aparecem embaixo e em cima. Cada obstáculo que passa vale <b>1 ponto</b>. São <b>3 vidas</b> e 45 segundos.',
  kb:'Barra de espaço ou setas ↑ e ↓ para inverter.',
  better:'high',fmt:pts,label:'pontos em 45 segundos',
  play(A,api){corrida(A,api,true);}});

/* ---------- 14. Trilha Neon ---------- */
def({id:'trilha',name:'Trilha Neon',desc:'Guie a linha de luz pela grade, pegue os pontos e cresça sem bater na parede nem em você.',tags:['até 1 min','Agilidade'],
  how:'A linha de luz anda sozinha. <b>Deslize o dedo</b> na grade (ou use os botões de seta) para virar. Cada ponto amarelo vale <b>1</b>; o grande, que some rápido, vale <b>3</b>. Bater na parede ou na própria linha encerra. Até 1 minuto.',
  kb:'Setas para virar.',
  better:'high',fmt:pts,label:'pontos em até 1 minuto',
  play(A,api){
    const hd=api.hudEl(),cv=h('canvas','cv sq trilha'),pad=h('div','pad4');A.append(hd,api.barEl(),cv,pad);
    const N=15,P=[],D={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
    let sn=[{x:5,y:7},{x:4,y:7},{x:3,y:7},{x:2,y:7}],prev=sn.map(s=>({...s})),dir='r',q=[],food=null,gold=null,eaten=0,score=0,over=false,acc=0,grow=0,last=performance.now();const t0=last;
    const G=canvasOf(cv),upd=()=>hudLeft(hd,'Pontos <span style="color:var(--ink)">'+score+'</span>');
    const free=()=>{let c;do{c={x:rnd(0,N-1),y:rnd(0,N-1)};}while(sn.some(s=>s.x===c.x&&s.y===c.y)||(food&&food.x===c.x&&food.y===c.y)||(gold&&gold.x===c.x&&gold.y===c.y));return c;};
    const opp={u:'d',d:'u',l:'r',r:'l'};
    function turn(d){if(over)return;const lastD=q.length?q[q.length-1]:dir;if(d===lastD||d===opp[lastD]||q.length>=2)return;q.push(d);SND.tick();}
    ['l','u','d','r'].forEach(d=>{const b=h('button','',ARW4(d));b.setAttribute('aria-label',{l:'Esquerda',u:'Cima',d:'Baixo',r:'Direita'}[d]);
      b.addEventListener('pointerdown',e=>{e.preventDefault();turn(d);b.classList.add('on');setTimeout(()=>b.classList.remove('on'),120);});pad.append(b);});
    function finish(crash){if(over)return;over=true;if(crash){feedback('bad',true);const hh=sn[0];burst(P,hh.x+.5,hh.y+.5,22,['#4da3ff','#fff','#ff5a5f'],9);}
      api.after(()=>api.end(score,(crash?'Bateu com ':'Chegou ao fim com ')+'a linha de '+sn.length+' blocos'),crash?1100:600);}
    function step(){if(q.length)dir=q.shift();prev=sn.map(s=>({...s}));const hh=sn[0],nh={x:hh.x+D[dir][0],y:hh.y+D[dir][1]};
      if(nh.x<0||nh.y<0||nh.x>=N||nh.y>=N||sn.slice(0,grow>0?sn.length:sn.length-1).some(s=>s.x===nh.x&&s.y===nh.y)){prev=sn.map(s=>({...s}));return finish(true);}
      sn.unshift(nh);if(grow>0){grow--;prev.push({...prev[prev.length-1]});}else sn.pop();
      if(food&&nh.x===food.x&&nh.y===food.y){score++;eaten++;grow+=1;SND.tone(660+Math.min(eaten,15)*30,0,.1,'triangle',.24);burst(P,nh.x+.5,nh.y+.5,10,['#ffc933','#fff'],7);popTxt(P,nh.x+.5,nh.y-.4,'+1','#ffc933',-2.4);food=free();
        if(eaten%5===0&&!gold)gold={...free(),t:5};}
      if(gold&&nh.x===gold.x&&nh.y===gold.y){score+=3;grow+=2;feedback('ok');burst(P,nh.x+.5,nh.y+.5,20,['#ffc933','#ff8a1f','#fff'],9);popTxt(P,nh.x+.5,nh.y-.4,'+3','#ffc933',-2.4);gold=null;}
      upd();}
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;
      const stepT=Math.max(.085,.17-eaten*.0045);if(!over){acc+=dt;while(acc>=stepT&&!over){acc-=stepT;step();}if(gold){gold.t-=dt;if(gold.t<=0)gold=null;}}
      const k=over?1:Math.min(1,acc/stepT),cs=Math.min(W,H)/N,ox=(W-cs*N)/2,oy=(H-cs*N)/2;
      c.clearRect(0,0,W,H);c.fillStyle='#0e1468';c.fillRect(ox,oy,cs*N,cs*N);
      c.strokeStyle='rgba(77,163,255,.13)';c.lineWidth=1;c.beginPath();for(let i=0;i<=N;i++){c.moveTo(ox+i*cs,oy);c.lineTo(ox+i*cs,oy+N*cs);c.moveTo(ox,oy+i*cs);c.lineTo(ox+N*cs,oy+i*cs);}c.stroke();
      c.strokeStyle='#ffc933';c.lineWidth=2;c.strokeRect(ox+1,oy+1,cs*N-2,cs*N-2);
      const pulse=.5+.5*Math.sin(now/160);
      if(food){c.fillStyle='#ffc933';c.shadowColor='#ffc933';c.shadowBlur=10+pulse*8;c.beginPath();c.arc(ox+(food.x+.5)*cs,oy+(food.y+.5)*cs,cs*(.24+pulse*.05),0,6.283);c.fill();c.shadowBlur=0;}
      if(gold){const gx=ox+(gold.x+.5)*cs,gy=oy+(gold.y+.5)*cs;c.fillStyle='#ffc933';c.beginPath();c.arc(gx,gy,cs*.42,0,6.283);c.fill();
        c.strokeStyle='#fff';c.lineWidth=2.4;c.beginPath();c.arc(gx,gy,cs*.6,-Math.PI/2,-Math.PI/2+6.283*gold.t/5);c.stroke();
        c.fillStyle='#181311';c.font='900 '+(cs*.5)+'px Inter,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('3',gx,gy+cs*.03);}
      const pts=sn.map((s,i)=>{const p=prev[i]||s;return{x:ox+(p.x+(s.x-p.x)*k+.5)*cs,y:oy+(p.y+(s.y-p.y)*k+.5)*cs};});
      c.lineCap='round';c.lineJoin='round';c.shadowColor='#4da3ff';c.shadowBlur=14;c.strokeStyle='#4da3ff';c.lineWidth=cs*.62;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();c.shadowBlur=0;
      c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=cs*.16;c.stroke();
      c.fillStyle='#fff';c.beginPath();c.arc(pts[0].x,pts[0].y,cs*.24,0,6.283);c.fill();
      drawParts(c,P,cs,dt,ox,oy,.17);}
    /* deslizar o dedo; um toque curto vira para o lado tocado */
    let s0=null;
    cv.addEventListener('pointerdown',e=>{e.preventDefault();s0={x:e.clientX,y:e.clientY,used:false};try{cv.setPointerCapture(e.pointerId);}catch(_){}});
    cv.addEventListener('pointermove',e=>{if(!s0)return;const dx=e.clientX-s0.x,dy=e.clientY-s0.y;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
      turn(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'));s0={x:e.clientX,y:e.clientY,used:true};});
    cv.addEventListener('pointerup',e=>{if(s0&&!s0.used){const r=cv.getBoundingClientRect(),cs=Math.min(r.width,r.height)/N,ox=(r.width-cs*N)/2,oy=(r.height-cs*N)/2,hh=sn[0];
        const dx=e.clientX-r.left-(ox+(hh.x+.5)*cs),dy=e.clientY-r.top-(oy+(hh.y+.5)*cs),cd=q.length?q[q.length-1]:dir;
        if(cd==='l'||cd==='r')turn(dy<0?'u':'d');else turn(dx<0?'l':'r');}s0=null;});
    cv.addEventListener('pointercancel',()=>{s0=null;});
    hold(cv,{down:m=>{if(D[m])turn(m);}});
    food={x:10,y:7};upd();api.every(frame,16);api.clock(60,()=>finish(false),false);
  }});

/* ---------- 15. Defenda o Centro (v2, 03/12: visual neon e combo) ---------- */
const NEON={c:'#22e8ff',r:'#ff2d55',p:'#ff3df2',g:'#ffc933',v:'#a66bff',o:'#fb6a03'};
const glowCache={};
function glowSpr(col){if(glowCache[col])return glowCache[col];const s=document.createElement('canvas');s.width=s.height=64;const x=s.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,col);g.addColorStop(.25,col+'aa');g.addColorStop(.6,col+'26');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return glowCache[col]=s;}
const glowAt=(c,col,x,y,r,a)=>{c.globalAlpha=a==null?1:a;c.drawImage(glowSpr(col),x-r,y-r,r*2,r*2);c.globalAlpha=1;};
function poly(c,x,y,r,n,rot){c.beginPath();for(let i=0;i<n;i++){const a=rot+i*6.283/n;i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();}
function star(c,x,y,r,rot){c.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,rr2=i%2?r*.45:r;i?c.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2):c.moveTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2);}c.closePath();}
const cssEsc=document.createElement('style');cssEsc.textContent=`/* computador (03/12): faixa EITAH + @eitahlive também durante a partida, e botão Claro/Escuro sem cobrir o Recomeçar */
@media (min-width:701px){
  html body .stage.jogando>.zone:not(.top){display:flex!important;flex:none!important;align-items:center;justify-content:center;gap:10px;height:36px;min-height:0!important;padding:6px 0 0!important;margin:0!important}
  html body .stage.jogando>.zone:not(.top) img{height:30px!important;max-height:30px!important;width:auto!important;max-width:30vw!important}
  .stage.jogando>.zone:not(.top)::after{content:'@eitahlive';font:800 15px/1 Montserrat,Inter,system-ui,sans-serif;color:var(--muted,#8a7d75)}
  body:has(#stage:not([hidden])) #eitah-tema-btn{right:max(176px,calc(env(safe-area-inset-right,0px) + 176px))!important}
}
.cv.neon{background:#07041a;box-shadow:0 0 0 1px rgba(34,232,255,.4),0 0 26px rgba(123,44,255,.45),inset 0 0 0 1px rgba(255,255,255,.04)}`;document.head.append(cssEsc);
def({id:'escudo',name:'Defenda o Centro',desc:'Gire o escudo neon e bloqueie os ataques vermelhos. As estrelas douradas você deixa passar.',tags:['45 s','Reflexo','Atenção'],
  how:'Ataques vêm de todos os lados até o reator. Aponte o dedo para onde quer o <b>escudo azul</b> e <b>bloqueie os vermelhos</b> (+1, os rosa rápidos valem +2). Bloqueios seguidos fazem <b>combo</b> e multiplicam os pontos. <b>Estrela dourada</b>: deixe chegar ao centro (+3). <b>Cristal roxo</b>: deixe entrar e ganhe <b>escudo duplo</b>. Vermelho no centro tira uma vida. São <b>3 vidas</b> e 45 segundos.',
  kb:'Setas ← e → giram o escudo. Barra de espaço vira para o lado oposto.',
  better:'high',fmt:pts,label:'pontos em 45 segundos',
  play(A,api){
    const hd=api.hudEl(),cv=h('canvas','cv sq neon'),fx=h('div','fbtxt');A.append(hd,api.barEl(),cv,fx);
    const G=canvasOf(cv),CR=8,R=20;let ang=-Math.PI/2,tgt=ang,orbs=[],sparks=[],waves=[],texts=[],stars=[],score=0,lives=3,over=false,spawnIn=.9,last=performance.now(),flash=0,blocked=0,combo=0,best=0,
      shake=0,hitT=0,duplo=0,onda=1,banner={t:0,txt:''},nextPow=9,bg=null,bgW=0;const t0=last;
    for(let i=0;i<70;i++)stars.push({a:Math.random()*6.283,r:frand(10,80),s:frand(6,22),c:Math.random()<.7?'#9fe9ff':'#d7b8ff'});
    const keys=hold(cv,{down:m=>{if(m==='sp'){tgt=ang+Math.PI;SND.tone(500,0,.08,'triangle',.15,800);}}});
    const mult=()=>Math.min(5,1+Math.floor(combo/5));
    const upd=()=>hudLeft(hd,vidasHud(score,lives));const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms);}catch(_){}};
    function spark(x,y,n,cols,sp,life){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=frand(.25,1)*sp;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:frand(.3,life||.7),t0:life||.7,c:cols[i%cols.length]});}}
    function say(x,y,txt,col,big){texts.push({x,y,txt,col,t:1,big:big||1});}
    function ring(x,y,col,max,sp){waves.push({x,y,r:1,max:max||22,sp:sp||60,col});}
    function finish(){if(over)return;over=true;fx.className='fbtxt '+(lives>0?'ok':'bad');fx.textContent=lives>0?'Fim do tempo! Reator protegido!':'O reator caiu!';
      if(lives>0){ring(0,0,NEON.c,90,70);spark(0,0,40,[NEON.c,'#fff',NEON.v],60,1.1);}
      api.after(()=>api.end(score,blocked+(blocked===1?' bloqueio':' bloqueios')+(best>=5?' · combo máx. '+best:'')),1200);}
    function makeBg(W,H,U,cx,cy){const b=document.createElement('canvas'),d=Math.min(2,window.devicePixelRatio||1);b.width=Math.round(W*d);b.height=Math.round(H*d);const x=b.getContext('2d');x.scale(d,d);
      let g=x.createRadialGradient(cx,cy,0,cx,cy,Math.hypot(W,H)/2);g.addColorStop(0,'#1d0b45');g.addColorStop(.45,'#0c0628');g.addColorStop(1,'#04020d');x.fillStyle=g;x.fillRect(0,0,W,H);
      /* grade hexagonal */
      const hs=7*U;x.strokeStyle='rgba(120,90,255,.10)';x.lineWidth=1;
      for(let row=-1;row*hs*1.5<H+hs;row++)for(let col=-1;col*hs*1.732<W+hs;col++){const px=col*hs*1.732+(row%2?hs*.866:0),py=row*hs*1.5;poly(x,px,py,hs,6,Math.PI/6);x.stroke();}
      g=x.createRadialGradient(cx,cy,0,cx,cy,Math.min(W,H)*.62);g.addColorStop(0,'rgba(4,2,13,0)');g.addColorStop(.7,'rgba(4,2,13,.25)');g.addColorStop(1,'rgba(4,2,13,.85)');x.fillStyle=g;x.fillRect(0,0,W,H);
      /* anéis do radar e marcações */
      [R+12,R+24,R+36,R+48].forEach((rr2,i)=>{x.strokeStyle=i%2?'rgba(166,107,255,.18)':'rgba(34,232,255,.16)';x.lineWidth=1;x.beginPath();x.arc(cx,cy,rr2*U,0,6.283);x.stroke();});
      x.strokeStyle='rgba(34,232,255,.35)';for(let k=0;k<72;k++){const a=k*6.283/72,l=k%6?1.2:3;x.lineWidth=k%6?1:2;x.beginPath();x.moveTo(cx+Math.cos(a)*(R+36)*U,cy+Math.sin(a)*(R+36)*U);x.lineTo(cx+Math.cos(a)*(R+36-l)*U,cy+Math.sin(a)*(R+36-l)*U);x.stroke();}
      x.strokeStyle='rgba(34,232,255,.08)';x.beginPath();x.moveTo(cx,0);x.lineTo(cx,H);x.moveTo(0,cy);x.lineTo(W,cy);x.stroke();
      return b;}
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;const U=Math.min(W,H)/100,cx0=W/2,cy0=H/2,far=Math.hypot(W,H)/2/U+4;
      const el=(now-t0)/1000,half=(duplo>0?.62:Math.max(.5,.7-el*.004));
      if(keys.l)tgt-=4.8*dt;if(keys.r)tgt+=4.8*dt;
      const d=wrap(tgt-ang);ang+=Math.sign(d)*Math.min(Math.abs(d),15*dt);
      const edge=a=>Math.min(Math.abs(W/2/Math.cos(a)),Math.abs(H/2/Math.sin(a)))/U;
      const shields=duplo>0?[ang,ang+Math.PI]:[ang];
      if(!over){const no=1+Math.floor(el/11);if(no>onda){onda=no;banner={t:1.6,txt:'ONDA '+onda};SND.tone(520,0,.1,'square',.12);SND.tone(780,.1,.18,'square',.12);}
        spawnIn-=dt;if(spawnIn<=0){spawnIn=Math.max(.38,1.15-el*.019);const a=Math.random()*6.283,sp=Math.min(60,23+el*.8);let k='r';
          if(el>nextPow){k='v';nextPow=el+frand(11,15);}else if(el>4&&Math.random()<.16)k='g';else if(el>12&&Math.random()<.2)k='p';
          orbs.push({a,r:far,sp:sp*(k==='g'||k==='v'?.8:k==='p'?1.55:1),k,rot:Math.random()*6});
          if(el>15&&k==='r'&&Math.random()<.22)orbs.push({a:a+Math.PI+frand(-.4,.4),r:far+10,sp,k:'r',rot:0});}
        for(const o of orbs){const r0=o.r;o.r-=o.sp*dt;o.rot+=dt*(o.k==='p'?8:3);
          if(r0>R&&o.r<=R+1.8&&!o.done){let hit=null;for(const s of shields){const df=Math.abs(wrap(o.a-s));if(df<half+.06&&(!hit||df<hit.df))hit={df};}
            if(hit){o.done=o.dead=true;const x=Math.cos(o.a)*R,y=Math.sin(o.a)*R;hitT=.18;
              if(o.k==='g'||o.k==='v'){spark(x,y,14,[o.k==='g'?NEON.g:NEON.v,'#fff'],35);fx.className='fbtxt';fx.textContent=o.k==='g'?'A estrela era bônus! Deixe passar.':'O cristal roxo era escudo duplo! Deixe passar.';SND.tone(300,0,.12,'sine',.15);}
              else{combo++;best=Math.max(best,combo);const perf=hit.df<half*.3,m=mult(),v=(o.k==='p'?2:1)*m+(perf?1:0);score+=v;blocked++;
                spark(x,y,perf?26:16,[o.k==='p'?NEON.p:NEON.r,NEON.c,'#fff'],perf?70:52);ring(x,y,perf?'#ffffff':NEON.c,perf?14:9,70);
                say(x*1.35,y*1.35,'+'+v,perf?'#fff':(o.k==='p'?NEON.p:NEON.c));if(perf)say(x*1.35,y*1.35+6,'PERFEITO','#ffe66b',.7);
                if(combo>0&&combo%5===0&&combo<=20){say(0,-R-10,'COMBO x'+mult(),NEON.o,1.3);SND.tone(990,0,.08,'square',.1);SND.tone(1320,.08,.14,'square',.1);}
                SND.tone(Math.min(1500,640+combo*28),0,.06,'square',.08,480);if(perf)SND.tone(1760,.03,.08,'sine',.12);fx.textContent='';shake=Math.max(shake,.9);}upd();}}
          if(!o.dead&&o.r<=CR+1.8){o.dead=true;
            if(o.k==='g'){score+=3;feedback('ok');say(0,-CR-6,'+3',NEON.g,1.2);spark(0,0,22,[NEON.g,'#fff'],46);ring(0,0,NEON.g,26,55);}
            else if(o.k==='v'){duplo=7;feedback('ok');say(0,-CR-6,'ESCUDO DUPLO!',NEON.v,1.1);ring(0,0,NEON.v,40,60);spark(0,0,26,[NEON.v,'#fff',NEON.c],50);SND.tone(300,0,.4,'sawtooth',.08,1200);}
            else{lives--;combo=0;flash=.5;shake=4;buzz(160);feedback('bad');spark(0,0,30,[NEON.r,'#fff',NEON.o],60);ring(0,0,NEON.r,36,70);fx.className='fbtxt bad';fx.textContent=lives===1?'Última vida! Cuidado!':'Passou uma!';if(lives<=0)finish();}upd();}}
        orbs=orbs.filter(o=>!o.dead);}
      flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt*14);hitT=Math.max(0,hitT-dt);duplo=Math.max(0,duplo-dt);banner.t=Math.max(0,banner.t-dt);
      const sx=(Math.random()-.5)*shake*U*.6,sy=(Math.random()-.5)*shake*U*.6,cx=cx0+sx,cy=cy0+sy;
      if(!bg||bgW!==W+'x'+H){bg=makeBg(W,H,U,cx0,cy0);bgW=W+'x'+H;}
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);const dpr=cv.width/W;c.setTransform(dpr,0,0,dpr,0,0);
      c.drawImage(bg,sx,sy,W,H);
      c.globalCompositeOperation='lighter';
      /* estrelas em dobra rumo ao centro */
      for(const s of stars){s.r-=s.s*dt*(1+el/40);if(s.r<CR+2){s.r=frand(60,90);s.a=Math.random()*6.283;}const x=cx+Math.cos(s.a)*s.r*U,y=cy+Math.sin(s.a)*s.r*U,l=Math.min(4,s.s*.12)*U;
        c.strokeStyle=s.c;c.globalAlpha=Math.min(.55,s.r/60);c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(s.a)*l,y+Math.sin(s.a)*l);c.stroke();}
      c.globalAlpha=1;
      /* varredura do radar */
      const sw=el*1.3;if(c.createConicGradient){const g=c.createConicGradient(sw,cx,cy);g.addColorStop(0,'rgba(34,232,255,0)');g.addColorStop(.9,'rgba(34,232,255,0)');g.addColorStop(1,'rgba(34,232,255,.16)');c.fillStyle=g;c.beginPath();c.arc(cx,cy,(R+48)*U,0,6.283);c.fill();}
      /* anel da órbita do escudo */
      c.setLineDash([2*U,2.4*U]);c.lineDashOffset=-el*10;c.strokeStyle='rgba(34,232,255,.35)';c.lineWidth=1.2;c.beginPath();c.arc(cx,cy,R*U,0,6.283);c.stroke();c.setLineDash([]);
      /* aviso na borda de quem ainda vem de fora */
      for(const o of orbs){const e=edge(o.a);if(o.r>e-1){const pr=Math.max(0,1-(o.r-e)/22),x=cx+Math.cos(o.a)*(e-4)*U,y=cy+Math.sin(o.a)*(e-4)*U,col=o.k==='g'?NEON.g:o.k==='v'?NEON.v:o.k==='p'?NEON.p:NEON.r;
          c.globalAlpha=.35+.5*pr*(.6+.4*Math.sin(now/70));c.fillStyle=col;c.beginPath();const a=o.a+Math.PI,s=2.6*U;c.moveTo(x+Math.cos(a)*s,y+Math.sin(a)*s);c.lineTo(x+Math.cos(a+2.5)*s,y+Math.sin(a+2.5)*s);c.lineTo(x+Math.cos(a-2.5)*s,y+Math.sin(a-2.5)*s);c.closePath();c.fill();c.globalAlpha=1;}}
      /* ataques */
      for(const o of orbs){const x=cx+Math.cos(o.a)*o.r*U,y=cy+Math.sin(o.a)*o.r*U,col=o.k==='g'?NEON.g:o.k==='v'?NEON.v:o.k==='p'?NEON.p:NEON.r;
        const tl=(o.k==='p'?16:9)*U,tx=x+Math.cos(o.a)*tl,ty=y+Math.sin(o.a)*tl,g=c.createLinearGradient(x,y,tx,ty);g.addColorStop(0,col);g.addColorStop(1,col+'00');
        c.strokeStyle=g;c.lineWidth=(o.k==='p'?1.6:2.4)*U;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
        glowAt(c,col,x,y,(o.k==='g'||o.k==='v'?9:7)*U,.9);
        c.fillStyle=col;
        if(o.k==='g'){star(c,x,y,3.6*U,o.rot);c.fill();c.fillStyle='#fff';star(c,x,y,1.6*U,o.rot);c.fill();}
        else if(o.k==='v'){poly(c,x,y,3.4*U,6,o.rot);c.fill();c.strokeStyle='#fff';c.lineWidth=1.4;poly(c,x,y,4.8*U,6,-o.rot);c.stroke();c.fillStyle='#fff';poly(c,x,y,1.4*U,6,o.rot);c.fill();}
        else if(o.k==='p'){const a=o.a+Math.PI,s=3*U;c.beginPath();c.moveTo(x+Math.cos(a)*s*1.3,y+Math.sin(a)*s*1.3);c.lineTo(x+Math.cos(a+2.4)*s,y+Math.sin(a+2.4)*s);c.lineTo(x+Math.cos(a-2.4)*s,y+Math.sin(a-2.4)*s);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x,y,.9*U,0,6.283);c.fill();}
        else{poly(c,x,y,2.9*U,4,o.rot);c.fill();c.fillStyle='#fff';poly(c,x,y,1.1*U,4,o.rot);c.fill();}}
      /* reator no centro */
      const pul=.5+.5*Math.sin(now/260),cc=flash>0?NEON.r:(lives===1?NEON.o:NEON.v);
      glowAt(c,cc,cx,cy,(CR+10+pul*3)*U,.75+flash);
      c.globalCompositeOperation='source-over';
      c.fillStyle='#0d0722';c.beginPath();c.arc(cx,cy,CR*U,0,6.283);c.fill();
      c.globalCompositeOperation='lighter';
      for(let i=0;i<3;i++){const a0=-Math.PI/2+i*2.094+.12,a1=a0+2.094-.24,on=i<lives;c.strokeStyle=on?(flash>0?NEON.r:lives===1?NEON.o:NEON.c):'rgba(255,255,255,.12)';c.lineWidth=1.5*U;c.lineCap='butt';c.beginPath();c.arc(cx,cy,(CR+1.6)*U,a0,a1);c.stroke();}
      c.strokeStyle='rgba(166,107,255,.7)';c.lineWidth=1.2;c.setLineDash([1.2*U,1.6*U]);c.lineDashOffset=el*-14;c.beginPath();c.arc(cx,cy,(CR+4)*U,0,6.283);c.stroke();c.setLineDash([]);
      c.globalCompositeOperation='source-over';
      const img=symImg();if(img&&img.complete&&img.naturalWidth){const s=CR*1.25*U,iw=s*img.naturalWidth/img.naturalHeight;c.drawImage(img,cx-iw/2,cy-s/2,iw,s);}
      c.globalCompositeOperation='lighter';
      /* escudo(s) de energia */
      const scol=duplo>0?NEON.v:NEON.c,bright=1+hitT*3;
      for(const s of shields){c.lineCap='round';
        [[9,.16],[5.5,.35],[3.2,.75],[1.4,1]].forEach(([w,a],i)=>{c.globalAlpha=Math.min(1,a*bright);c.strokeStyle=i===3?'#ffffff':scol;c.lineWidth=w*U;c.beginPath();c.arc(cx,cy,R*U,s-half,s+half);c.stroke();});
        c.globalAlpha=1;for(const e of [s-half,s+half]){const x=cx+Math.cos(e)*R*U,y=cy+Math.sin(e)*R*U;glowAt(c,scol,x,y,5*U,.9);c.fillStyle='#fff';c.beginPath();c.arc(x,y,1.1*U,0,6.283);c.fill();}
        /* feixe ligando o reator ao escudo */
        const g=c.createLinearGradient(cx,cy,cx+Math.cos(s)*R*U,cy+Math.sin(s)*R*U);g.addColorStop(0,scol+'00');g.addColorStop(1,scol+'55');c.strokeStyle=g;c.lineWidth=1.2*U;c.beginPath();c.moveTo(cx+Math.cos(s)*(CR+5)*U,cy+Math.sin(s)*(CR+5)*U);c.lineTo(cx+Math.cos(s)*(R-2)*U,cy+Math.sin(s)*(R-2)*U);c.stroke();}
      /* ondas de choque e faíscas */
      for(const w of waves){w.r+=w.sp*dt;const a=Math.max(0,1-w.r/w.max);c.globalAlpha=a;c.strokeStyle=w.col;c.lineWidth=(1+2*a)*U*.6;c.beginPath();c.arc(cx+w.x*U,cy+w.y*U,w.r*U,0,6.283);c.stroke();}
      waves=waves.filter(w=>w.r<w.max);
      for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.t-=dt;const a=Math.max(0,p.t/p.t0);c.globalAlpha=a;c.strokeStyle=p.c;c.lineWidth=Math.max(1,.8*U);
        c.beginPath();c.moveTo(cx+p.x*U,cy+p.y*U);c.lineTo(cx+(p.x-p.vx*.045)*U,cy+(p.y-p.vy*.045)*U);c.stroke();}
      sparks=sparks.filter(p=>p.t>0);c.globalAlpha=1;
      c.globalCompositeOperation='source-over';
      /* textos flutuantes */
      c.textAlign='center';c.textBaseline='middle';
      for(const t of texts){t.t-=dt*1.1;t.y-=dt*12;c.globalAlpha=Math.max(0,Math.min(1,t.t*2));c.font='900 '+(6*U*t.big)+'px Montserrat,Inter,system-ui,sans-serif';c.shadowColor=t.col;c.shadowBlur=12;c.fillStyle=t.col;c.fillText(t.txt,cx+t.x*U,cy+t.y*U);c.shadowBlur=0;}
      texts=texts.filter(t=>t.t>0);c.globalAlpha=1;
      /* combo e escudo duplo no canto */
      if(combo>=2){const m=mult(),pg=(combo%5)/5;c.textAlign='left';c.font='900 '+(4.2*U)+'px Montserrat,Inter,system-ui,sans-serif';c.shadowColor=NEON.o;c.shadowBlur=10;c.fillStyle='#ffb36b';c.fillText('COMBO '+combo,4*U,6*U);c.shadowBlur=0;
        c.font='900 '+(3.2*U)+'px Montserrat,Inter,system-ui,sans-serif';c.fillStyle=NEON.c;c.fillText(m>1?'x'+m+' pontos':'5 seguidos = x2',4*U,11*U);
        c.fillStyle='rgba(255,255,255,.15)';c.fillRect(4*U,14*U,20*U,1.2*U);if(m<5){c.fillStyle=NEON.o;c.fillRect(4*U,14*U,20*U*pg,1.2*U);}}
      if(duplo>0){c.textAlign='right';c.font='900 '+(3.4*U)+'px Montserrat,Inter,system-ui,sans-serif';c.fillStyle=NEON.v;c.shadowColor=NEON.v;c.shadowBlur=10;c.fillText('ESCUDO DUPLO '+Math.ceil(duplo)+'s',W-4*U,6*U);c.shadowBlur=0;}
      if(banner.t>0){const a=Math.min(1,banner.t*2,(1.6-banner.t)*6);c.globalAlpha=a;c.textAlign='center';c.font='900 '+(9*U)+'px Montserrat,Inter,system-ui,sans-serif';c.shadowColor=NEON.c;c.shadowBlur=20;c.fillStyle='#e8fdff';c.fillText(banner.txt,W/2,H*.14);c.shadowBlur=0;c.globalAlpha=1;}
      /* borda vermelha quando leva dano ou está na última vida */
      const vig=Math.max(flash*1.4,lives===1&&!over?.25+.2*Math.sin(now/180):0);if(vig>0){const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)/2);g.addColorStop(0,'rgba(255,45,85,0)');g.addColorStop(1,'rgba(255,45,85,'+Math.min(.7,vig)+')');c.fillStyle=g;c.fillRect(0,0,W,H);}
    }
    const aim=e=>{const r=cv.getBoundingClientRect();tgt=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2);};let dn=false;
    cv.addEventListener('pointerdown',e=>{e.preventDefault();dn=true;aim(e);try{cv.setPointerCapture(e.pointerId);}catch(_){}});
    cv.addEventListener('pointermove',e=>{if(dn||e.pointerType==='mouse')aim(e);});
    ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>{dn=false;}));
    upd();api.every(frame,16);api.clock(45,finish,false);
  }});

/* ---------- 16. Tacada Certa ---------- */
const BURACOS=[
  {b:[50,112],o:[50,24],w:[]},
  {b:[22,112],o:[78,22],w:[[0,64,64,6]]},
  {b:[50,116],o:[50,18],w:[[22,66,56,7]]},
  {b:[16,116],o:[84,16],w:[[0,88,66,6],[34,44,66,6]]},
  {b:[82,116],o:[18,20],w:[[46,34,7,70]]},
  {b:[50,116],o:[50,16],w:[[0,72,38,6],[62,72,38,6],[30,40,40,6]]}
];
def({id:'tacada',name:'Tacada Certa',desc:'Puxe, mire e solte: coloque a bolinha no buraco com o menor número de tacadas.',tags:['1 min','Precisão'],
  how:'<b>Puxe o dedo para trás</b> (como um estilingue) e solte para dar a tacada. Quanto mais puxa, mais forte. Bata nas paredes para contornar. Na <b>1ª tacada vale 100</b>, na 2ª 60, na 3ª 40 e assim por diante. Faça o máximo de buracos em 1 minuto.',
  kb:'Setas ← e → miram. Segure a barra de espaço para escolher a força e solte para tacar.',
  better:'high',fmt:pts,label:'pontos em 1 minuto',
  play(A,api){
    const hd=api.hudEl(),cv=h('canvas','cv'),fx=h('div','fbtxt');A.append(hd,api.barEl(),cv,fx);
    const G=canvasOf(cv),FW=100,FH=130,BR=2.6,HR=4.4,PT=[0,100,60,40,25,15,10],P=[];
    let n=0,L=null,ball=null,vel={x:0,y:0},strokes=0,score=0,holes=0,over=false,sunk=false,aim=-Math.PI/2,pow=0,drag=null,charging=false,chT=0,last=performance.now(),sinkT=0;
    let geo={U:1,ox:0,oy:0};
    const upd=()=>hudLeft(hd,'Pontos <span style="color:var(--ink)">'+score+'</span> <span style="color:var(--muted);font-size:.8em">Buraco '+(n)+' · '+strokes+(strokes===1?' tacada':' tacadas')+'</span>');
    function load(){const base=BURACOS[(n)%BURACOS.length],mir=n>=BURACOS.length?Math.random()<.5:false,mx=x=>mir?FW-x:x;n++;
      L={b:[mx(base.b[0]),base.b[1]],o:[mx(base.o[0]),base.o[1]],w:base.w.map(r=>mir?[FW-r[0]-r[2],r[1],r[2],r[3]]:r.slice())};
      ball={x:L.b[0],y:L.b[1]};vel={x:0,y:0};strokes=0;sunk=false;aim=Math.atan2(L.o[1]-L.b[1],L.o[0]-L.b[0]);fx.className='fbtxt';fx.textContent='';upd();}
    const still=()=>Math.hypot(vel.x,vel.y)<.5;
    function shoot(power){if(over||sunk||!still()||power<.06)return;const sp=power*200;vel={x:Math.cos(aim)*sp,y:Math.sin(aim)*sp};strokes++;SND.tone(220+power*200,0,.08,'triangle',.25,120);upd();}
    function collide(){const all=L.w.concat([[-10,-10,FW+20,10],[-10,FH,FW+20,10],[-10,0,10,FH],[FW,0,10,FH]]);
      for(const r of all){const qx=Math.max(r[0],Math.min(ball.x,r[0]+r[2])),qy=Math.max(r[1],Math.min(ball.y,r[1]+r[3])),dx=ball.x-qx,dy=ball.y-qy,d=Math.hypot(dx,dy);
        if(d<BR){let nx,ny;if(d>1e-6){nx=dx/d;ny=dy/d;}else{const cxr=r[0]+r[2]/2,cyr=r[1]+r[3]/2;const ex=(ball.x-cxr)/(r[2]/2),ey=(ball.y-cyr)/(r[3]/2);if(Math.abs(ex)>Math.abs(ey)){nx=Math.sign(ex);ny=0;}else{nx=0;ny=Math.sign(ey);}}
          ball.x+=nx*(BR-d+.01);ball.y+=ny*(BR-d+.01);const vn=vel.x*nx+vel.y*ny;if(vn<0){vel.x-=1.78*vn*nx;vel.y-=1.78*vn*ny;if(-vn>15)SND.tone(180,0,.04,'square',.06);}}}}
    function finish(){if(over)return;over=true;fx.className='fbtxt';fx.textContent='Fim do tempo!';
      api.after(()=>api.end(score,holes+(holes===1?' buraco feito':' buracos feitos')),900);}
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;
      const U=Math.min(W/FW,H/FH),ox=(W-FW*U)/2,oy=(H-FH*U)/2;geo={U,ox,oy};
      if(!over&&!sunk){const sp=Math.hypot(vel.x,vel.y);
        if(sp>0){const steps=Math.max(1,Math.ceil(sp*dt/(BR*.6)));for(let i=0;i<steps;i++){ball.x+=vel.x*dt/steps;ball.y+=vel.y*dt/steps;collide();
            const hd2=Math.hypot(ball.x-L.o[0],ball.y-L.o[1]),s2=Math.hypot(vel.x,vel.y);
            if(hd2<HR&&s2<130){sunk=true;holes++;const pts=PT[Math.min(strokes,PT.length-1)];score+=pts;feedback('ok',true);burst(P,L.o[0],L.o[1],22,['#ffc933','#fff'],45);
              popTxt(P,L.o[0],L.o[1]-8,'+'+pts,'#ffc933');fx.className='fbtxt ok';fx.textContent=strokes===1?'De primeira!':strokes===2?'Em 2 tacadas!':'Em '+strokes+' tacadas';upd();sinkT=0;break;}
            else if(hd2<HR+1.5&&s2>=130){vel.x+=(L.o[0]-ball.x)*.6;vel.y+=(L.o[1]-ball.y)*.6;}}
          const ns=Math.max(0,sp-(sp*1.25+9)*dt);if(!sunk){if(ns<.5){vel={x:0,y:0};if(strokes>=6){fx.className='fbtxt bad';fx.textContent='Próximo buraco';sunk=true;sinkT=0;}}else{vel.x*=ns/sp;vel.y*=ns/sp;}}}}
      if(sunk&&!over){sinkT+=dt;if(sinkT>1)load();}
      if(keys.l&&still())aim-=1.9*dt;if(keys.r&&still())aim+=1.9*dt;
      if(charging){chT+=dt;pow=1-Math.abs(1-(chT*1.1)%2);}
      /* desenho */
      c.clearRect(0,0,W,H);c.save();c.translate(ox,oy);
      c.fillStyle='#0f6b45';rr(c,0,0,FW*U,FH*U,3*U);c.fill();c.save();rr(c,0,0,FW*U,FH*U,3*U);c.clip();
      c.fillStyle='rgba(255,255,255,.04)';for(let y=0;y<FH;y+=20)c.fillRect(0,y*U,FW*U,10*U);c.restore();
      c.strokeStyle='#ffc933';c.lineWidth=1.6*U;rr(c,0,0,FW*U,FH*U,3*U);c.stroke();
      for(const r of L.w){c.fillStyle='#181311';rr(c,r[0]*U,r[1]*U,r[2]*U,r[3]*U,1.2*U);c.fill();c.strokeStyle='rgba(255,201,51,.8)';c.lineWidth=.6*U;c.stroke();}
      const [hx,hy]=L.o;c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(hx*U,(hy+.6)*U,(HR+.8)*U,0,6.283);c.fill();
      c.fillStyle='#061a12';c.beginPath();c.arc(hx*U,hy*U,HR*U,0,6.283);c.fill();
      c.strokeStyle='#fff';c.lineWidth=.6*U;c.beginPath();c.moveTo(hx*U,hy*U);c.lineTo(hx*U,(hy-14)*U);c.stroke();
      c.fillStyle='#ffc933';c.beginPath();c.moveTo(hx*U,(hy-14)*U);c.lineTo((hx+8)*U,(hy-11.5)*U);c.lineTo(hx*U,(hy-9)*U);c.closePath();c.fill();
      if(!over&&!sunk&&still()){const len=8+pow*34;c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.8*U;c.setLineDash([1.6*U,1.8*U]);c.beginPath();c.moveTo(ball.x*U,ball.y*U);
        c.lineTo((ball.x+Math.cos(aim)*len)*U,(ball.y+Math.sin(aim)*len)*U);c.stroke();c.setLineDash([]);
        if(pow>0){c.fillStyle=pow>.8?'#ff5a5f':'#ffc933';c.beginPath();c.arc((ball.x+Math.cos(aim)*len)*U,(ball.y+Math.sin(aim)*len)*U,1.3*U,0,6.283);c.fill();}}
      if(!(sunk&&holes&&Math.hypot(ball.x-hx,ball.y-hy)<HR)){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.arc((ball.x+.5)*U,(ball.y+.8)*U,BR*U,0,6.283);c.fill();
        c.fillStyle='#fff';c.beginPath();c.arc(ball.x*U,ball.y*U,BR*U,0,6.283);c.fill();}
      drawParts(c,P,U,dt);c.restore();
      if(pow>0&&!sunk){c.fillStyle='rgba(24,19,17,.75)';c.fillRect(ox+4*U,oy+FH*U-7*U,30*U,3*U);c.fillStyle=pow>.8?'#ff5a5f':'#ffc933';c.fillRect(ox+4*U,oy+FH*U-7*U,30*U*pow,3*U);}}
    const toF=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left-geo.ox)/geo.U,y:(e.clientY-r.top-geo.oy)/geo.U};};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();if(over||sunk||!still())return;drag=toF(e);pow=0;try{cv.setPointerCapture(e.pointerId);}catch(_){}});
    cv.addEventListener('pointermove',e=>{if(!drag)return;const p=toF(e),dx=drag.x-p.x,dy=drag.y-p.y,d=Math.hypot(dx,dy);if(d>2){aim=Math.atan2(dy,dx);pow=Math.min(1,(d-2)/38);}else pow=0;});
    const rel=()=>{if(!drag)return;drag=null;const pw=pow;pow=0;shoot(pw);};
    cv.addEventListener('pointerup',rel);cv.addEventListener('pointercancel',()=>{drag=null;pow=0;});
    const keys=hold(cv,{down:m=>{if(m==='sp'&&!over&&!sunk&&still()){charging=true;chT=0;pow=0;}},up:m=>{if(m==='sp'&&charging){charging=false;const pw=pow;pow=0;shoot(pw);}}});
    load();api.every(frame,16);api.clock(60,finish,false);
  }});

/* ---------- 17. Abre e Fecha ---------- */
def({id:'abre',name:'Abre e Fecha',desc:'Dois quadrados, um só comando: segure para abrir, solte para fechar e passe pelos vãos.',tags:['45 s','Reflexo','Coordenação'],
  how:'Os dois quadrados andam juntos. <b>Segure o dedo na tela</b> para eles se <b>afastarem</b>; <b>solte</b> para se <b>juntarem</b> no meio. Bloco no meio: abra. Blocos nas pontas: feche. Cada barreira vencida vale <b>1 ponto</b>. São <b>3 vidas</b> e 45 segundos.',
  kb:'Segure a barra de espaço (ou qualquer seta) para abrir.',
  better:'high',fmt:pts,label:'pontos em 45 segundos',
  play(A,api){
    const hd=api.hudEl(),cv=h('canvas','cv'),fx=h('div','fbtxt');A.append(hd,api.barEl(),cv,fx);
    const G=canvasOf(cv),P=[],SZ=8,OH=7;let Hu=125,s=8,down=false,obs=[],score=0,lives=3,over=false,inv=0,last=performance.now();const t0=last;
    const keys=hold(cv);const upd=()=>hudLeft(hd,vidasHud(score,lives));
    function spawn(el){const meio=Math.random()<.5;obs.push(meio?{y:-OH,t:'m',w:rnd(Math.max(22,34-Math.floor(el/4)),44)}:{y:-OH,t:'f',g:rnd(15,Math.max(17,22-Math.floor(el/10)))});}
    function hurt(o){if(inv>0||over)return;o.hit=true;lives--;inv=1.1;feedback('bad',true);burst(P,50,Hu-16,18,['#ff5a5f','#fff','#4da3ff'],55);fx.className='fbtxt bad';fx.textContent=o.t==='m'?'Era para abrir!':'Era para fechar!';upd();if(lives<=0)finish();}
    function finish(){if(over)return;over=true;if(lives>0){fx.className='fbtxt ok';fx.textContent='Fim do tempo!';}
      api.after(()=>api.end(score,score+(score===1?' barreira vencida':' barreiras vencidas')),1000);}
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;const U=W/100;Hu=H/U;
      const el=(now-t0)/1000,v=over?0:Math.min(82,34+el*1.1),gap=Math.max(32,46-el*.33),by=Hu-16,open=down||keys.sp||keys.l||keys.r||keys.u||keys.d;
      const tgt=open?32:8;s+=(tgt-s)*Math.min(1,dt*16);
      if(!over){obs.forEach(o=>o.y+=v*dt);if(!obs.length||obs[obs.length-1].y>gap)spawn(el);
        const L=[50-s-SZ/2,50-s+SZ/2],R=[50+s-SZ/2,50+s+SZ/2];
        for(const o of obs){if(o.hit||o.passed)continue;
          if(o.y+OH>by-SZ/2+.8&&o.y<by+SZ/2-.8){const bl=o.t==='m'?[[50-o.w/2,50+o.w/2]]:[[0,50-o.g],[50+o.g,100]];
            if(bl.some(b=>(L[1]>b[0]+.6&&L[0]<b[1]-.6)||(R[1]>b[0]+.6&&R[0]<b[1]-.6)))hurt(o);}
          if(o.y>by+SZ/2&&!o.hit){o.passed=true;score++;upd();SND.tone(700+Math.min(score,20)*25,0,.06,'triangle',.18);}}
        obs=obs.filter(o=>o.y<Hu+OH);inv=Math.max(0,inv-dt);}
      c.clearRect(0,0,W,H);
      c.strokeStyle='rgba(255,201,51,.35)';c.lineWidth=1.4;c.setLineDash([6,8]);c.lineDashOffset=-(now/14)%14;c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,H);c.stroke();c.setLineDash([]);
      for(const o of obs){c.globalAlpha=o.hit?.3:o.passed?.5:1;c.fillStyle='#ff5a5f';
        if(o.t==='m'){rr(c,(50-o.w/2)*U,o.y*U,o.w*U,OH*U,1.6*U);c.fill();}
        else{rr(c,-4*U,o.y*U,(54-o.g)*U,OH*U,1.6*U);c.fill();rr(c,(50+o.g)*U,o.y*U,(54-o.g)*U,OH*U,1.6*U);c.fill();}}
      c.globalAlpha=1;
      if(!(over&&lives<=0)&&!(inv>0&&Math.floor(now/90)%2)){c.shadowColor='#4da3ff';c.shadowBlur=16;c.fillStyle='#4da3ff';
        [50-s,50+s].forEach(x=>{rr(c,(x-SZ/2)*U,(by-SZ/2)*U,SZ*U,SZ*U,1.6*U);c.fill();});c.shadowBlur=0;
        c.strokeStyle='rgba(77,163,255,.45)';c.lineWidth=1.2*U;c.beginPath();c.moveTo((50-s+SZ/2+1)*U,by*U);c.lineTo((50+s-SZ/2-1)*U,by*U);c.stroke();}
      drawParts(c,P,U,dt);}
    cv.addEventListener('pointerdown',e=>{e.preventDefault();down=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}});
    ['pointerup','pointercancel','lostpointercapture'].forEach(t=>cv.addEventListener(t,()=>{down=false;}));
    upd();api.every(frame,16);api.clock(45,finish,false);
  }});

/* ---------- Sobe e Desce (30/11): tabuleiro de 30 casas, escada só sobe com pergunta certa, cobra desce. Solo contra o tempo ou 2 jogadores ---------- */
(function(){
if(AMD.GAMES&&AMD.GAMES.sobe)return;
const sdCss=`
.sdmode{display:inline-flex;gap:6px;margin:12px auto 0;padding:5px;border-radius:999px;background:var(--card);border:2px solid var(--line)}
.sdmode button{border:0;border-radius:999px;padding:.55em 1.1em;font-weight:900;font-size:clamp(.95rem,2.6vw,1.15rem);cursor:pointer;background:transparent;color:var(--muted)}
.sdmode button.on{background:var(--signal);color:var(--paper-ink)}
#arena:has(.sdmode[data-m="2"]) .rank{display:none}
.sdhud{width:min(100%,460px)}
.sdboard{--sdh:min(46svh,520px);position:relative;width:min(100%,calc(var(--sdh)*.8333));min-width:220px;aspect-ratio:5/6;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(6,1fr);
  border-radius:16px;overflow:hidden;border:3px solid var(--line);background:var(--card);touch-action:manipulation}
.sdcell{position:relative;background:var(--card);border:1px solid var(--line);display:flex;align-items:flex-start;justify-content:flex-start;padding:3px 5px;
  font-weight:900;font-size:clamp(.7rem,2.6vw,.95rem);color:var(--muted);font-variant-numeric:tabular-nums}
.sdcell.alt{background:var(--card-hi)}
.sdcell.up{box-shadow:inset 0 0 0 3px rgba(61,220,132,.55)}
.sdcell.dn{box-shadow:inset 0 0 0 3px rgba(255,90,95,.45)}
.sdcell.fim{background:var(--signal);color:var(--paper-ink)}
.sdcell.fim::after{content:"🏁";position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(1.2rem,6vw,2rem)}
.sdsvg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sdpawn{position:absolute;width:11%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);transition:left .2s ease,top .2s ease;
  border:3px solid var(--paper-ink);box-shadow:0 3px 8px rgba(0,0,0,.45);display:grid;place-items:center;font-weight:900;font-size:clamp(.7rem,2.6vw,1rem);color:#181311;z-index:2}
.sdpawn.p1{background:#ffc933}.sdpawn.p2{background:#4da3ff}
.sdpawn.slow{transition:left .7s ease-in-out,top .7s ease-in-out}
.sdpawn.turn{animation:sdpulse 1s ease-in-out infinite}
@keyframes sdpulse{50%{box-shadow:0 0 0 6px rgba(255,201,51,.45),0 3px 8px rgba(0,0,0,.45)}}
.sdpawn.p2.turn{animation-name:sdpulse2}
@keyframes sdpulse2{50%{box-shadow:0 0 0 6px rgba(77,163,255,.5),0 3px 8px rgba(0,0,0,.45)}}
.sdbar{display:flex;align-items:center;justify-content:center;gap:14px;width:min(100%,460px)}
.sddie{width:clamp(54px,9svh,88px);aspect-ratio:1;border:0;border-radius:18px;background:var(--paper);box-shadow:0 5px 0 rgba(0,0,0,.28),inset 0 0 0 2px var(--line);cursor:pointer;padding:8px;flex:none}
.sddie svg{width:100%;height:100%;display:block}
.sddie.roll{animation:sdroll .45s ease-in-out}
@keyframes sdroll{0%{transform:rotate(0) scale(1)}50%{transform:rotate(200deg) scale(.85)}100%{transform:rotate(360deg) scale(1)}}
.sddie:disabled{opacity:.45;cursor:default}
.sdmsg{min-height:2.6em;font-weight:900;font-size:clamp(1rem,3.2vw,1.35rem);line-height:1.25;text-align:left;max-width:22ch}
.sdmsg.ok{color:var(--ok)}.sdmsg.bad{color:var(--bad)}
.sdmsg small{display:block;font-weight:700;font-size:.78em;color:var(--muted)}
.sdq{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(0,0,0,.55)}
.sdq>div{width:100%;max-width:520px;background:var(--bg);border:3px solid var(--ok);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.sdq .sdqt{font-weight:900;font-size:clamp(1.1rem,4vw,1.6rem);line-height:1.2;color:var(--ink)}
.sdq .sdqe{font-weight:900;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ok)}
.sdq .choices{grid-template-columns:1fr;width:100%;gap:8px}
.sdq .choices button{padding:clamp(10px,2.2svh,16px) 10px;background:var(--paper);font-size:clamp(1rem,3.6vw,1.35rem)}
.sdq .choices button.right{background:var(--ok)}.sdq .choices button.wrong{background:var(--bad);color:#fff}
.sdq .bar{width:100%}
.sdwrap{position:relative;display:flex;flex-direction:column;align-items:center;gap:clamp(8px,1.4svh,14px);width:100%}
@media (orientation:portrait) and (max-width:700px){.sdboard{--sdh:52svh}}
@media (orientation:landscape){.sdboard{--sdh:41svh}.sdhud{font-size:clamp(1rem,2.6svh,1.4rem)}}
`;
const st=document.createElement('style');st.textContent=sdCss;document.head.append(st);

ICON.sobe=`<svg viewBox="0 0 32 32"><g ${S}><path d="M8 28V6M16 28V6M8 11h8M8 17h8M8 23h8"/></g><path d="M27 5c-5 3 3 7-2 11s2 7-3 11" stroke="#ff5a5f" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="27" cy="5" r="2.4" fill="#ff5a5f"/></svg>`;

const FIM=30,LAD={4:17,9:19,15:26,21:30},SNK={13:3,20:10,28:18,29:22};
/* perguntas rápidas do dia a dia: a primeira resposta é a certa (embaralha na hora) */
const QS=[
['Quantos dias tem uma semana?','7','5','10'],
['Quantos minutos tem uma hora?','60','100','30'],
['Quantas horas tem um dia?','24','12','48'],
['Quantos meses tem um ano?','12','10','14'],
['Qual é a capital do Brasil?','Brasília','Rio de Janeiro','São Paulo'],
['Qual é o maior país da América do Sul?','Brasil','Argentina','Peru'],
['Qual planeta nós habitamos?','Terra','Marte','Júpiter'],
['De que cor fica o céu num dia limpo?','Azul','Verde','Vermelho'],
['Quanto é 7 × 8?','56','54','64'],
['Quanto é 15 + 27?','42','32','52'],
['Quanto é metade de 50?','25','20','30'],
['Quanto é 100 − 37?','63','73','67'],
['Quanto é 9 × 9?','81','72','99'],
['Quantas rodas tem um carro comum?','4','3','6'],
['Quantos lados tem um triângulo?','3','4','5'],
['Quantos lados tem um quadrado?','4','3','6'],
['Qual animal é conhecido como o rei da selva?','Leão','Elefante','Girafa'],
['Qual é o maior oceano do mundo?','Pacífico','Atlântico','Índico'],
['A água ferve a quantos graus (ao nível do mar)?','100 °C','50 °C','200 °C'],
['A água congela a quantos graus?','0 °C','10 °C','−20 °C'],
['Qual fruta é amarela e comprida?','Banana','Uva','Morango'],
['Qual é o mês do Natal?','Dezembro','Novembro','Janeiro'],
['Quantas cores tem o arco-íris?','7','5','9'],
['Qual destes é um mamífero?','Baleia','Tubarão','Polvo'],
['Quantos jogadores um time de futebol tem em campo?','11','9','12'],
['Qual é o satélite natural da Terra?','Lua','Sol','Marte'],
['Em que direção o Sol nasce?','Leste','Oeste','Norte'],
['Quantos centavos tem 1 real?','100','10','1.000'],
['Quantos metros tem 1 quilômetro?','1.000','100','10.000'],
['Quantos gramas tem 1 quilo?','1.000','100','500'],
['Quantos segundos tem 1 minuto?','60','100','30'],
['Qual sinal manda o carro parar?','Vermelho','Verde','Azul'],
['Qual é o feminino de "rei"?','Rainha','Princesa','Duquesa'],
['Qual é o contrário de "quente"?','Frio','Morno','Alto'],
['Quantas patas tem uma aranha?','8','6','10'],
['Quantas patas tem um inseto?','6','8','4'],
['Qual destes é um legume?','Cenoura','Maçã','Uva'],
['Em que estação do ano faz mais frio?','Inverno','Verão','Primavera'],
['Quanto é o dobro de 35?','70','65','75'],
['Quanto é 12 × 3?','36','33','42'],
['Quanto é 1/4 de 100?','25','40','20'],
['Quantos dias tem fevereiro num ano comum?','28','30','31'],
['Quantos anos tem uma década?','10','100','5'],
['Quantos anos tem um século?','100','10','1.000'],
['Qual instrumento mede a temperatura?','Termômetro','Balança','Régua'],
['Qual órgão bombeia o sangue no corpo?','Coração','Pulmão','Fígado'],
['Qual destes é um meio de transporte aquático?','Barco','Trem','Ônibus'],
['Quanto é 250 + 250?','500','450','550'],
['Qual cor se forma misturando azul e amarelo?','Verde','Roxo','Laranja'],
['Qual cor se forma misturando vermelho e branco?','Rosa','Marrom','Cinza'],
['Quantos zeros tem o número mil?','3','2','4'],
['Qual é o plural de "pão"?','Pães','Pãos','Pões'],
['Qual animal dá leite que tomamos no café?','Vaca','Galinha','Cavalo'],
['Qual destes ajuda a economizar água em casa?','Fechar a torneira','Lavar a calçada','Banho longo'],
['Se uma compra custa R$ 8 e você paga com R$ 10, qual é o troco?','R$ 2','R$ 3','R$ 18'],
['Quantas unidades tem uma dúzia?','12','10','6'],
['Quantas unidades tem meia dúzia?','6','5','8'],
['O que usamos para medir o comprimento de uma parede?','Trena','Termômetro','Relógio'],
['Qual é o maior: 0,5 ou 0,25?','0,5','0,25','São iguais'],
['Quanto é 10% de 200?','20','10','2']
];
const face=n=>{const P={1:[[50,50]],2:[[28,28],[72,72]],3:[[26,26],[50,50],[74,74]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[26,26],[74,26],[50,50],[26,74],[74,74]],6:[[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]]}[n];
  return '<svg viewBox="0 0 100 100">'+P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="9.5" fill="#181311"/>`).join('')+'</svg>';};
const xy=n=>{const r=Math.floor((n-1)/5);let c=(n-1)%5;if(r%2)c=4-c;return[c*10+5,(5-r)*10+5];};
function boardSvg(){let s='<svg class="sdsvg" viewBox="0 0 50 60" preserveAspectRatio="none">';
  for(const a in LAD){const [x1,y1]=xy(+a),[x2,y2]=xy(LAD[a]);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),nx=-dy/L*1.7,ny=dx/L*1.7;
    s+=`<g stroke="#3ddc84" stroke-width=".85" stroke-linecap="round" opacity=".92"><line x1="${x1+nx}" y1="${y1+ny}" x2="${x2+nx}" y2="${y2+ny}"/><line x1="${x1-nx}" y1="${y1-ny}" x2="${x2-nx}" y2="${y2-ny}"/>`;
    const k=Math.max(3,Math.round(L/3.2));for(let i=1;i<k;i++){const t=i/k,cx=x1+dx*t,cy=y1+dy*t;s+=`<line x1="${cx+nx}" y1="${cy+ny}" x2="${cx-nx}" y2="${cy-ny}"/>`;}s+='</g>';}
  for(const a in SNK){const [x1,y1]=xy(+a),[x2,y2]=xy(SNK[a]);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;let d='';
    for(let i=0;i<=40;i++){const t=i/40,w=Math.sin(t*Math.PI*Math.max(2,L/7))*1.9*(1-t*.35),px=x1+dx*t+nx*w,py=y1+dy*t+ny*w;d+=(i?'L':'M')+px.toFixed(2)+' '+py.toFixed(2);}
    s+=`<path d="${d}" stroke="#7a1d20" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/><path d="${d}" stroke="#ff5a5f" stroke-width="1.8" fill="none" stroke-linecap="round"/>`+
      `<circle cx="${x1}" cy="${y1}" r="2.2" fill="#ff5a5f"/><circle cx="${x1-.75}" cy="${y1-.5}" r=".5" fill="#fff"/><circle cx="${x1+.75}" cy="${y1-.5}" r=".5" fill="#fff"/>`;}
  return s+'</svg>';}

let mode=1,playing=false;try{if(localStorage.getItem('amd-sobe-modo')==='2')mode=2;}catch(e){}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.sdmode button');if(!b)return;mode=+b.dataset.m;try{localStorage.setItem('amd-sobe-modo',String(mode));}catch(_){}
  const w=b.parentNode;w.dataset.m=mode;w.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));SND.tick();});
const fmtT=s=>{s=Math.round(s);return s<60?s+' segundos':Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' minutos';};

def({id:'sobe',name:'Sobe e Desce',added:'2026-11-30',desc:'Jogue o dado e corra até a casa 30. Na escada, acerte a pergunta para subir. Na cobra, desce!',tags:['1 ou 2 jogadores','1 a 2 min','Sorte','Conhecimento'],
  get how(){playing=false;return 'Toque no <b>dado</b> para andar. Parou no pé de uma <b style="display:inline;color:var(--ok)">escada</b>? Responda a pergunta: acertou, <b style="display:inline">sobe</b>. Parou na cabeça de uma <b style="display:inline;color:var(--bad)">cobra</b>, desce. Quem chegar na <b style="display:inline">casa 30</b> vence.'+
    `<span style="display:block"><span class="sdmode" data-m="${mode}"><button data-m="1" class="${mode===1?'on':''}">1 jogador · contra o tempo</button><button data-m="2" class="${mode===2?'on':''}">2 jogadores</button></span></span>`;},
  kb:'barra de espaço joga o dado. Na pergunta, teclas 1, 2 e 3 (ou setas e espaço).',
  better:'low',exact:true,
  get norec(){return playing&&mode===2;},
  get again(){return mode===2?'Revanche':'Repetir desafio';},
  get label(){return mode===2&&playing?'partida de 2 jogadores':'tempo até a casa 30';},
  fmt:s=>typeof s==='number'?fmtT(s):s,
  play(A,api){
    playing=true;const two=mode===2;
    const wrap=h('div','sdwrap'),hud=api.hudEl();hud.classList.add('sdhud');
    const board=h('div','sdboard');
    for(let row=5;row>=0;row--)for(let col=0;col<5;col++){const n=row*5+(row%2?4-col:col)+1;
      const c=h('div','sdcell'+((row+col)%2?' alt':'')+(LAD[n]?' up':'')+(SNK[n]?' dn':'')+(n===FIM?' fim':''),n===FIM?'':String(n));board.append(c);}
    board.insertAdjacentHTML('beforeend',boardSvg());
    const pw=(two?[0,1]:[0]).map(i=>{const p=h('div','sdpawn p'+(i+1),two?String(i+1):'');board.append(p);return p;});
    const bar=h('div','sdbar'),die=h('button','sddie',face(1)),msg=h('div','sdmsg');die.setAttribute('aria-label','Jogar o dado');bar.append(die,msg);
    wrap.append(hud,board,bar);A.append(wrap);
    const pos=two?[1,1]:[1],stat={lad:0,ok:0,q:0,snk:0,jog:0};let turn=0,state='roll',qs=shuffle(QS.slice()),t0=performance.now();
    const who=i=>two?(i?P2:P1):'Você';
    const place=(i,slow)=>{const [x,y]=xy(Math.min(FIM,pos[i]));let ox=0,oy=0;if(two&&pos[0]===pos[1]){ox=i?2.2:-2.2;oy=i?1.4:-1.4;}
      pw[i].classList.toggle('slow',!!slow);pw[i].style.left=((x+ox)/50*100)+'%';pw[i].style.top=((y+oy)/60*100)+'%';};
    const placeAll=()=>pw.forEach((_,i)=>place(i));
    const say=(t,cls,sub)=>{msg.className='sdmsg'+(cls?' '+cls:'');msg.innerHTML=t+(sub?'<small>'+sub+'</small>':'');};
    const hudUp=()=>{if(two)api.hud('<span style="color:#e6a800">J1 · casa '+pos[0]+'</span>','<span style="color:#3b8fe8">J2 · casa '+pos[1]+'</span>');
      else api.hud('Casa <span style="color:var(--ink)">'+pos[0]+'</span>/30','<span>'+Math.floor((performance.now()-t0)/1000)+' s</span>');};
    const ready=()=>{state='roll';die.disabled=false;pw.forEach((p,i)=>p.classList.toggle('turn',two&&i===turn));
      say(two?'Vez do '+who(turn):'Toque no dado','',two?'Toque no dado':'');hudUp();die.focus();};
    function roll(){if(state!=='roll')return;state='busy';die.disabled=true;stat.jog++;const v=rnd(1,6);let k=0;die.classList.remove('roll');void die.offsetWidth;die.classList.add('roll');
      const iv=api.every(()=>{k++;die.innerHTML=face(k<6?rnd(1,6):v);SND.tone(500+k*60,0,.03,'square',.05);if(k>=6){clearInterval(iv);say(who(turn)+' tirou '+v);api.after(()=>walk(v),250);}},70);}
    function walk(v){const i=turn;let left=v;
      const step=()=>{if(left<=0||pos[i]>=FIM)return land(i);pos[i]++;left--;place(i);SND.tick();hudUp();api.after(step,210);};step();}
    function land(i){if(pos[i]>=FIM){pos[i]=FIM;place(i);return win(i);}
      if(LAD[pos[i]])return ask(i);
      if(SNK[pos[i]]){stat.snk++;feedback('bad',true);const de=pos[i];pos[i]=SNK[de];say('Eita, cobra! Desce da '+de+' para a '+pos[i]+'.','bad');place(i,true);hudUp();return api.after(endTurn,1100);}
      endTurn();}
    function endTurn(){placeAll();if(two)turn=1-turn;api.after(ready,two?450:150);}
    function ask(i){state='q';stat.q++;if(!qs.length)qs=shuffle(QS.slice());const q=qs.pop(),right=q[1],opts=shuffle(q.slice(1));
      const ov=h('div','sdq'),box=h('div',''),qb=h('div','bar','<i></i>'),ch=h('div','choices');
      box.append(h('div','sdqe','Escada! Acerte para subir até a casa '+LAD[pos[i]]),h('div','sdqt',q[0]),qb,ch);ov.append(box);wrap.append(ov);
      let open=true;const T=10,ts=performance.now();
      const B=opts.map(o=>{const b=h('button','',o);b.addEventListener('pointerdown',e=>{e.preventDefault();pick(o,b);});ch.append(b);return b;});
      const tk=api.every(()=>{if(!open)return;const l=Math.max(0,T-(performance.now()-ts)/1000);qb.firstChild.style.transform='scaleX('+(l/T)+')';if(!two)hudUp();if(l<=0)pick(null,null);},100);
      keys(ch,e=>{const n=+e.key;if(n>=1&&n<=3){pick(opts[n-1],B[n-1]);return true;}return false;});
      function pick(o,b){if(!open)return;open=false;clearInterval(tk);const ok=o===right;B.forEach(x=>{if(x.textContent===right)x.classList.add('right');else if(x===b)x.classList.add('wrong');});
        api.after(()=>{ov.remove();
          if(ok){stat.ok++;stat.lad++;feedback('ok',true);const de=pos[i];pos[i]=LAD[de];say('Acertou! Sobe da '+de+' para a '+pos[i]+'.','ok');place(i,true);hudUp();api.after(endTurn,1100);}
          else{feedback('bad',true);say(o==null?'Acabou o tempo. Fica na '+pos[i]+'.':'Errou! Fica na '+pos[i]+'.','bad','A resposta era: '+right);api.after(endTurn,1500);}},ok?700:1300);}}
    function win(i){state='end';die.disabled=true;feedback('ok',true);pw.forEach(p=>p.classList.remove('turn'));say((two?who(i)+' chegou':'Chegou')+' na casa 30!','ok');
      const sec=(performance.now()-t0)/1000;
      const det=(two?'<b>'+who(i)+' venceu!</b> ':'')+stat.jog+(stat.jog===1?' jogada':' tentativas')+' · '+stat.ok+' de '+stat.q+(stat.q===1?' pergunta certa':' perguntas certas')+' · '+stat.snk+(stat.snk===1?' cobra':' cobras');
      api.after(()=>api.end(two?'🏆':Math.round(sec*10)/10,det),1000);}
    die.addEventListener('click',roll);api.space(roll);
    if(!two)api.every(()=>{if(state==='roll'||state==='busy')hudUp();},250);
    placeAll();ready();
  }});
if(!QUICK.includes('sobe'))QUICK.push('sobe');
})();

/* ---------- Encaixa Já (30/11): caixas do estoque caem e se encaixam; linha completa some e vale pontos. 90 s, criação própria ---------- */
(function(){
if(AMD.GAMES&&AMD.GAMES.encaixa)return;
const ejCss=`
.cv.ej{--cvh:min(60svh,640px);width:min(100%,calc(var(--cvh)*.74));cursor:pointer;background:transparent}
.pad4.ej button{height:clamp(48px,7.5svh,72px)}
.pad4.ej button b{font-weight:900;font-size:clamp(.8rem,2.6vw,1rem);color:var(--signal)}
.pad4.ej button:active b,.pad4.ej button.on b{color:var(--paper-ink)}
@media (min-width:1200px) and (min-height:800px){.cv.ej{--cvh:64svh}.pad4.ej{width:min(100%,56svh)}.pad4.ej button{height:7.5svh}}
@media (orientation:portrait) and (max-width:700px) and (min-height:600px){.cv.ej{--cvh:60svh}.pad4.ej{width:100%}.pad4.ej button{height:clamp(44px,6.4svh,60px)}}
@media (max-height:520px) and (orientation:landscape){.cv.ej{--cvh:74svh}.pad4.ej button{height:44px}}`;
const ejSt=document.createElement('style');ejSt.textContent=ejCss;document.head.append(ejSt);
ICON.encaixa=`<svg viewBox="0 0 32 32"><rect x="4" y="20" width="8" height="8" rx="1.6" fill="#fb6a03"/><rect x="12" y="20" width="8" height="8" rx="1.6" fill="#fa1652"/><rect x="20" y="20" width="8" height="8" rx="1.6" fill="#7a2cf0"/><rect x="20" y="12" width="8" height="8" rx="1.6" fill="#7a2cf0"/><g stroke="#ffc933" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="8" height="8" rx="1.6"/><rect x="14" y="4" width="8" height="8" rx="1.6"/><path d="M14 13v4M11 15l3 3 3-3"/></g></svg>`;
/* peças próprias: 2 de 3 caixas e 5 de 4 caixas, cores da EITAH Live Games */
const PEC=[
  {c:'#fb6a03',m:[[0,1],[1,1],[2,1]]},              // reta de 3
  {c:'#fa1652',m:[[0,0],[0,1],[1,1]]},              // cantinho de 3
  {c:'#ffc933',m:[[0,0],[1,0],[0,1],[1,1]]},        // quadrado
  {c:'#7a2cf0',m:[[0,1],[1,1],[2,1],[1,0]]},        // T
  {c:'#4da3ff',m:[[0,1],[1,1],[2,1],[2,0]]},        // L
  {c:'#3ddc84',m:[[1,0],[2,0],[0,1],[1,1]]},        // degrau
  {c:'#22c7e0',m:[[0,1],[1,1],[2,1],[3,1]]}];       // reta de 4
const NC=10,NR=17,SIDE=3.6,PTS=[0,100,300,500,800];
/* sorteio próprio (semente tirada uma vez), assim o desafio tem a mesma sequência de peças para todos */
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'rgb('+f(r)+','+f(g)+','+f(b)+')';}
/* uma caixa de papelão colorida com fita */
function caixa(c,x,y,s,col,a){c.globalAlpha=a==null?1:a;const r=s*.16;
  c.fillStyle=shade(col,-.28);rr(c,x+s*.04,y+s*.04,s*.92,s*.92,r);c.fill();
  c.fillStyle=col;rr(c,x+s*.04,y+s*.04,s*.92,s*.82,r);c.fill();
  c.fillStyle=shade(col,.35);c.fillRect(x+s*.42,y+s*.06,s*.16,s*.78);
  c.fillStyle='rgba(255,255,255,.28)';rr(c,x+s*.12,y+s*.1,s*.22,s*.1,s*.05);c.fill();c.globalAlpha=1;}
const css=(el,v)=>getComputedStyle(el).getPropertyValue(v).trim();

def({id:'encaixa',name:'Encaixa Já',added:'2026-11-30',desc:'As caixas do estoque vão caindo: gire, encaixe e complete linhas para limpar a prateleira.',tags:['90 s','Raciocínio','Agilidade'],
  how:'<b>Arraste</b> para os lados para mover, <b>toque</b> para girar e <b>deslize para baixo</b> para derrubar. Linha completa some e vale pontos: 1 linha <b>100</b>, 2 juntas <b>300</b>, 3 <b>500</b>, 4 <b>800</b>. São 90 segundos. Pilha no topo encerra.',
  kb:'Setas ← e → movem, ↑ gira, ↓ desce mais rápido e a barra de espaço derruba.',
  better:'high',fmt:pts,label:'pontos em 90 segundos',
  play(A,api){
    const hd=api.hudEl(),cv=h('canvas','cv ej'),pad=h('div','pad4 ej');A.append(hd,api.barEl(),cv,pad);
    const G=canvasOf(cv),P=[],rand=mulberry(Math.floor(Math.random()*4294967296));
    const B=[...Array(NR)].map(()=>Array(NC).fill(null));
    let bag=[],cur=null,nxt=null,score=0,lines=0,best=0,pieces=0,over=false,fall=0,lock=0,lockN=0,clearing=null,flash='',flashT=0,last=performance.now(),bgC='',lnC='',colT=0;const t0=last;
    const upd=()=>hudLeft(hd,'Pontos <span style="color:var(--ink)">'+score+'</span> · Linhas <span style="color:var(--ink)">'+lines+'</span>');
    const draw1=()=>{if(!bag.length){bag=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=Math.floor(rand()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}}return bag.pop();};
    const cellsOf=p=>p.m.map(([x,y])=>[p.x+x,p.y+y]);
    const fits=(m,px,py)=>m.every(([x,y])=>{const X=px+x,Y=py+y;return X>=0&&X<NC&&Y<NR&&(Y<0||!B[Y][X]);});
    function spawn(){const k=nxt==null?draw1():nxt;nxt=draw1();const d=PEC[k],w=Math.max(...d.m.map(q=>q[0]))+1;
      cur={k,c:d.c,m:d.m.map(q=>q.slice()),x:Math.floor((NC-w)/2),y:-1};lock=0;lockN=0;fall=0;
      if(!fits(cur.m,cur.x,cur.y)){cur.y--;if(!fits(cur.m,cur.x,cur.y)){cur=null;finish(true);}}}
    function move(dx){if(!cur||clearing||over)return false;if(fits(cur.m,cur.x+dx,cur.y)){cur.x+=dx;SND.tick();if(lock>0&&lockN<12){lock=0;lockN++;}return true;}return false;}
    function rot(){if(!cur||clearing||over||cur.k===2)return;
      const w=Math.max(...cur.m.map(q=>Math.max(q[0],q[1])))+0;const m=cur.m.map(([x,y])=>[w-y,x]);
      const mx=Math.min(...m.map(q=>q[0])),my=Math.min(...m.map(q=>q[1])),ox=Math.min(...cur.m.map(q=>q[0])),oy=Math.min(...cur.m.map(q=>q[1]));
      const n=m.map(([x,y])=>[x-mx+ox,y-my+oy]);
      for(const [kx,ky] of [[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[-1,-1],[1,-1]])if(fits(n,cur.x+kx,cur.y+ky)){cur.m=n;cur.x+=kx;cur.y+=ky;SND.tone(760,0,.06,'triangle',.14,980);if(lock>0&&lockN<12){lock=0;lockN++;}return;}
      SND.tone(200,0,.05,'square',.05);}
    function soft(){if(!cur||clearing||over)return;if(fits(cur.m,cur.x,cur.y+1)){cur.y++;fall=0;}}
    function drop(){if(!cur||clearing||over)return;let n=0;while(fits(cur.m,cur.x,cur.y+1)){cur.y++;n++;}
      SND.tone(240,0,.09,'triangle',.22,110);const cs=cellsOf(cur);burst(P,cs[0][0]+.5,cs[0][1]+1,6,[cur.c,'#fff'],6);place();}
    function place(){if(!cur)return;let top=false;for(const [x,y] of cellsOf(cur)){if(y<0)top=true;else B[y][x]=cur.c;}pieces++;SND.tone(150,0,.06,'sine',.14);
      const col=cur.c;cur=null;if(top)return finish(true);
      const full=[];for(let y=0;y<NR;y++)if(B[y].every(Boolean))full.push(y);
      if(full.length){clearing={rows:full,t:.32};const n=full.length,g=PTS[Math.min(4,n)];score+=g;lines+=n;best=Math.max(best,n);upd();
        full.forEach(y=>{for(let x=0;x<NC;x+=2)burst(P,x+.5,y+.5,3,[col,'#fff','#ffc933'],7);});
        popTxt(P,NC/2,full[0]-.2,'+'+g,'#fff',-2.6);
        flash=n>=4?'EITAH! 4 linhas!':n===3?'Triplo!':n===2?'Duplo!':'';flashT=flash?1.1:0;
        [523,659,784,1046].slice(0,n+1).forEach((f,i)=>SND.tone(f,i*.07,.16,'triangle',.24));if(n>=3)feedback('ok');}
      else spawn();}
    function finish(top){if(over)return;over=true;cur=null;
      if(top){feedback('bad',true);flash='Estoque lotado!';flashT=9;}else{flash='Fim do tempo!';flashT=9;}
      api.after(()=>api.end(score,lines+(lines===1?' linha completa':' linhas completas')+(best>1?' · melhor lance: '+best+' linhas de uma vez':'')+' · '+pieces+(pieces===1?' caixa':' caixas')),1100);}
    const K=hold(cv,{down:m=>{if(m==='l'){move(-1);rep=-.17;}else if(m==='r'){move(1);rep=-.17;}else if(m==='u')rot();else if(m==='d')soft();else if(m==='sp')drop();}});
    let rep=0;
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;
      const el=(now-t0)/1000,speed=Math.max(.1,.8-lines*.022-el*.0045);
      if(!over){
        if(K.l||K.r){rep+=dt;if(rep>=.05){rep=0;move(K.l?-1:1);}}
        if(clearing){clearing.t-=dt;if(clearing.t<=0){const rows=clearing.rows;for(const y of rows){B.splice(y,1);B.unshift(Array(NC).fill(null));}clearing=null;spawn();}}
        else if(cur){fall+=dt*(K.d?8:1);
          if(fits(cur.m,cur.x,cur.y+1)){lock=0;while(fall>=speed&&fits(cur.m,cur.x,cur.y+1)){fall-=speed;cur.y++;}if(!fits(cur.m,cur.x,cur.y+1))fall=0;}
          else{lock+=dt;fall=0;if(lock>=.45)place();}}}
      flashT=Math.max(0,flashT-dt);
      if(now-colT>500||!bgC){colT=now;bgC=css(cv,'--card')||'#241c19';lnC=css(cv,'--line')||'rgba(255,255,255,.14)';}
      const s=Math.floor(Math.min((H-8)/NR,(W-8)/(NC+SIDE))),bw=s*NC,bh=s*NR,ox=Math.floor((W-bw-s*SIDE)/2),oy=Math.floor((H-bh)/2);
      c.clearRect(0,0,W,H);
      c.fillStyle=bgC;rr(c,ox-3,oy-3,bw+6,bh+6,10);c.fill();
      c.strokeStyle=lnC;c.lineWidth=1;c.beginPath();for(let x=1;x<NC;x++){c.moveTo(ox+x*s+.5,oy);c.lineTo(ox+x*s+.5,oy+bh);}for(let y=1;y<NR;y++){c.moveTo(ox,oy+y*s+.5);c.lineTo(ox+bw,oy+y*s+.5);}c.stroke();
      c.save();c.beginPath();c.rect(ox,oy,bw,bh);c.clip();
      for(let y=0;y<NR;y++){const fl=clearing&&clearing.rows.includes(y);for(let x=0;x<NC;x++)if(B[y][x]){
        if(fl){const k=clearing.t/.32;caixa(c,ox+x*s,oy+y*s,s,'#ffffff',.4+.6*Math.abs(Math.sin(k*9)));}else caixa(c,ox+x*s,oy+y*s,s,B[y][x]);}}
      if(cur){let gy=cur.y;while(fits(cur.m,cur.x,gy+1))gy++;
        c.strokeStyle=cur.c;c.lineWidth=Math.max(1.5,s*.08);c.globalAlpha=.55;for(const [x,y] of cur.m){if(gy+y<0)continue;rr(c,ox+(cur.x+x)*s+s*.1,oy+(gy+y)*s+s*.1,s*.8,s*.8,s*.14);c.stroke();}c.globalAlpha=1;
        for(const [x,y] of cellsOf(cur))caixa(c,ox+x*s,oy+y*s,s,cur.c);}
      drawParts(c,P,s,dt,ox,oy,.2);c.restore();
      c.strokeStyle='#fb6a03';c.lineWidth=2;rr(c,ox-2,oy-2,bw+4,bh+4,9);c.stroke();
      /* coluna do lado: próxima caixa e linhas */
      const sx=ox+bw+s*.45,sw=s*(SIDE-.6);c.fillStyle=css(cv,'--muted')||'#c2b5ad';c.textAlign='center';c.textBaseline='top';
      c.font='800 '+Math.max(9,s*.42)+'px Montserrat,Inter,system-ui,sans-serif';c.fillText('PRÓXIMA',sx+sw/2,oy+s*.1);
      c.fillStyle=bgC;rr(c,sx,oy+s*.75,sw,s*2.7,10);c.fill();
      if(nxt!=null){const d=PEC[nxt],ps=s*.7,mw=Math.max(...d.m.map(q=>q[0]))+1,mh=Math.max(...d.m.map(q=>q[1]))-Math.min(...d.m.map(q=>q[1]))+1,my=Math.min(...d.m.map(q=>q[1]));
        for(const [x,y] of d.m)caixa(c,sx+sw/2-mw*ps/2+x*ps,oy+s*2.1-mh*ps/2+(y-my)*ps,ps,d.c);}
      c.fillStyle=css(cv,'--muted')||'#c2b5ad';c.fillText('LINHAS',sx+sw/2,oy+s*4);
      c.fillStyle=css(cv,'--ink')||'#fff';c.font='900 '+(s*1.1)+'px Montserrat,Inter,system-ui,sans-serif';c.fillText(String(lines),sx+sw/2,oy+s*4.6);
      c.fillStyle=css(cv,'--muted')||'#c2b5ad';c.font='800 '+Math.max(9,s*.42)+'px Montserrat,Inter,system-ui,sans-serif';c.fillText('PONTOS',sx+sw/2,oy+s*6.2);
      c.fillStyle='#fb6a03';c.font='900 '+(s*.86)+'px Montserrat,Inter,system-ui,sans-serif';c.fillText(String(score),sx+sw/2,oy+s*6.8);
      if(flashT>0&&flash){c.globalAlpha=Math.min(1,flashT*2);c.font='900 '+(s*1.05)+'px Montserrat,Inter,system-ui,sans-serif';c.textBaseline='middle';
        const tw=c.measureText(flash).width,px=ox+bw/2,py=oy+bh*.38;c.fillStyle='rgba(24,19,17,.82)';rr(c,px-Math.min(bw,tw+s)/2,py-s*.9,Math.min(bw,tw+s),s*1.8,12);c.fill();
        c.fillStyle=over&&flash==='Estoque lotado!'?'#ff5a5f':'#ffc933';c.fillText(flash,px,py,bw-s*.6);c.globalAlpha=1;}}
    /* toque: tocar gira, arrastar para os lados move, deslizar para baixo derruba (devagar desce) */
    let g0=null;
    cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),s=Math.min(r.height/NR,r.width/(NC+SIDE));
      g0={x:e.clientX,y:e.clientY,ax:e.clientX,ay:e.clientY,t:performance.now(),s:Math.max(14,s*.9),moved:false,soft:0};try{cv.setPointerCapture(e.pointerId);}catch(_){}});
    cv.addEventListener('pointermove',e=>{if(!g0)return;
      while(e.clientX-g0.ax>=g0.s){g0.ax+=g0.s;move(1);g0.moved=true;}
      while(g0.ax-e.clientX>=g0.s){g0.ax-=g0.s;move(-1);g0.moved=true;}
      const dy=e.clientY-g0.ay;if(dy>=g0.s*1.1&&Math.abs(e.clientX-g0.x)<g0.s*1.5){const dtm=performance.now()-g0.t,tot=e.clientY-g0.y;
        if(!g0.moved&&tot>g0.s*2.2&&tot/dtm>.9){drop();g0.moved=true;g0.done=true;g0.ay=e.clientY;return;}
        if(!g0.done){g0.ay+=g0.s*1.1;soft();g0.moved=true;}}});
    cv.addEventListener('pointerup',e=>{if(!g0)return;const dtm=performance.now()-g0.t,dx=e.clientX-g0.x,dy=e.clientY-g0.y;
      if(!g0.moved&&!g0.done){if(dy>g0.s*1.6&&dy/dtm>.6)drop();else if(Math.hypot(dx,dy)<g0.s*.9&&dtm<450)rot();}g0=null;});
    cv.addEventListener('pointercancel',()=>{g0=null;});
    /* botões grandes para quem prefere tocar */
    [['l',ARW4('l'),'Esquerda',()=>move(-1)],['g','<svg viewBox="0 0 32 32"><path d="M25 16a9 9 0 1 1-3-6.7M22 4v6h-6" stroke="#ffc933" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>','Girar',rot],
     ['r',ARW4('r'),'Direita',()=>move(1)],['d','<svg viewBox="0 0 32 32"><path d="M16 5v15M9 14l7 7 7-7M8 27h16" stroke="#ffc933" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>','Derrubar',drop]].forEach(([k,ic,lb,fn])=>{
      const b=h('button','',ic);b.setAttribute('aria-label',lb);let t=null,iv=null;
      const stop=()=>{clearTimeout(t);clearInterval(iv);t=iv=null;b.classList.remove('on');};
      b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');fn();if(k==='l'||k==='r'){t=setTimeout(()=>{iv=setInterval(()=>{if(!cv.isConnected)return stop();fn();},60);},190);}});
      ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,stop));pad.append(b);});
    /* a área do jogo cresce até o fim da tela (acompanha o cabeçalho, seja qual for o tamanho dele) */
    const fitH=()=>{if(!cv.isConnected){removeEventListener('resize',fitH);return;}const ar=A.getBoundingClientRect(),cur=cv.getBoundingClientRect().height;if(!cur)return;
      const nh=Math.round(Math.max(260,Math.min(1100,cur+innerHeight-ar.bottom-6)));if(Math.abs(nh-cur)<3)return;cv.style.height=nh+'px';cv.style.width='min(100%,'+Math.round(nh*.74)+'px)';};
    if(window.__ejTest)window.__ejTest={B,get cur(){return cur;},get score(){return score;},get lines(){return lines;},move,rot,drop,fits};
    addEventListener('resize',fitH);[30,250,900].forEach(t=>api.after(fitH,t));
    upd();spawn();api.every(frame,16);api.clock(90,()=>finish(false),false);
  }});
if(!QUICK.includes('encaixa'))QUICK.push('encaixa');
})();

/* entram na lista depois dos jogos atuais: primeiro os de 2 jogadores */
QUICK.push('duelo','cabo','duelocontas','troco','torre','mira','seta','diferente','quantos','nave','pista','salto','gravidade','trilha','escudo','tacada','abre');
renderMenu();
})();
