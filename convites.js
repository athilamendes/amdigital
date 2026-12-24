/* Convites prontos do portal (24/12, pedido do Áthila): 3 versões, cada uma com card de feed, card de story, texto e link.
   Usado no painel (dentro da página: AMDConvites.monta) e no "Compartilhar o portal" (janela: AMDConvites.abre).
   Para trocar um card: refaça cards/convites/ com fonte/convites.js e mude o V. Para trocar um texto: mude aqui. */
(function(){const LINK='https://athilamendes.github.io/amdigital/',V='1';
const BASE=new URL('cards/convites/',document.currentScript.src).href;
const L=[
 {k:'duvido',n:'Provocação',t:'😏 *Duvido você ganhar do Athilinha!*\nEscolhe um desafio, mostra do que é capaz e depois chama aquele amigo que se acha o melhor 😂\nÉ grátis e abre direto no celular 👇'},
 {k:'rival',n:'Chame um rival',t:'🏆 *Tem alguém aí que se acha bom demais?*\nEscolha um desafio, toque em *Desafie outra pessoa* e dispute AO VIVO 😎\nÉ grátis e sem cadastro 👇'},
 {k:'minuto',n:'Rapidinho',t:'⏱️ *Tem 1 minutinho e coragem?*\nAviso: quem começa sempre diz "só mais um" 😅\nAceita o desafio 👇'}];
const CSS=`.cvt{display:grid;gap:12px;font-family:Montserrat,Inter,system-ui,sans-serif;color:var(--cv-ink,#fffdfb);text-align:left}
.cvt button{font:800 15px/1.2 Montserrat,Inter,system-ui,sans-serif;border:2px solid var(--cv-li,rgba(255,255,255,.2));border-radius:12px;padding:.7em .5em;cursor:pointer;background:transparent;color:var(--cv-mu,#d9cec8);min-height:44px}
.cvt button:focus-visible{outline:3px solid #ffc933;outline-offset:2px}.cvt button:disabled{opacity:.55;cursor:default}
.cvt .f,.cvt .m{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cvt .f [aria-pressed=true],.cvt .go{background:#fb6a03;border-color:#fb6a03;color:#181311}
.cvt .v{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:520px;width:100%}
.cvt .v button{padding:3px 3px 7px;font-size:12px;border:3px solid transparent;color:var(--cv-mu,#b9aca5);display:flex;flex-direction:column;align-items:center;gap:6px}.cvt .v [aria-pressed=true]{border-color:#fb6a03;color:var(--cv-ink,#fffdfb)}
.cvt .v img{width:100%;height:auto;border-radius:8px;display:block;background:#181311}
.cvt .t{white-space:pre-wrap;overflow-wrap:anywhere;background:#dcf8c6;color:#111;border-radius:12px;padding:10px 12px;font:500 14px/1.35 system-ui,sans-serif;margin:0}.cvt .t u{color:#06716b}
.cvt .go{font-size:17px}.cvt .s{margin:0;font-size:13.5px;line-height:1.35;color:var(--cv-mu,#d9cec8);font-weight:600}.cvt .s:empty{display:none}
#cvt-j{position:fixed;inset:0;z-index:2147483000;background:rgba(10,7,6,.84);overflow-y:auto;overscroll-behavior:contain;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 16px);display:flex}
#cvt-j .cx{margin:auto;width:100%;max-width:460px;background:#241c19;border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:14px;display:grid;gap:12px}
#cvt-j .tp{display:flex;justify-content:space-between;align-items:center;gap:10px;color:#fffdfb;font:900 19px/1.2 Montserrat,Inter,system-ui,sans-serif}#cvt-j .tp button{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.12);color:#fffdfb;font-size:18px;cursor:pointer}
body:has(>#cvt-j){overflow:hidden}`;
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const guarda={}; // cards já baixados: o iPhone só compartilha se o arquivo estiver pronto na hora do toque
const pega=n=>guarda[n]||(guarda[n]=fetch(BASE+n+'.jpg?v='+V).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>new File([b],'convite-'+n+'.jpg',{type:'image/jpeg'})).catch(e=>{delete guarda[n];throw e;}));
function monta(el){if(!document.getElementById('cvt-css')){const s=document.createElement('style');s.id='cvt-css';s.textContent=CSS;document.head.append(s);}
 let i=0,fmt='feed',arq=null,vez=0;const c=document.createElement('div');c.className='cvt';
 c.innerHTML=`<div class="f" role="group" aria-label="Formato"><button type="button" data-f="feed">Conversa e feed</button><button type="button" data-f="story">Stories e status</button></div>
 <div class="v" role="group" aria-label="Convite">${L.map((x,j)=>`<button type="button" data-i="${j}"><img alt="">${j+1}. ${x.n}</button>`).join('')}</div>
 <p class="t"></p><button type="button" class="go"></button><div class="m"><button type="button" data-a="copia"></button><button type="button" data-a="baixa">⬇ Baixar card</button></div><p class="s" role="status"></p>`;
 const q=s=>c.querySelector(s),st=(t)=>{q('.s').textContent=t;},texto=()=>L[i].t+'\n'+LINK,story=()=>fmt==='story';
 const copia=t=>{try{return navigator.clipboard.writeText(t);}catch(e){return Promise.reject(e);}};
 function pinta(){c.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===fmt));
  c.querySelectorAll('[data-i]').forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);const m=b.querySelector('img');m.width=270;m.height=story()?480:337;m.src=BASE+'mini-'+L[j].k+'-'+fmt+'.jpg?v='+V;});
  q('.t').innerHTML=esc(L[i].t).replace(/\*(.+?)\*/g,'<b>$1</b>')+'\n<u>'+LINK+'</u>';
  q('[data-a=copia]').textContent=story()?'🔗 Copiar link':'📝 Copiar texto';
  st(story()?'No story do Instagram vai só a imagem. Ao enviar, o link fica copiado: cole na figurinha de link, abaixo da setinha.':'');
  const n=++vez,go=q('.go'),bx=q('[data-a=baixa]');arq=null;go.disabled=bx.disabled=true;go.textContent='Preparando o card…';
  pega(L[i].k+'-'+fmt).then(f=>{if(n!==vez)return;arq=f;go.disabled=bx.disabled=false;go.textContent=story()?'📲 Enviar card para o story':'📲 Enviar card + texto';},
   ()=>{if(n!==vez)return;go.disabled=false;go.textContent='↻ Tentar de novo';st('Não consegui carregar o card. Confira a internet.');});}
 const baixa=()=>{const a=document.createElement('a'),u=URL.createObjectURL(arq);a.href=u;a.download=arq.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9000);};
 async function envia(){if(!arq)return pinta();const S=story(),cop=copia(S?LINK:texto()).then(()=>true,()=>false),d=S?{files:[arq]}:{files:[arq],text:texto()};
  if(navigator.canShare&&navigator.canShare(d)){try{await navigator.share(d);const ok=await cop;st(S?(ok?'✅ Pronto. O link está copiado: cole na figurinha de link.':'✅ Pronto. Toque em Copiar link para colar na figurinha.'):(ok?'✅ Pronto. Se o texto não foi junto, é só colar: ele já está copiado.':'✅ Pronto. Se o texto não foi junto, toque em Copiar texto.'));return;}catch(e){if(e&&e.name==='AbortError')return;}}
  const ok=await cop;baixa();if(S)return st('✅ Card baixado'+(ok?' e link copiado':'')+'. Agora é só publicar no story.');
  st('✅ Card baixado'+(ok?' e texto copiado':'')+'. No WhatsApp, anexe o card.');window.open('https://wa.me/?text='+encodeURIComponent(texto()),'_blank','noopener');}
 c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.f){if(fmt!==b.dataset.f){fmt=b.dataset.f;pinta();}}else if(b.dataset.i){if(i!==+b.dataset.i){i=+b.dataset.i;pinta();}}
  else if(b.dataset.a==='baixa'){if(arq){baixa();st('✅ Card baixado.');}}
  else if(b.dataset.a==='copia')copia(story()?LINK:texto()).then(()=>st(story()?'✅ Link copiado.':'✅ Texto copiado.'),()=>st('Este aparelho não deixou copiar. Segure o dedo no texto acima e copie.'));
  else envia();});
 el.append(c);pinta();return c;}
function abre(){if(document.getElementById('cvt-j'))return;const antes=document.activeElement,j=document.createElement('div');j.id='cvt-j';j.setAttribute('role','dialog');j.setAttribute('aria-modal','true');j.setAttribute('aria-label','Convidar para o portal');
 j.innerHTML='<div class="cx"><div class="tp"><span>📣 Convide para o desafio</span><button type="button" aria-label="Fechar">✕</button></div></div>';
 const tecla=e=>{if(e.key==='Escape')fecha();},fecha=()=>{j.remove();removeEventListener('keydown',tecla);if(antes&&antes.focus)antes.focus();};
 j.addEventListener('click',e=>{if(e.target===j||e.target.closest('.tp button'))fecha();});addEventListener('keydown',tecla);document.body.append(j);monta(j.querySelector('.cx'));j.querySelector('.tp button').focus();}
window.AMDConvites={monta,abre};})();
