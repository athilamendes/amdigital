/* QR Code (modo byte, correção M, versões 1 a 10), sem biblioteca: qrMatriz(texto) -> [[true/false]] (true = quadradinho escuro) */
function qrMatriz(txt){
  const by=Array.from(unescape(encodeURIComponent(txt)),c=>c.charCodeAt(0));
  /* [versão]: [código de correção por bloco, blocos curtos, dados por bloco curto, blocos longos] */
  const T=[,[10,1,16,0],[16,1,28,0],[26,1,44,0],[18,2,32,0],[24,2,43,0],[16,4,27,0],[18,4,31,0],[22,2,38,2],[22,3,36,2],[26,4,43,1]];
  let v=1;for(;v<=10;v++){const t=T[v],cap=t[1]*t[2]+t[3]*(t[2]+1);if(4+(v<10?8:16)+by.length*8<=cap*8)break;}
  if(v>10)return null;
  const [ec,nb1,dl,nb2]=T[v],cap=nb1*dl+nb2*(dl+1),N=17+4*v;
  /* bits dos dados */
  const bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1);};
  put(4,4);put(by.length,v<10?8:16);by.forEach(b=>put(b,8));
  put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
  const dat=[];for(let i=0;i<bits.length;i+=8)dat.push(parseInt(bits.slice(i,i+8).join(''),2));
  for(let p=0;dat.length<cap;p^=1)dat.push(p?0x11:0xEC);
  /* Reed-Solomon */
  const EX=[],LG=[];for(let i=0,x=1;i<255;i++){EX[i]=x;LG[x]=i;x<<=1;if(x&256)x^=0x11D;}
  const mul=(a,b)=>a&&b?EX[(LG[a]+LG[b])%255]:0;
  let g=[1];for(let i=0;i<ec;i++){const n=new Array(g.length+1).fill(0);g.forEach((c,j)=>{n[j]^=c;n[j+1]^=mul(c,EX[i]);});g=n;}
  const rs=d=>{const r=new Array(ec).fill(0);d.forEach(b=>{const f=b^r.shift();r.push(0);for(let j=0;j<ec;j++)r[j]^=mul(g[j+1],f);});return r;};
  const bl=[];let k=0;for(let i=0;i<nb1+nb2;i++){const n=dl+(i<nb1?0:1);const d=dat.slice(k,k+n);k+=n;bl.push([d,rs(d)]);}
  const cw=[];for(let i=0;i<=dl;i++)bl.forEach(b=>{if(i<b[0].length)cw.push(b[0][i]);});
  for(let i=0;i<ec;i++)bl.forEach(b=>cw.push(b[1][i]));
  /* matriz */
  const M=[],F=[];for(let y=0;y<N;y++){M.push(new Array(N).fill(false));F.push(new Array(N).fill(false));}
  const set=(x,y,d)=>{if(x>=0&&y>=0&&x<N&&y<N){M[y][x]=d;F[y][x]=true;}};
  for(let i=0;i<N;i++){set(6,i,i%2==0);set(i,6,i%2==0);}
  [[3,3],[N-4,3],[3,N-4]].forEach(([cx,cy])=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!=2&&d!=4);}});
  if(v>1){const na=Math.floor(v/7)+2,st=Math.ceil((v*4+4)/(na*2-2))*2,P=[6];for(let i=0,p=N-7;i<na-1;i++,p-=st)P.splice(1,0,p);
    P.forEach((ax,i)=>P.forEach((ay,j)=>{if((i==0&&j==0)||(i==0&&j==na-1)||(i==na-1&&j==0))return;
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(ax+dx,ay+dy,Math.max(Math.abs(dx),Math.abs(dy))!=1);}));}
  const fmt=m=>{const d=(0<<3)|m;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,bt=i=>((b>>>i)&1)==1;
    for(let i=0;i<=5;i++)set(8,i,bt(i));set(8,7,bt(6));set(8,8,bt(7));set(7,8,bt(8));for(let i=9;i<15;i++)set(14-i,8,bt(i));
    for(let i=0;i<8;i++)set(N-1-i,8,bt(i));for(let i=8;i<15;i++)set(8,N-15+i,bt(i));set(8,N-8,true);};
  fmt(0);
  if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;
    for(let i=0;i<18;i++){const d=((b>>>i)&1)==1,a=N-11+i%3,c=Math.floor(i/3);set(a,c,d);set(c,a,d);}}
  /* dados em zigue-zague */
  let i=0;for(let r=N-1;r>=1;r-=2){if(r==6)r=5;for(let vt=0;vt<N;vt++)for(let j=0;j<2;j++){const x=r-j,up=((r+1)&2)==0,y=up?N-1-vt:vt;
    if(!F[y][x]&&i<cw.length*8){M[y][x]=((cw[i>>>3]>>>(7-(i&7)))&1)==1;i++;}}}
  /* máscara com menor penalidade */
  const MK=[(x,y)=>(x+y)%2==0,(x,y)=>y%2==0,(x,y)=>x%3==0,(x,y)=>(x+y)%3==0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2==0,
    (x,y)=>x*y%2+x*y%3==0,(x,y)=>(x*y%2+x*y%3)%2==0,(x,y)=>((x+y)%2+x*y%3)%2==0];
  const flip=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&MK[m](x,y))M[y][x]=!M[y][x];};
  const pen=()=>{let p=0,dk=0;const linha=get=>{let run=1;for(let a=1;a<N;a++){if(get(a)==get(a-1)){run++;if(run==5)p+=3;else if(run>5)p++;}else run=1;}
      for(let a=0;a+10<N;a++){let s='';for(let b=0;b<11;b++)s+=get(a+b)?1:0;if(s=='10111010000'||s=='00001011101')p+=40;}};
    for(let a=0;a<N;a++){linha(b=>M[a][b]);linha(b=>M[b][a]);}
    for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){const c=M[y][x];if(c==M[y][x+1]&&c==M[y+1][x]&&c==M[y+1][x+1])p+=3;}
    M.forEach(r=>r.forEach(c=>{if(c)dk++;}));p+=Math.floor(Math.abs(dk*20-N*N*10)/(N*N))*10;return p;};
  let best=0,bp=1e9;for(let m=0;m<8;m++){flip(m);fmt(m);const p=pen();if(p<bp){bp=p;best=m;}flip(m);}
  flip(best);fmt(best);return M;}
