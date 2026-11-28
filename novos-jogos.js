/* Áthila Mendes Digital · mais 10 jogos (carregado depois do portal, usa o mesmo motor, sons e layout).
   Jogos: Duelo de Reflexo, Cabo de Guerra, Duelo de Contas (2 jogadores), Troco Certo, Torre Perfeita,
   Mira no Centro, Siga a Seta, Ache o Diferente, Quantos Eram?, Desvia! (nave) */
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
def({id:'cabo',name:'Cabo de Guerra',desc:'Dois jogadores tocam sem parar para puxar a corda para o seu lado.',tags:['2 jogadores','20 s','Agilidade'],
  how:'Cada jogador toca no <b>seu lado</b> o mais rápido que puder. Cada toque puxa a corda. Vence quem trouxer o nó até a <b>sua marca</b>, ou quem estiver na frente quando acabarem os <b>20 segundos</b>.',
  kb:'Jogador 1: barra de espaço (ou A). Jogador 2: Enter (ou L).',
  norec:true,again:'Revanche',better:'high',fmt:s=>s,label:'toques de cada jogador',
  play(A,api){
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
  how:'O marcador branco corre pela barra. Toque (ou aperte a <b>barra de espaço</b>) para parar <b>no centro amarelo</b>. Bem no meio vale <b>100</b>. São <b>5 tentativas</b>, e cada uma fica mais rápida.',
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
  pedra:['...GGGG...','.GGGLGGGG.','GGLLGGGGGG','GGGGGGGLGG','GGGGGLGGGG','.GGGGGGGG.','..GGGGGG..']};
const PAL={W:'#ffffff',Y:'#ffc933',N:'#0b0f4f',O:'#ff8a1f',R:'#ff5a5f',B:'#b8600f',K:'#ffd27a',G:'#8a8fb8',L:'#c4c7e6'};
function sprite(c,s,x,y,col){for(let j=0;j<s.length;j++)for(let i=0;i<s[j].length;i++){const k=s[j][i];if(k==='.'||k===' ')continue;c.fillStyle=col||PAL[k];c.fillRect(x+i,y+j,1,1);}}
def({id:'nave',name:'Desvia!',desc:'Pilote a nave pelo corredor: desvie das pedras e das paredes e acerte os alvos para fazer pontos.',tags:['até 1 min','Agilidade','Tiro'],
  how:'<b>Arraste o dedo na faixa de baixo</b> para mover a nave. Enquanto o dedo estiver lá, ela <b>atira sozinha</b>. Destrua <b>caixas (+10)</b> e <b>drones (+25)</b>. Pedras e paredes não quebram: desvie. São <b>3 vidas</b> e até 1 minuto.',
  kb:'Setas ← e → movem a nave. Segure a barra de espaço para atirar.',
  better:'high',fmt:pts,label:'pontos em até 1 minuto',
  play(A,api){
    const cv=h('canvas','cv nave'),joy=h('div','joy','<i></i><span>◀ Arraste aqui ▶<small>segurando, a nave atira</small></span>'),knob=joy.firstChild,fx=joy.lastChild;A.append(api.hudEl(),api.barEl(),cv,joy);
    const G=canvasOf(cv),LW=72,off=document.createElement('canvas'),o=off.getContext('2d');let LH=128;
    const ship={x:36,tx:36,inv:0},RH=6;let rows=[],obs=[],shots=[],parts=[],stars=[],score=0,lives=3,over=false,down=false,spaceHeld=false,held={l:0,r:0},cool=0,cx=36,hw=24,last=performance.now(),spawnIn=30,hits=0;
    const t0=last;const eng=RETRO.engine();
    const hudU=()=>api.hud('Pontos <span style="color:var(--ink)">'+score+'</span> <span style="color:var(--bad)">'+'♥'.repeat(lives)+'</span><span style="opacity:.3">'+'♥'.repeat(3-lives)+'</span>','');
    function newRow(y){cx+=rnd(-3,3);const mn=Math.max(16,24-(performance.now()-t0)/1000*.13);hw=Math.max(mn,Math.min(27,hw+rnd(-2,2)));cx=Math.max(hw+3,Math.min(LW-hw-3,cx));rows.push({y,l:Math.round(cx-hw),r:Math.round(cx+hw)});}
    function lay(){off.width=LW;off.height=LH;rows=[];for(let y=LH;y>-RH;y-=RH)newRow(y);stars=[...Array(20)].map(()=>({x:rnd(0,LW),y:rnd(0,LH),s:Math.random()<.3?2:1}));}
    function rowAt(y){return rows.find(r=>y>=r.y&&y<r.y+RH);}
    function boom(x,y,n,cols){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,t:.5+Math.random()*.3,c:cols[i%cols.length]});}
    function hurt(){if(ship.inv>0||over)return;lives--;hits++;RETRO.crash();feedback('bad',true);boom(ship.x,LH-14,26,['#ffc933','#ff8a1f','#ff5a5f','#fff']);ship.inv=1.6;hudU();
      const r=rowAt(LH-12);if(r)ship.x=ship.tx=(r.l+r.r)/2;if(lives<=0)finish(false);}
    function finish(ok){if(over)return;over=true;if(eng)eng.stop();
      if(ok){const b=lives*20;score+=b;feedback('ok',true);fx.textContent='Chegou ao fim! Bônus de '+b;}else fx.textContent='Fim das vidas!';hudU();
      api.after(()=>api.end(score,ok?'Chegou ao fim com '+lives+(lives>1?' vidas':' vida')+' (+'+lives*20+' de bônus)':'Aguentou '+dec((performance.now()-t0)/1000)+' segundos'),1100);}
    function fire(){if(over||cool>0)return;cool=.22;shots.push({x:Math.round(ship.x),y:LH-20});RETRO.shot();}
    function frame(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;G.fit();const {c,W,H}=G;if(!W)return;
      const nh=Math.round(H/W*LW);if(nh!==LH||!rows.length){LH=nh;lay();}
      const el=(now-t0)/1000,sp=over?0:Math.min(62,22+el*.8);if(eng)eng.set(sp);
      if(!over){
        /* rolagem */
        rows.forEach(r=>r.y+=sp*dt);rows=rows.filter(r=>r.y<LH+RH);while(rows[rows.length-1].y>-RH)newRow(rows[rows.length-1].y-RH);
        stars.forEach(s=>{s.y+=sp*dt*(s.s===2?.6:.3);if(s.y>LH){s.y=0;s.x=rnd(0,LW);}});
        spawnIn-=sp*dt;if(spawnIn<=0){spawnIn=Math.max(12,26-el*.22);const r=rows[rows.length-1],k=Math.random(),type=k<.38?'pedra':k<.75?'caixa':'drone',s=SPR[type];
          const w=s[0].length,x=rnd(r.l+2,Math.max(r.l+2,r.r-w-2));obs.push({type,x,y:-8,w,h:s.length,vx:type==='drone'?(Math.random()<.5?-1:1)*(10+el*.22):0});}
        obs.forEach(b=>{b.y+=sp*dt;if(b.vx){b.x+=b.vx*dt;const r=rowAt(b.y)||{l:0,r:LW};if(b.x<r.l+1){b.x=r.l+1;b.vx*=-1;}if(b.x+b.w>r.r-1){b.x=r.r-1-b.w;b.vx*=-1;}}});
        /* nave */
        if(held.l||held.r)ship.tx=ship.x+(held.r-held.l)*24;ship.tx=Math.max(4,Math.min(LW-4,ship.tx));
        const d=ship.tx-ship.x,mx=72*dt;ship.x+=Math.max(-mx,Math.min(mx,d));
        cool-=dt;if(down||spaceHeld)fire();ship.inv=Math.max(0,ship.inv-dt);
        shots.forEach(s=>s.y-=115*dt);
        shots=shots.filter(s=>{if(s.y<-4)return false;const r=rowAt(s.y);if(r&&(s.x<r.l||s.x>r.r))return false;
          for(const b of obs){if(b.dead)continue;if(s.x>=b.x-1&&s.x<=b.x+b.w&&s.y<=b.y+b.h&&s.y+3>=b.y){
            if(b.type==='pedra'){RETRO.clank();parts.push({x:s.x,y:b.y+b.h,vx:0,vy:20,t:.15,c:'#fff'});return false;}
            b.dead=true;const v=b.type==='drone'?25:10;score+=v;RETRO.pop();boom(b.x+b.w/2,b.y+b.h/2,18,b.type==='drone'?['#ff5a5f','#ff8a1f','#fff']:['#ff8a1f','#ffc933','#7a4a12']);
            parts.push({x:b.x+b.w/2,y:b.y,vx:0,vy:-18,t:.8,c:'#fff',txt:'+'+v});hudU();return false;}}return true;});
        obs=obs.filter(b=>!b.dead&&b.y<LH+4);
        /* batidas */
        const sy=LH-14,sx=ship.x;
        if(ship.inv<=0){for(let y=sy+1;y<sy+8;y+=2){const r=rowAt(y);if(r&&(sx-4<r.l||sx+4>r.r)){hurt();break;}}
          for(const b of obs)if(sx+3>b.x&&sx-3<b.x+b.w&&sy+7>b.y&&sy+1<b.y+b.h){b.dead=true;boom(b.x+b.w/2,b.y+b.h/2,10,['#8a8fb8','#fff']);hurt();break;}}
        if(el>=60)finish(true);
        }
      parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;});parts=parts.filter(p=>p.t>0);
      /* desenho em baixa resolução, ampliado sem suavizar (visual 8-bit) */
      o.fillStyle='#0a0d45';o.fillRect(0,0,LW,LH);
      stars.forEach(s=>{o.fillStyle=s.s===2?'#4a52c0':'#262c86';o.fillRect(Math.round(s.x),Math.round(s.y),1,s.s);});
      rows.forEach((r,i)=>{const y=Math.round(r.y);o.fillStyle='#1d2499';o.fillRect(0,y,r.l,RH);o.fillRect(r.r,y,LW-r.r,RH);
        o.fillStyle='#ffc933';o.fillRect(r.l-1,y,1,RH);o.fillRect(r.r,y,1,RH);
        o.fillStyle='#283094';for(let x=(i%2)*4;x<LW;x+=8){if(x+3<r.l||x>r.r+1)o.fillRect(x,y+1,3,2);}});
      obs.forEach(b=>sprite(o,SPR[b.type],Math.round(b.x),Math.round(b.y)));
      o.fillStyle='#fff';shots.forEach(s=>o.fillRect(s.x,Math.round(s.y),1,3));o.fillStyle='#ffc933';shots.forEach(s=>o.fillRect(s.x,Math.round(s.y)+3,1,1));
      if(!(over&&lives<=0)&&!(ship.inv>0&&Math.floor(now/90)%2)){const x=Math.round(ship.x)-4,y=LH-14;sprite(o,SPR.nave,x,y);if(!over&&Math.floor(now/70)%2)sprite(o,SPR.fogo,x,y+8);}
      parts.forEach(p=>{if(p.txt){o.fillStyle=p.c;o.font='bold 5px monospace';o.textAlign='center';o.fillText(p.txt,Math.round(p.x),Math.round(p.y));}else{o.fillStyle=p.c;o.fillRect(Math.round(p.x),Math.round(p.y),1,1);}});
      c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);c.drawImage(off,0,0,LW,LH,0,0,W,H);knob.style.left=(ship.x/LW*100)+'%';joy.classList.toggle('on',down);}
    /* controle: faixa de arrasto embaixo do jogo (o dedo não cobre a nave); tocar no próprio jogo também vale */
    const toX=(el,e)=>{const r=el.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*LW;};
    [cv,joy].forEach(el=>{el.addEventListener('pointerdown',e=>{e.preventDefault();down=true;ship.tx=toX(el,e);try{el.setPointerCapture(e.pointerId);}catch(_){}});
      el.addEventListener('pointermove',e=>{if(down)ship.tx=toX(el,e);});
      ['pointerup','pointercancel','lostpointercapture'].forEach(t=>el.addEventListener(t,()=>{down=false;}));});
    const kd=e=>{if(!cv.isConnected){cleanup();return;}if(e.key==='ArrowLeft')held.l=1;else if(e.key==='ArrowRight')held.r=1;else if(e.code==='Space'||e.key===' ')spaceHeld=true;};
    const ku=e=>{if(e.key==='ArrowLeft'){held.l=0;ship.tx=ship.x;}else if(e.key==='ArrowRight'){held.r=0;ship.tx=ship.x;}else if(e.code==='Space'||e.key===' ')spaceHeld=false;};
    function cleanup(){document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);clearInterval(watch);if(eng&&!over)eng.stop();}
    document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
    /* se sair do jogo no meio (Início/Recomeçar), o motor para */
    const watch=setInterval(()=>{if(!cv.isConnected||$('stage').hidden){cleanup();}},250);
    api.space(fire);hudU();api.every(frame,16);api.clock(60,()=>finish(true),false);
  }});

/* entram na lista depois dos jogos atuais: primeiro os de 2 jogadores */
QUICK.push('duelo','cabo','duelocontas','troco','torre','mira','seta','diferente','quantos','nave');
renderMenu();
})();
