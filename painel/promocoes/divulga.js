/* Card de divulgação da promoção (feed 4:5 e story 9:16) com QR Code, desenhado no aparelho com os dados salvos: nome, período e link.
   Usa do painel.js: PS, PID, CID, C, LINK, TZ, esc, copia, baixa, toast. Cliente novo: uma linha em MARCA. */
const MARCA={sf:{logo:'../../marca/clientes/simplifique.svg',fundo:'#22386c',escuro:'#182a54',cor:'#f58523'}};
const DIVULGA=(()=>{
  const W=1080,E=2,ALT={feed:1350,story:1920},$=i=>document.getElementById(i);
  let fmt='feed',blobs={},vez=0,txt={},imgs={};
  const dia=(t,ano)=>new Date(t).toLocaleDateString('pt-BR',{...TZ,day:'2-digit',month:'2-digit',...(ano?{year:'numeric'}:{})});
  const periodo=p=>{const a=dia(p.ini,true),b=dia(p.fim,true);return a===b?'Somente em '+b:'De '+(a.slice(6)===b.slice(6)?dia(p.ini):a)+' a '+b;};
  const padrao=p=>`🎁 *${p.nome}*\n\nAceite o desafio da ${C.nome}! Escolha a sua loja, responda em 1 minuto e receba o seu cupom exclusivo.\n\n📅 ${periodo(p)}\n👉 ${LINK[CID]}`;
  const texto=()=>txt[PID]??padrao(PS[PID]);
  /* o SVG entra com tamanho em pixels, senão o Safari e o Firefox desenham borrado ou vazio */
  const svg=(u,larg)=>imgs[u]=imgs[u]||fetch(u).then(r=>r.text()).then(t=>new Promise((ok,no)=>{const s=new DOMParser().parseFromString(t,'image/svg+xml').documentElement,v=s.getAttribute('viewBox').split(/\s+/);s.setAttribute('width',larg);s.setAttribute('height',Math.round(larg*v[3]/v[2]));
    const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'}));})).catch(e=>{delete imgs[u];throw e;});
  async function desenha(f){
    const M=MARCA[CID],p=PS[PID],H=ALT[f],st=f==='story',c=document.createElement('canvas');c.width=W*E;c.height=H*E;const x=c.getContext('2d');x.scale(E,E);
    const [lg,ei]=await Promise.all([svg(M.logo,1200),svg('../../marca/eitah-live-games.svg',900),...['900','800','700'].map(w=>document.fonts.load(w+' 60px Montserrat','Aãç'))]);
    const fonte=(w,s)=>x.font=`${w} ${s}px Montserrat,system-ui,sans-serif`,cabe=(t,w,s,l)=>{fonte(w,s);while(x.measureText(t).width>l&&s>20)fonte(w,--s);return s;};
    const rr=(a,b,l,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,l,h,r):x.rect(a,b,l,h);x.fill();};
    const hex=(cx,cy,r)=>{x.beginPath();for(let i=0;i<6;i++)x.lineTo(cx+r*Math.cos(Math.PI/3*i+Math.PI/6),cy+r*Math.sin(Math.PI/3*i+Math.PI/6));x.closePath();x.fill();};
    x.fillStyle=M.fundo;x.fillRect(0,0,W,H);x.fillStyle=M.escuro;hex(960,H*.5,330);hex(60,H*.84,300);
    /* topo branco com a logomarca */
    const tp=st?530:310,ly=st?170:28,lh=st?310:254,lw=lh*lg.width/lg.height;
    x.fillStyle=M.cor;x.fillRect(0,0,W,tp+12);x.fillStyle='#fff';x.fillRect(0,0,W,tp);x.drawImage(lg,(W-lw)/2,ly,lw,lh);
    x.textAlign='center';x.textBaseline='alphabetic';
    /* nome da promoção */
    let y=tp+(st?80:42);const s=cabe(p.nome,900,st?56:50,860),pw=x.measureText(p.nome).width+80,ph=st?100:88;x.fillStyle=M.cor;rr((W-pw)/2,y,pw,ph,ph/2);x.fillStyle='#1b1207';x.textBaseline='middle';x.fillText(p.nome,W/2,y+ph/2+3);x.textBaseline='alphabetic';
    y+=ph+(st?120:96);x.fillStyle='#fff';let t='Aceite o desafio e ganhe';let k=cabe(t,900,st?80:76,W-110);x.fillText(t,W/2,y);t='seu cupom exclusivo';k=cabe(t,900,st?98:92,W-110);y+=k*1.08;x.fillStyle='#ffc933';x.fillText(t,W/2,y);
    /* QR Code */
    const q=qrcode(0,'M');q.addData(LINK[CID]);q.make();const n=q.getModuleCount(),qs=st?520:400,qx=st?(W-qs)/2:W-60-qs,qy=y+(st?56:50),m=Math.floor((qs-2*28)*E/n)/E,of=(qs-m*n)/2,ox=Math.round((qx+of)*E)/E,oy=Math.round((qy+of)*E)/E;
    x.fillStyle='#fff';rr(qx,qy,qs,qs,30);x.fillStyle='#000';for(let r=0;r<n;r++)for(let j=0;j<n;j++)if(q.isDark(r,j))x.fillRect(ox+j*m,oy+r*m,m,m);
    if(st){y=qy+qs+76;x.fillStyle='#fff';t='Aponte a câmera e escolha a sua loja';cabe(t,800,50,W-110);x.fillText(t,W/2,y);y+=84;x.fillStyle='#ffc933';t=periodo(p);cabe(t,900,62,W-110);x.fillText(t,W/2,y);}
    else{x.textAlign='left';const L=[['1','Aponte','a câmera'],['2','Escolha','a sua loja'],['3','Responda e','pegue o cupom']];L.forEach(([a,b,d],i)=>{const cy=qy+66+i*134;x.fillStyle=M.cor;x.beginPath();x.arc(104,cy,44,0,7);x.fill();x.fillStyle='#1b1207';fonte(900,52);x.textAlign='center';x.fillText(a,104,cy+18);x.textAlign='left';x.fillStyle='#fff';fonte(800,46);x.fillText(b,172,cy-6);x.fillText(d,172,cy+44);});
      x.textAlign='center';x.fillStyle='#ffc933';t=periodo(p);cabe(t,900,58,W-110);x.fillText(t,W/2,qy+qs+80);}
    /* rodapé EITAH Live Games */
    const rh=st?180:130,ry=H-rh,eh=st?104:92,ew=eh*ei.width/ei.height;x.fillStyle='#fff';x.fillRect(0,ry,W,rh);x.drawImage(ei,60,ry+(rh-eh)/2-(st?10:0),ew,eh);x.fillStyle='#1e1714';x.textAlign='right';fonte(800,46);x.fillText('@eitahlive',W-60,ry+rh/2+(st?6:16));
    return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/jpeg',.94));
  }
  const nome=()=>`promocao-${CID}-${fmt}.jpg`;
  async function prepara(){
    const v=++vez,ver=$('dvImg'),tx=$('dvTxt'),k=[PID,PS[PID].nome,PS[PID].ini,PS[PID].fim,fmt].join('|'),bts=document.querySelectorAll('[data-dv=env],[data-dv=bx]');bts.forEach(b=>b.disabled=!blobs[k]);tx.style.height='auto';tx.style.height=tx.scrollHeight+4+'px';
    try{const b=blobs[k]=blobs[k]||await desenha(fmt);if(v!==vez||!$('dvImg'))return;if(ver.src)URL.revokeObjectURL(ver.src);ver.src=URL.createObjectURL(b);ver.hidden=false;$('dvImg').blob=b;document.querySelectorAll('[data-dv=env],[data-dv=bx]').forEach(b=>b.disabled=false);}
    catch(e){if(v===vez)toast('Não consegui montar o card. Atualize a página.',1);}
  }
  function secao(){if(!MARCA[CID])return'';return`<section class="box" id="divulgar"><h2>📣 Divulgar a promoção</h2><div class="g2" role="group" aria-label="Formato do card">${[['feed','Feed'],['story','Story']].map(([k,t])=>`<button type="button" class="${k===fmt?'':'gh'}" data-dv="${k}" aria-pressed="${k===fmt}">${t}</button>`).join('')}</div>
   <div class="dv"><img id="dvImg" alt="Card da promoção com QR Code" hidden><div><button type="button" data-dv="env">📤 Compartilhar card e texto</button><button type="button" class="gh" data-dv="bx">Baixar card</button><button type="button" class="gh" data-dv="cp">Copiar texto com o link</button></div></div>
   <label class="c">Texto que vai junto (pode mudar)<textarea id="dvTxt" rows="6">${esc(texto())}</textarea></label></section>`;}
  document.addEventListener('input',e=>{if(e.target.id==='dvTxt')txt[PID]=e.target.value;});
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-dv]');if(!b)return;const a=b.dataset.dv;
    if(a==='ir')return $('divulgar').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    if(a==='cp')return copia(texto(),'Texto copiado');
    if(ALT[a]){fmt=a;document.querySelectorAll('#divulgar [aria-pressed]').forEach(x=>{const on=x.dataset.dv===a;x.setAttribute('aria-pressed',on);x.classList.toggle('gh',!on);});return prepara();}
    const bl=$('dvImg').blob;if(!bl)return;
    if(a==='bx')return baixa(bl,nome());
    const f=new File([bl],nome(),{type:bl.type}),d={files:[f],text:texto()};
    if(navigator.canShare&&navigator.canShare(d)){try{await navigator.share(d);}catch(x){if(x.name!=='AbortError')toast('Não abriu o compartilhar. Use Baixar card.',1);}return;}
    baixa(bl,nome());copia(texto(),'Card baixado e texto copiado');});
  return{secao,prepara};
})();
