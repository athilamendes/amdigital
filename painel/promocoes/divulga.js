/* Card de divulgação da promoção (feed 4:5 e story 9:16) com QR Code, desenhado no aparelho com os dados salvos: período e link.
   Mesmo visual do desafio (visual.css): foto de fundo, letra Chakra Petch, painel de vidro e brilho laranja (pedido dele, 24/12).
   Usa do painel.js: PS, PID, CID, C, LINK, TZ, esc, copia, baixa, toast. Cliente novo: uma linha em MARCA. */
const MARCA={sf:{logo:'../../marca/clientes/simplifique.svg',fundo:'#22386c',escuro:'#182a54',cor:'#f58523',foto:'../../simplifique/fotos/card.webp',letra:['Chakra Petch','../../simplifique/letra/chakra-']}};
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
  const foto=u=>imgs[u]=imgs[u]||new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;}).catch(e=>{delete imgs[u];throw e;});
  const letra=([n,u])=>imgs[u]=imgs[u]||Promise.all([600,700].map(w=>new FontFace(n,`url(${u}${w}.woff2)`,{weight:w}).load().then(f=>document.fonts.add(f)))).catch(e=>{delete imgs[u];throw e;});
  async function desenha(f){
    const M=MARCA[CID],p=PS[PID],H=ALT[f],st=f==='story',c=document.createElement('canvas');c.width=W*E;c.height=H*E;const x=c.getContext('2d');x.scale(E,E);x.imageSmoothingQuality='high';
    const [lg,ei,ft]=await Promise.all([svg(M.logo,1200),svg('../../marca/assinatura-games.svg',1800),foto(M.foto),letra(M.letra)]);
    const fonte=(w,s)=>x.font=`${w} ${s}px "${M.letra[0]}",system-ui,sans-serif`,cabe=(t,w,s,l)=>{fonte(w,s);while(x.measureText(t).width>l&&s>20)fonte(w,--s);return s;};
    const cx=(a,b,l,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,l,h,r):x.rect(a,b,l,h);},brilho=(cor,n)=>{x.shadowColor=cor;x.shadowBlur=n*E;},fosco=()=>{x.shadowColor='transparent';x.shadowBlur=0;};
    const grad=(y0,y1,...ps)=>{const g=x.createLinearGradient(0,y0,0,y1);ps.forEach(([a,b])=>g.addColorStop(a,b));return g;};
    const rh=st?190:120,ry=H-rh,mg=st?54:44,ph=st?460:404,py=ry-(st?56:22)-ph,lh=st?270:204,ly=st?150:36;
    /* foto da casa à noite, com sombra embaixo para o texto aparecer bem */
    const fh=W*ft.height/ft.width,fy=st?-40:-230;x.fillStyle='#070b1c';x.fillRect(0,0,W,H);x.drawImage(ft,0,fy,W,fh);
    x.fillStyle=grad(0,ry,[0,'rgba(7,11,28,.1)'],[st?.38:.24,'rgba(7,11,28,.12)'],[st?.5:.4,'rgba(7,11,28,.74)'],[.72,'rgba(7,11,28,.94)'],[1,'#070b1c']);x.fillRect(0,0,W,H);
    /* logomarca no quadro branco iluminado */
    const lw=lh*lg.width/lg.height,qw=lw+92,qh=lh+44;brilho('rgba(245,133,35,.75)',34);x.fillStyle='#fff';cx((W-qw)/2,ly,qw,qh,34);x.fill();fosco();x.strokeStyle=M.cor;x.lineWidth=5;x.stroke();x.drawImage(lg,(W-lw)/2,ly+22,lw,lh);
    /* só o convite e "aponte a câmera": sem nome da promoção, sem passos e sem repetir o cupom (pedido dele, 24/12) */
    x.textAlign='center';x.textBaseline='alphabetic';const ls=[['Aceite o desafio',st?122:104,'#fff'],['e ganhe seu',st?122:104,'#fff'],['cupom exclusivo',st?134:116,'#ffb057']];
    let y=py-(st?64:40);for(const[l,s,cor]of ls.reverse()){const k=cabe(l,700,s,W-90);brilho(cor==='#fff'?'rgba(0,0,0,.7)':'rgba(245,133,35,.7)',cor==='#fff'?14:26);x.fillStyle=cor;x.fillText(l,W/2,y);y-=k*1.0;}fosco();
    /* painel de vidro com o QR Code */
    brilho('rgba(245,133,35,.45)',28);x.fillStyle='#0c1434';cx(mg,py,W-2*mg,ph,38);x.fill();fosco();x.fillStyle=grad(py,py+ph,[0,'rgba(70,98,180,.34)'],[1,'rgba(20,30,70,.1)']);x.fill();x.strokeStyle=M.cor;x.lineWidth=3;x.stroke();
    const q=qrcode(0,'M');q.addData(LINK[CID]);q.make();const n=q.getModuleCount(),qs=ph-44,qx=W-mg-22-qs,qy=py+22,m=Math.floor((qs-2*26)*E/n)/E,of=(qs-m*n)/2,ox=Math.round((qx+of)*E)/E,oy=Math.round((qy+of)*E)/E;
    x.fillStyle='#fff';cx(qx,qy,qs,qs,24);x.fill();x.fillStyle='#000';for(let r=0;r<n;r++)for(let j=0;j<n;j++)if(q.isDark(r,j))x.fillRect(ox+j*m,oy+r*m,m,m);
    const tx=mg+40,tl=qx-tx-34,ks=Math.min(cabe('a câmera',700,130,tl),st?116:102),per=periodo(p);x.textAlign='left';x.fillStyle='#fff';fonte(700,ks);let ty=py+(st?50:32)+ks*.76;x.fillText('Aponte',tx,ty);x.fillText('a câmera',tx,ty+=ks*.96);
    /* seta para o QR Code */const sy=ty+(st?74:58),g=x.createLinearGradient(tx,0,tx+tl,0);g.addColorStop(0,'#ffa94d');g.addColorStop(1,'#ea7312');brilho('rgba(245,133,35,.7)',18);x.fillStyle=g;x.beginPath();for(const[a,b]of[[0,-20],[tl-62,-20],[tl-62,-42],[tl,0],[tl-62,42],[tl-62,20],[0,20]])x.lineTo(tx+a,sy+b);x.closePath();x.fill();fosco();
    x.fillStyle='#ffd9b0';cabe(per,700,st?56:52,tl);x.fillText(per,tx,py+ph-(st?48:32));
    /* rodapé com as 3 marcas EITAH */
    const eh=st?116:92,ew=eh*ei.width/ei.height;x.fillStyle='#181311';x.fillRect(0,ry,W,rh);x.drawImage(ei,56,ry+(rh-eh)/2-(st?10:0),ew,eh);x.fillStyle='#fff';x.textAlign='right';fonte(700,46);x.fillText('@eitahlive',W-56,ry+rh/2+(st?6:16));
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
