/* Card de divulgação da promoção (feed 4:5 e story 9:16) com QR Code, desenhado no aparelho com os dados salvos: período e link.
   Usa do painel.js: PS, PID, CID, C, LINK, TZ, esc, copia, baixa, toast. Cliente novo: uma linha em MARCA. */
const MARCA={sf:{logo:'../../marca/clientes/simplifique.svg',fundo:'#22386c',escuro:'#182a54',cor:'#f58523'}};
const DIVULGA=(()=>{
  const W=1080,E=2,ALT={feed:1350,story:1920},$=i=>document.getElementById(i);
  let fmt='feed',blobs={},vez=0,txt={},imgs={};
  const dia=(t,ano)=>new Date(t).toLocaleDateString('pt-BR',{...TZ,day:'2-digit',month:'2-digit',...(ano?{year:'numeric'}:{})});
  const periodo=p=>{const a=dia(p.ini,true),b=dia(p.fim,true);return a===b?'Somente em '+b:'De '+(a.slice(6)===b.slice(6)?dia(p.ini):a)+' a '+b;};
  const padrao=p=>`🎁 *Aceite o desafio da ${C.nome} e ganhe seu cupom exclusivo!*\n\n📅 ${periodo(p)}\n👉 ${LINK[CID]}`;
  const texto=()=>txt[PID]??padrao(PS[PID]);
  /* o SVG entra com tamanho em pixels, senão o Safari e o Firefox desenham borrado ou vazio */
  const svg=(u,larg)=>imgs[u]=imgs[u]||fetch(u).then(r=>r.text()).then(t=>new Promise((ok,no)=>{const s=new DOMParser().parseFromString(t,'image/svg+xml').documentElement,v=s.getAttribute('viewBox').split(/\s+/);s.setAttribute('width',larg);s.setAttribute('height',Math.round(larg*v[3]/v[2]));
    const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'}));})).catch(e=>{delete imgs[u];throw e;});
  async function desenha(f){
    const M=MARCA[CID],p=PS[PID],H=ALT[f],st=f==='story',c=document.createElement('canvas');c.width=W*E;c.height=H*E;const x=c.getContext('2d');x.scale(E,E);
    const [lg,ei]=await Promise.all([svg(M.logo,1200),svg('../../marca/assinatura-games.svg',1800),...['900','800','700'].map(w=>document.fonts.load(w+' 60px Montserrat','Aãç'))]);
    const fonte=(w,s)=>x.font=`${w} ${s}px Montserrat,system-ui,sans-serif`,cabe=(t,w,s,l)=>{fonte(w,s);while(x.measureText(t).width>l&&s>20)fonte(w,--s);return s;};
    const rr=(a,b,l,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,l,h,r):x.rect(a,b,l,h);x.fill();};
    const hex=(cx,cy,r)=>{x.beginPath();for(let i=0;i<6;i++)x.lineTo(cx+r*Math.cos(Math.PI/3*i+Math.PI/6),cy+r*Math.sin(Math.PI/3*i+Math.PI/6));x.closePath();x.fill();};
    x.fillStyle=M.fundo;x.fillRect(0,0,W,H);x.fillStyle=M.escuro;hex(960,H*.5,330);hex(60,H*.84,300);
    /* topo branco com a logomarca */
    const tp=st?530:310,ly=st?170:28,lh=st?310:254,lw=lh*lg.width/lg.height;
    x.fillStyle=M.cor;x.fillRect(0,0,W,tp+12);x.fillStyle='#fff';x.fillRect(0,0,W,tp);x.drawImage(lg,(W-lw)/2,ly,lw,lh);
    x.textAlign='center';x.textBaseline='alphabetic';
    /* só o convite e "aponte a câmera": sem nome da promoção, sem passos e sem repetir o cupom (pedido dele, 24/12) */
    let y=tp+(st?56:28);for(const[l,s,cor]of[['Aceite o desafio',st?112:106,'#fff'],['e ganhe seu',st?112:106,'#fff'],['cupom exclusivo',st?124:118,'#ffc933']]){const k=cabe(l,900,s,W-100);y+=k*1.06;x.fillStyle=cor;x.fillText(l,W/2,y);}
    const q=qrcode(0,'M');q.addData(LINK[CID]);q.make();const n=q.getModuleCount(),qs=st?510:392,qx=st?(W-qs)/2:W-60-qs,qy=y+(st?60:46),m=Math.floor((qs-2*28)*E/n)/E,of=(qs-m*n)/2,ox=Math.round((qx+of)*E)/E,oy=Math.round((qy+of)*E)/E;
    x.fillStyle='#fff';rr(qx,qy,qs,qs,30);x.fillStyle='#000';for(let r=0;r<n;r++)for(let j=0;j<n;j++)if(q.isDark(r,j))x.fillRect(ox+j*m,oy+r*m,m,m);
    x.fillStyle='#fff';const per=periodo(p);
    if(st){y=qy+qs+100;cabe('Aponte a câmera',900,84,W-110);x.fillText('Aponte a câmera',W/2,y);y+=86;x.fillStyle='#ffc933';cabe(per,800,54,W-110);x.fillText(per,W/2,y);}
    else{x.textAlign='left';fonte(900,98);x.fillText('Aponte',60,qy+118);x.fillText('a câmera',60,qy+222);
      /* seta para o QR Code */x.fillStyle=M.cor;x.beginPath();for(const[a,b]of[[60,276],[400,276],[400,246],[470,301],[400,356],[400,326],[60,326]])x.lineTo(a,qy+b);x.closePath();x.fill();
      x.textAlign='center';x.fillStyle='#ffc933';cabe(per,800,50,W-110);x.fillText(per,W/2,qy+qs+66);}
    /* rodapé EITAH Live Games */
    const rh=st?180:130,ry=H-rh,eh=st?116:104,ew=eh*ei.width/ei.height;x.fillStyle='#fff';x.fillRect(0,ry,W,rh);x.drawImage(ei,60,ry+(rh-eh)/2-(st?10:0),ew,eh);x.fillStyle='#1e1714';x.textAlign='right';fonte(800,46);x.fillText('@eitahlive',W-60,ry+rh/2+(st?6:16));
    return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/jpeg',.94));
  }
  const nome=()=>`promocao-${CID}-${fmt}.jpg`;
  async function prepara(){
    const v=++vez,ver=$('dvImg'),tx=$('dvTxt'),k=[PID,PS[PID].nome,PS[PID].ini,PS[PID].fim,fmt].join('|'),bts=document.querySelectorAll('[data-dv=env],[data-dv=bx]');bts.forEach(b=>b.disabled=!blobs[k]);tx.style.height='auto';tx.style.height=tx.scrollHeight+4+'px';
    try{const b=blobs[k]=blobs[k]||await desenha(fmt);if(v!==vez||!$('dvImg'))return;if(ver.src)URL.revokeObjectURL(ver.src);ver.src=URL.createObjectURL(b);ver.hidden=false;$('dvImg').blob=b;document.querySelectorAll('[data-dv=env],[data-dv=bx]').forEach(b=>b.disabled=false);}
    catch(e){if(v===vez)toast('Não consegui montar o card. Atualize a página.',1);}
  }
  /* No computador, o "Copiar" da janela do sistema cola o card duas vezes no WhatsApp e perde o texto. Aqui vão a imagem e o texto na mesma cópia:
     colar normal traz o card; colar sem formatação (Shift junto) traz só o texto, para a legenda. */
  const PC=matchMedia('(hover:hover) and (pointer:fine)').matches&&!!window.ClipboardItem,CMD=/Mac/.test(navigator.platform)?['⌘ V','⌘ Shift V']:['Ctrl V','Ctrl Shift V'];
  const png=async b=>{const m=await createImageBitmap(b),c=document.createElement('canvas');c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0);return new Promise((ok,no)=>c.toBlob(x=>x?ok(x):no(),'image/png'));};
  async function copiaTudo(bl){
    try{await navigator.clipboard.write([new ClipboardItem({'image/png':png(bl),'text/plain':new Blob([texto()],{type:'text/plain'})})]);toast('Card e texto copiados');const d=$('dvDica');d.classList.add('ok');d.querySelector('b').textContent='✅ Copiado! Agora, no WhatsApp:';}
    catch(e){baixa(bl,nome());copia(texto(),'Card baixado e texto copiado');}
  }
  function secao(){if(!MARCA[CID])return'';return`<section class="box" id="divulgar"><h2>📣 Divulgar a promoção</h2><div class="g2" role="group" aria-label="Formato do card">${[['feed','Feed'],['story','Story']].map(([k,t])=>`<button type="button" class="${k===fmt?'':'gh'}" data-dv="${k}" aria-pressed="${k===fmt}">${t}</button>`).join('')}</div>
   <div class="dv"><img id="dvImg" alt="Card da promoção com QR Code" hidden><div>${PC?'<button type="button" data-dv="env">📋 Copiar card e texto</button>':'<button type="button" data-dv="env">📤 Compartilhar card e texto</button>'}<button type="button" class="gh" data-dv="bx">Baixar card</button><button type="button" class="gh" data-dv="cp">${PC?'Copiar só o texto':'Copiar texto com o link'}</button>${PC?`<div class="dica" id="dvDica" role="status"><b>Para mandar no WhatsApp:</b><ol><li>Na conversa, aperte <kbd>${CMD[0]}</kbd>. Entra o card.</li><li>Clique em “Adicione uma legenda” e aperte <kbd>${CMD[1]}</kbd>. Entra o texto com o link.</li></ol></div>`:''}</div></div>
   <label class="c">Texto que vai junto (pode mudar)<textarea id="dvTxt" rows="6">${esc(texto())}</textarea></label></section>`;}
  document.addEventListener('input',e=>{if(e.target.id==='dvTxt')txt[PID]=e.target.value;});
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-dv]');if(!b)return;const a=b.dataset.dv;
    if(a==='ir')return $('divulgar').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    if(a==='cp')return copia(texto(),'Texto copiado');
    if(ALT[a]){fmt=a;document.querySelectorAll('#divulgar [aria-pressed]').forEach(x=>{const on=x.dataset.dv===a;x.setAttribute('aria-pressed',on);x.classList.toggle('gh',!on);});return prepara();}
    const bl=$('dvImg').blob;if(!bl)return;
    if(a==='bx')return baixa(bl,nome());if(PC)return copiaTudo(bl);
    const f=new File([bl],nome(),{type:bl.type}),d={files:[f],text:texto()};
    if(navigator.canShare&&navigator.canShare(d)){try{await navigator.share(d);}catch(x){if(x.name!=='AbortError')toast('Não abriu o compartilhar. Use Baixar card.',1);}return;}
    baixa(bl,nome());copia(texto(),'Card baixado e texto copiado');});
  return{secao,prepara};
})();