/* Card do resultado da disputa ao vivo (pedido de 24/12): qualquer participante gera, vê e compartilha.
   AMDCartao.abre({titulo, jogo, marca, linhas:[{pos,n,v,eu,time}], chama, link}) · AMDCartao.fecha() */
(function(){
const W=1080,H=1350,F=' Inter, system-ui, sans-serif';let cx=null,vez=0;
const img=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u;});
const cabe=(x,t,p,m,l)=>{let s=m;do{x.font=p+' '+s+'px'+F;}while(x.measureText(t).width>l&&(s-=2)>14);return s;};
const corta=(x,t,l)=>{if(x.measureText(t).width<=l)return t;const a=Array.from(t);while(a.length&&x.measureText(a.join('')+'…').width>l)a.pop();return a.join('')+'…';};
function rr(x,a,b,w,h,r,c){x.fillStyle=c;x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h);x.fill();}
/* título em até 3 linhas, no maior tamanho que couber */
function titulo(x,t,l,alt){for(let s=112;s>=40;s-=4){x.font='900 '+s+'px'+F;const L=[];let a='';t.split(/\s+/).forEach(p=>{const b=a?a+' '+p:p;if(a&&x.measureText(b).width>l){L.push(a);a=p;}else a=b;});L.push(a);if(L.length<=3&&L.length*s*.98<=alt&&L.every(k=>x.measureText(k).width<=l))return {s,L};}return {s:40,L:[corta(x,t,l)]};}
async function desenha(o){
  try{await Promise.all(['900','800','700'].map(p=>document.fonts.load(p+' 40px Inter')));}catch(e){}
  const [lg,mk,at]=await Promise.all([img('jogos/aovivo/eitah.svg'),img(o.marca?'jogos/aovivo/g-'+o.marca+'.webp':''),img('cards/athilinha-joinha.webp')]);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.textBaseline='alphabetic';
  x.fillStyle='#181311';x.fillRect(0,0,W,H);let g=x.createRadialGradient(760,400,40,760,400,820);g.addColorStop(0,'#6a26d6');g.addColorStop(.5,'rgba(74,28,150,.75)');g.addColorStop(1,'rgba(24,19,17,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(870,430,0,870,430,235);g.addColorStop(0,'#fb6a03');g.addColorStop(1,'#fa1652');x.fillStyle=g;x.beginPath();x.arc(870,430,235,0,7);x.fill();
  if(at){const h=720,w=h*at.naturalWidth/at.naturalHeight;x.drawImage(at,870-w/2,110,w,h);}
  g=x.createLinearGradient(0,560,0,690);g.addColorStop(0,'rgba(24,19,17,0)');g.addColorStop(1,'#181311');x.fillStyle=g;x.fillRect(0,560,W,H-560);
  if(lg)x.drawImage(lg,40,34,250,250*492/927);
  if(mk){const k=Math.min(270/mk.naturalWidth,78/mk.naturalHeight,1),w=mk.naturalWidth*k,h=mk.naturalHeight*k;rr(x,320,48,w+44,h+32,22,o.marca==='nh'?'#181311':'#fff');x.drawImage(mk,342,64,w,h);}
  g=x.createLinearGradient(56,0,440,0);g.addColorStop(0,'#7a2cf0');g.addColorStop(1,'#fa1652');const sl=o.selo||'Ao vivo na mesma tela';x.font='900 30px'+F;const sw=x.measureText(sl).width+48;rr(x,56,196,sw,58,29,g);x.fillStyle='#fff';x.textAlign='center';x.fillText(sl,56+sw/2,236);
  x.textAlign='left';const T=titulo(x,o.titulo,560,330);let y=274+T.s*.86;x.fillStyle='#ffc933';x.font='900 '+T.s+'px'+F;T.L.forEach(l=>{x.fillText(l,54,y);y+=T.s*.98;});
  x.fillStyle='#fff';cabe(x,o.jogo,'800',42,560);x.fillText(o.jogo,56,Math.min(y,648));
  /* placar: até 5 em uma coluna, até 10 em duas */
  const L=o.linhas.slice(0,10),col=L.length>5?2:1,nl=Math.ceil(L.length/col),y0=690,alt=316,gp=10,hh=Math.min(L.length<3?112:96,(alt-gp*(nl-1))/nl),cw=(W-112-(col-1)*14)/col,yi=y0+(alt-(hh*nl+gp*(nl-1)))/2;
  L.forEach((p,i)=>{const X=56+Math.floor(i/nl)*(cw+14),Y=yi+(i%nl)*(hh+gp),um=p.pos===1&&!p.time,s=Math.min(hh*.5,col>1?31:50);rr(x,X,Y,cw,hh,20,um?'#ffc933':p.time==='A'?'#5a4306':p.time==='B'?'#1d3a78':'#2e2420');
    const m=Y+hh/2+s*.36;x.fillStyle=um?'#181311':'#fff';x.textAlign='left';x.font='900 '+s+'px'+F;x.fillText(p.pos+'º',X+22,m);x.textAlign='right';const vs=cabe(x,p.v,'900',s,cw*.42),vw=x.measureText(p.v).width;x.fillText(p.v,X+cw-22,m);
    x.textAlign='left';x.font='800 '+s+'px'+F;const nx=X+22+s*1.55;x.fillText(corta(x,p.n,X+cw-22-vw-18-nx),nx,m);});
  /* convite com QR Code */
  const Y=1022,hq=232;rr(x,56,Y,W-112,hq,30,'#fff');const Q=qrMatriz(o.link);let tx=84;if(Q){const q=hq-44,k=q/Q.length;x.fillStyle='#181311';Q.forEach((r,b)=>r.forEach((d,a)=>{if(d)x.fillRect(78+a*k,Y+22+b*k,k+.5,k+.5);}));tx=78+q+30;}
  const tw=W-56-28-tx;x.fillStyle='#181311';cabe(x,o.chama,'900',50,tw);x.fillText(o.chama,tx,Y+82);x.fillStyle='#7a2cf0';cabe(x,'Aponte a câmera e chame alguém para jogar','800',34,tw);x.fillText('Aponte a câmera e chame alguém para jogar',tx,Y+134);
  const lk=o.link.replace(/^https?:\/\//,'').replace(/\.html$/,'');x.fillStyle='#181311';cabe(x,lk,'800',32,tw);x.fillText(lk,tx,Y+184);
  x.fillStyle='#e9dfda';x.font='700 28px'+F;x.fillText('Plataforma ',56,1312);const pw=x.measureText('Plataforma ').width;x.fillStyle='#fff';x.font='900 28px'+F;x.fillText('EITAH LIVE GAMES',56+pw,1312);x.textAlign='right';x.fillStyle='#fb6a03';x.font='900 36px'+F;x.fillText('@eitahlive',W-56,1312);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.93));}
/* ---------- convite ao vivo: "VOCÊ FOI DESAFIADO!" (pedido de 24/12) ----------
   Vai o card (texto todo na imagem) e, na mensagem, só o link curto c/?CODIGO-jogo, que tem a mesma chamada na prévia.
   prepara(o) deixa o card pronto antes do toque; convida(o,link,nav) abre o compartilhar. o={nome,jogo,marca,selo,link}; o QR Code leva para a mesma sala */
const guarda={};const fig=u=>guarda[u]||(guarda[u]=img(u).then(i=>{if(!i)delete guarda[u];return i;}));
async function desenhaConvite(o){
  try{await Promise.all(['900','800','700'].map(p=>document.fonts.load(p+' 40px Inter')));}catch(e){}
  const [lg,mk,at]=await Promise.all([fig('jogos/aovivo/eitah.svg'),o.marca?fig('jogos/aovivo/g-'+o.marca+'.webp'):null,fig('cards/athilinha-aponta.webp')]);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.textBaseline='alphabetic';
  x.fillStyle='#181311';x.fillRect(0,0,W,H);let g=x.createRadialGradient(700,620,40,700,620,900);g.addColorStop(0,'#7a2cf0');g.addColorStop(.55,'rgba(74,28,150,.8)');g.addColorStop(1,'rgba(24,19,17,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(790,800,0,790,800,330);g.addColorStop(0,'#fb6a03');g.addColorStop(1,'#fa1652');x.fillStyle=g;x.beginPath();x.arc(790,800,330,0,7);x.fill();
  if(lg)x.drawImage(lg,36,28,240,240*492/927);
  const sl=(o.selo||'Ao vivo, agora').toUpperCase();x.font='900 40px'+F;const sw=x.measureText(sl).width+100;rr(x,W-56-sw,52,sw,76,38,'#fa1652');x.fillStyle='#fff';x.beginPath();x.arc(W-56-sw+42,90,13,0,7);x.fill();x.fillText(sl,W-56-sw+68,104);
  x.fillStyle='#fff';x.font='900 124px'+F;x.fillText('VOCÊ FOI',50,290);x.fillStyle='#ffc933';cabe(x,'DESAFIADO!','900',190,W-104);x.fillText('DESAFIADO!',48,452);
  if(at){const h=1230,w=h*at.naturalWidth/at.naturalHeight;x.drawImage(at,798-w/2,470,w,h);}
  /* quem chamou e para qual jogo */
  x.fillStyle='#e9dfda';x.font='800 38px'+F;x.fillText('Quem desafiou:',56,548);
  const J=titulo(x,o.jogo,376,150),js=Math.min(J.s,mk?48:56),lh=mk?Math.min(68,330*mk.naturalHeight/mk.naturalWidth):0,bh=J.L.length*js+(mk?lh+20:0)+84;
  const T=titulo(x,o.nome||'Um amigo',430,Math.min(210,1016-bh-22-566)),s=Math.min(T.s,92);let y=566+s*.86;x.fillStyle='#fff';x.font='900 '+s+'px'+F;T.L.forEach(l=>{x.fillText(l,54,y);y+=s;});
  const jy=Math.min(Math.max(y-s*.86+34,736),1016-bh);
  rr(x,56,jy,430,bh,28,'#fff');x.fillStyle='#7a2cf0';x.font='900 30px'+F;x.fillText('O jogo é',82,jy+46);x.fillStyle='#181311';x.font='900 '+js+'px'+F;let q=jy+58+js*.82;J.L.forEach(l=>{x.fillText(l,81,q);q+=js;});
  if(mk){const lw=lh*mk.naturalWidth/mk.naturalHeight,ly=jy+bh-lh-22;if(o.marca==='nh')rr(x,76,ly-8,lw+20,lh+16,14,'#181311');x.drawImage(mk,o.marca==='nh'?86:82,ly,lw,lh);}
  g=x.createLinearGradient(0,1000,0,1270);g.addColorStop(0,'rgba(24,19,17,0)');g.addColorStop(1,'#181311');x.fillStyle=g;x.fillRect(0,1000,W,350);
  rr(x,40,1036,W-80,232,34,'#fb6a03');const Q=o.link?qrMatriz(o.link):null;let tx=80;if(Q){rr(x,54,1050,204,204,24,'#fff');const k=172/Q.length;x.fillStyle='#181311';Q.forEach((r,b)=>r.forEach((d,a)=>{if(d)x.fillRect(70+a*k,1066+b*k,k+.5,k+.5);}));tx=290;}
  x.fillStyle='#181311';cabe(x,'Toque no link e entre 👇','900',82,W-66-tx);x.fillText('Toque no link e entre 👇',tx,1146);x.font='800 40px'+F;if(Q)x.fillText('Está do lado? Aponte a câmera.',tx,1212);
  x.textAlign='left';x.fillStyle='#fff';x.font='900 30px'+F;x.fillText('EITAH LIVE GAMES',56,1316);x.textAlign='right';x.fillStyle='#fb6a03';x.font='900 38px'+F;x.fillText('@eitahlive',W-56,1316);
  return new Promise(r=>c.toBlob(b=>r(b&&new File([b],'voce-foi-desafiado.jpg',{type:'image/jpeg'})),'image/jpeg',.92));}
const pr={k:'',p:null,f:null};
function prepara(o){const k=JSON.stringify([o.nome,o.jogo,o.marca,o.selo,o.link]);if(pr.k===k&&pr.p)return pr.p;pr.k=k;pr.f=null;const p=pr.p=desenhaConvite(o).then(f=>{if(pr.k===k){pr.f=f;if(!f)pr.p=null;}return f;},()=>{if(pr.k===k)pr.p=null;return null;});return p;}
function base(){try{if(/^https?:$/.test(location.protocol))return location.origin+location.pathname.replace(/[^/]*$/,'');}catch(e){}return 'https://athilamendes.github.io/amdigital/';}
const link=(cod,jogo)=>base()+'c/?'+cod+(jogo&&jogo!=='quem-sabe-primeiro'?'-'+jogo:'');
const texto=l=>'🔥 *Entre agora* 👇\n'+l;
/* celular: compartilhar do sistema com o card; computador (ou sem suporte): WhatsApp com o link, e a prévia mostra a chamada */
async function convida(o,l,nav){nav=nav||navigator;const t=texto(l),wa=()=>{const a=document.createElement('a');a.href='https://wa.me/?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';document.body.append(a);a.click();setTimeout(()=>a.remove(),1000);};
  let cel=false;try{cel=!!nav.share&&matchMedia('(pointer:coarse)').matches;}catch(e){}if(!cel)return wa();
  o.link=l;const p=prepara(o);let f=pr.f;if(!f)f=await Promise.race([p,new Promise(r=>setTimeout(()=>r(null),2500))]);
  const vai=d=>nav.share(d).then(()=>1,e=>e&&e.name==='AbortError'?1:0);let ok=0;
  try{if(f&&nav.canShare&&nav.canShare({files:[f]}))ok=await vai({files:[f],text:t});if(!ok)ok=await vai({text:t});}catch(e){}if(!ok)wa();}
/* convite clicável: vai só o endereço; o WhatsApp mostra a foto "Você foi desafiado!" (c/index.html) e o toque na foto abre a sala */
function soLink(l,nav){nav=nav||navigator;const wa=()=>{const a=document.createElement('a');a.href='https://wa.me/?text='+encodeURIComponent(l);a.target='_blank';a.rel='noopener';document.body.append(a);a.click();setTimeout(()=>a.remove(),1000);};
  try{if(nav.share&&matchMedia('(pointer:coarse)').matches){nav.share({url:l}).catch(e=>{if(e.name!=='AbortError')wa();});return;}}catch(e){}wa();}
/* ---------- espera: Athilinha olhando o relógio, grande, "Não saia daqui!" (pedido de 24/12) ----------
   espera(mandou,fim) devolve o HTML; fim = o que acontece quando a pessoa entra. Serve no portal e dentro dos quadros dos jogos. */
function espera(mandou,fim){const B=base()+'cards/athilinha-espera-',m=[];for(let i=0;i<12;i++)m.push('<path d="M100 '+(i%3?16:12)+'V'+(i%3?25:30)+'" transform="rotate('+i*30+' 100 100)" stroke-width="'+(i%3?4:7)+'"/>');
  return '<style>.ept{border-radius:18px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#8a45ff,#4a1c96 62%,#2a1650);color:#fff;text-align:center;font-family:Inter,system-ui,sans-serif;flex:none}.ept .pa{position:relative;height:clamp(170px,31vh,270px);overflow:hidden}.ept.g .pa{height:clamp(200px,41vh,360px)}.ept .rl{position:absolute;left:50%;top:6px;height:calc(100% + 44px);aspect-ratio:1;transform:translateX(-50%)}.ept .rl g.p{transform-origin:100px 100px;animation:eptg 6s linear infinite}.ept .rl g.h{animation-duration:72s}.ept .at{position:absolute;left:50%;bottom:-14px;height:calc(100% + 6px);aspect-ratio:760/814;margin-left:calc((100% + 0px)*0);transform:translateX(-50%);animation:eptb 1.6s ease-in-out infinite;transform-origin:50% 100%}.ept .at img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;animation:ept1 6s steps(1) infinite}.ept .at img+img{animation-name:ept2}.ept .ba{position:absolute;top:10px;right:10px;background:#fff;color:#181311;border-radius:14px 14px 14px 3px;padding:7px 11px;font-weight:900;font-size:15px;line-height:1.1;animation:ept2 6s steps(1) infinite}.ept .ba.t{right:auto;left:10px;border-radius:14px 14px 3px 14px;animation-name:ept1}.ept .tx{background:#ffc933;color:#181311;padding:10px 12px 12px;display:grid;gap:3px}.ept .tx b{font-weight:900;font-size:27px;line-height:1.02;letter-spacing:-.035em;color:#181311}.ept .tx span{font-weight:700;font-size:15.5px;line-height:1.28;color:#181311}@keyframes eptg{to{transform:rotate(360deg)}}@keyframes eptb{50%{transform:translateX(-50%) rotate(1.2deg) scale(1.012)}}@keyframes ept1{0%{opacity:1}58%,100%{opacity:0}}@keyframes ept2{0%{opacity:0}58%,99%{opacity:1}100%{opacity:0}}@media (max-height:520px) and (orientation:landscape){.ept .pa,.ept.g .pa{height:200px}.ept{display:grid;grid-template-columns:1fr 1fr}.ept .tx{align-content:center}}@media (prefers-reduced-motion:reduce){.ept *{animation:none!important}.ept .at img+img,.ept .ba{opacity:0}}</style>'+
  '<div class="ept'+(mandou?' g':'')+'" role="status"><div class="pa"><svg class="rl" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="95" fill="#fff" stroke="#fb6a03" stroke-width="9"/><g stroke="#181311" stroke-linecap="round">'+m.join('')+'</g><g class="p h"><path d="M100 100V52" stroke="#181311" stroke-width="9" stroke-linecap="round"/></g><g class="p"><path d="M100 100V26" stroke="#fa1652" stroke-width="5" stroke-linecap="round"/></g></svg><div class="at"><img src="'+B+'1.webp" alt="Athilinha olhando o relógio"><img src="'+B+'2.webp" alt=""></div>'+(mandou?'<div class="ba t">Tic, tac…</div><div class="ba">Já já<br>chega!</div>':'')+'</div><div class="tx"><b>'+(mandou?'Não saia daqui!':'Mande o convite e volte!')+'</b><span>'+(mandou?'Vamos aguardar o seu oponente. '+fim:'Depois de enviar, espere aqui nesta tela. '+fim)+'</span></div></div>';}
function copia(t){let ok=false;try{const i=document.createElement('textarea');i.value=t;i.readOnly=true;i.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';cx.append(i);i.focus();i.setSelectionRange(0,t.length);ok=document.execCommand('copy');i.remove();}catch(e){}return ok?Promise.resolve(true):navigator.clipboard?navigator.clipboard.writeText(t).then(()=>true,()=>false):Promise.resolve(false);}
function fecha(){vez++;if(!cx)return;const u=cx.dataset.u;cx.remove();cx=null;if(u)setTimeout(()=>URL.revokeObjectURL(u),2000);}
async function abre(o){fecha();const eu=vez;if(!document.getElementById('amdct-st')){const st=document.createElement('style');st.id='amdct-st';st.textContent='#amdct{position:fixed;inset:0;z-index:2147483647;background:rgba(12,8,6,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 12px calc(10px + env(safe-area-inset-bottom,0px));font-family:Inter,system-ui,sans-serif;color:#fff}#amdct img{flex:0 1 auto;min-height:0;max-width:min(100%,560px);object-fit:contain;border-radius:16px;-webkit-touch-callout:default;user-select:auto}#amdct .av{min-height:20px;font-weight:700;font-size:15px;text-align:center}#amdct .l{flex:none;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;width:min(100%,560px)}#amdct button{border:0;border-radius:14px;padding:13px 6px;font:900 16px/1.1 Inter,system-ui,sans-serif;background:#2e2420;color:#fff;cursor:pointer}#amdct .p{grid-column:1/-1;background:#25d366;color:#06331a;font-size:19px}@media (max-height:520px) and (orientation:landscape){#amdct{display:grid;grid-template-columns:auto minmax(200px,340px);grid-template-rows:1fr auto auto 1fr;justify-content:center;column-gap:16px}#amdct img{grid-row:1/-1;height:calc(100dvh - 20px);max-width:none}#amdct .av{grid-column:2;grid-row:2}#amdct .l{grid-column:2;grid-row:3;width:100%}}';document.head.append(st);}
  cx=document.createElement('div');cx.id='amdct';cx.setAttribute('role','dialog');cx.setAttribute('aria-label','Card do resultado');cx.innerHTML='<div class="av" aria-live="polite">Montando o card…</div><div class="l"><button class="p" data-a="c" hidden>📲 Compartilhar o card</button><button data-a="b" hidden>⬇️ Baixar</button><button data-a="k" hidden>🔗 Copiar convite</button><button data-a="f">Fechar</button></div>';document.body.append(cx);
  const q=a=>cx.querySelector('[data-a='+a+']'),av=t=>{if(cx)cx.querySelector('.av').textContent=t;};q('f').onclick=fecha;
  let b=null;try{b=await desenha(o);}catch(e){}if(eu!==vez||!cx)return;if(!b){av('Não deu para montar o card. Feche e tente de novo.');return;}
  const u=URL.createObjectURL(b),i=new Image();i.src=u;i.alt=o.titulo+' '+o.jogo;cx.dataset.u=u;cx.prepend(i);av('');cx.querySelectorAll('[hidden]').forEach(e=>e.hidden=false);
  const nome='resultado-da-disputa.jpg',f=new File([b],nome,{type:'image/jpeg'}),t='*'+o.titulo.replace(/\*/g,'')+'*\n'+o.jogo+(o.selo?', ao vivo.':', ao vivo na mesma tela.')+'\n\n'+o.chama+'\n👉 '+o.link+'\n\n_EITAH Live Games_';
  const baixa=()=>{const a=document.createElement('a');a.href=u;a.download=nome;document.body.append(a);a.click();a.remove();};
  q('b').onclick=()=>{baixa();av('Card baixado. No celular, também dá para segurar o dedo na imagem e salvar.');};
  q('k').onclick=()=>copia(t).then(ok=>av(ok?'✅ Convite copiado! É só colar.':'Não deu para copiar.'));
  q('c').onclick=()=>{let d=null;try{if(navigator.canShare&&navigator.canShare({files:[f],text:t}))d={files:[f],text:t};else if(navigator.canShare&&navigator.canShare({files:[f]}))d={files:[f]};}catch(e){}
    if(d){navigator.share(d).catch(e=>{if(e.name!=='AbortError'){baixa();av('Card baixado. Agora é só anexar na conversa.');}});return;}
    baixa();copia(t).then(ok=>av(ok?'✅ Card baixado e convite copiado. É só anexar e colar.':'✅ Card baixado. É só anexar na conversa.'));};}
window.AMDCartao={abre,fecha,desenha,prepara,convida,soLink,espera,link,texto,desenhaConvite};
})();
